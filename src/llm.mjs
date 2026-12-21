import { DEEPSEEK_API, USER_AGENT } from "./constants.mjs";
import { fetch, wait } from "./deps.mjs";
import { headerOf } from "./headers.mjs";
import { log } from "./log.mjs";
import { describeNow } from "./now.mjs";

/**
 * 精简自用版：只跟 DeepSeek 的 Chat Completions 接口说话。
 * 没有工具调用、没有画图、没有联网搜索、没有多接口格式。
 */

/** 模型服务返回的错误。message 是可以直接给用户看的中文，status 是 HTTP 状态码 */
export class UpstreamError extends Error {
	constructor(message, status) {
		super(message);
		this.name = "UpstreamError";
		this.status = status;
	}
}

/** 网络请求失败时，把错误变成一句话（$httpClient 的错误可能是个字符串） */
export const failureText = error => (typeof error === "string" ? error : (error?.message ?? String(error)));

/** 连接被对方断开一类的瞬时错误（不含超时）：多半是复用了已经失效的空闲连接，重发一次就能通 */
const DROPPED = /\bEOF\b|connection reset|broken pipe|socket hang up|socket closed|stream closed|unexpected end/i;
/** 上游回 503 是模型太忙：隔一会儿再发一次，多半就通了 */
const BUSY_STATUS = 503;
const BUSY_PAUSE_MS = 1000;
/** 剩下的时间不到这么多秒，就不重发了 */
const MIN_RETRY_SECONDS = 10;

/**
 * 发请求。连接被对方断开、或上游回 503，剩下的时间又够用时，自动重发一次。
 * @param {{url:string,method:string,headers:object,body:string,timeout:number}} request 请求
 * @param {() => number} [now] 当前毫秒时间，供测试注入
 * @param {(ms:number) => Promise<void>} [pause] 等待一会儿，供测试注入
 * @returns {Promise<object>} 响应
 */
export async function fetchWithRetry(request, now = Date.now, pause = wait) {
	const started = now();
	const secondsLeft = () => Math.floor(((Number(request.timeout) || 0) * 1000 - (now() - started)) / 1000);
	let response;
	let left;
	try {
		response = await fetch(request);
	} catch (error) {
		left = secondsLeft();
		if (!DROPPED.test(failureText(error)) || left < MIN_RETRY_SECONDS) throw error;
		return fetch({ ...request, timeout: left });
	}
	if (response.status !== BUSY_STATUS) return response;
	left = secondsLeft();
	if (left < MIN_RETRY_SECONDS) return response;
	log.info(`上游回 ${BUSY_STATUS}（太忙），${BUSY_PAUSE_MS / 1000} 秒后重发一次`);
	await pause(BUSY_PAUSE_MS);
	return fetch({ ...request, timeout: left - BUSY_PAUSE_MS / 1000 });
}

/**
 * 从错误响应体里挑出人能看懂的一句话。
 * @param {string} body 响应体
 * @returns {string} 错误信息（最多 200 字）
 */
export function errorMessage(body) {
	let message = String(body ?? "").trim();
	try {
		const json = JSON.parse(message);
		const error = json.error ?? json.message ?? json.detail ?? json;
		message = typeof error === "string" ? error : (error.message ?? JSON.stringify(error));
	} catch {
		// 不是 JSON（比如网关返回的网页），直接用原文
	}
	return message.replace(/\s+/g, " ").slice(0, 200) || "（没有内容）";
}

/** 「内容不是 JSON」的报错；内容是空的时单独说明 */
export function notJsonError(status, body, contentType = "") {
	if (String(body ?? "").trim()) return new UpstreamError(`上游返回的不是 JSON：${errorMessage(body)}`);
	return new UpstreamError(`上游返回 ${status}，但内容是空的${contentType ? `（Content-Type: ${contentType}）` : ""}。`);
}

/** 回答开头一整段思考：<think>…</think>（也认 thinking、thought、reasoning），前后的空白一起去掉 */
const THINK_BLOCK = /^\s*<(think|thinking|thought|reasoning)>[\s\S]*?<\/\1>\s*/i;

/**
 * 去掉回答开头的思考过程。有的模型把推理写在正文开头的 <think>…</think> 里，不去掉的话 Siri 会把它念出来。
 * 只认开头；开头的标签没有收尾（被截断了）时也不动，免得把内容吞掉。
 * @param {string} text 模型的回答
 * @returns {string} 去掉开头思考之后的回答
 */
export function stripThinking(text) {
	let rest = String(text ?? "");
	while (THINK_BLOCK.test(rest)) rest = rest.replace(THINK_BLOCK, "");
	return rest;
}

/** 取 OpenAI 兼容响应里 message.content 的文字（可能是字符串，也可能是分段数组） */
function contentOf(message) {
	const content = message?.content;
	if (Array.isArray(content)) return content.map(part => (typeof part === "string" ? part : (part?.text ?? ""))).join("");
	return typeof content === "string" ? content : "";
}

/**
 * 解析 DeepSeek 的响应。
 * @param {number} status HTTP 状态码
 * @param {string} body 响应体文本
 * @param {string} [contentType] 响应的 Content-Type（只用于「内容是空的」的报错）
 * @returns {{text:string}} 回答文本
 * @throws {UpstreamError} 状态码不是 2xx、内容不是 JSON、或上游返回了错误信息时
 */
export function parseResponse(status, body, contentType) {
	if (status < 200 || status >= 300) throw new UpstreamError(`DeepSeek 返回 ${status}：${errorMessage(body)}`, status);
	let json;
	try {
		json = JSON.parse(body);
	} catch {
		throw notJsonError(status, body, contentType);
	}
	if (json?.error) throw new UpstreamError(`DeepSeek 报错：${errorMessage(JSON.stringify(json))}`);
	const choice = json?.choices?.[0];
	if (!choice) throw new UpstreamError("DeepSeek 没有返回 choices，响应格式和预期不一样。");
	return { text: stripThinking(contentOf(choice.message ?? choice.delta)) };
}

/**
 * 构造 DeepSeek Chat Completions 请求体。
 * - 非流式：Shadowrocket 脚本只能等完整结果再一次性返回给 Siri。
 * - thinking: disabled：DeepSeek 默认会开思考，等待久；关掉后像原来的 deepseek-chat 一样直接回答。
 * - 系统提示词最后附上手机本地时间。
 * @param {{model:string,system:string}} cfg 配置
 * @param {{role:string,parts:{type:string,text?:string}[]}[]} messages 内部消息（只取文字 part；图片已在外面换成占位说明）
 * @param {Date} [now] 写进系统提示词的「当前时间」
 * @returns {{url:string,method:string,headers:object,body:string}} 请求
 */
export function buildRequest(cfg, messages, now = new Date()) {
	const chat = messages.map(message => ({
		role: message.role === "assistant" ? "assistant" : "user",
		content: message.parts.filter(part => part.type === "text").map(part => part.text).join("\n"),
	}));
	const body = {
		model: cfg.model,
		stream: false,
		thinking: { type: "disabled" },
		messages: [{ role: "system", content: `${cfg.system}\n\n${describeNow(now)}` }, ...chat],
	};
	return {
		url: DEEPSEEK_API,
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Accept: "application/json",
			Authorization: `Bearer ${cfg.key}`,
			"User-Agent": USER_AGENT,
		},
		body: JSON.stringify(body),
	};
}

/**
 * 调用 DeepSeek 并返回完整回答。连接被断开、或上游回 503 且时间够用时自动重发一次。
 * @param {{model:string,key:string,system:string,timeout:number}} cfg 配置
 * @param {{role:string,parts:{type:string,text?:string}[]}[]} messages 内部消息
 * @param {{timeout?:number, now?:Date}} [options] 覆盖超时（秒）与写进提示词的当前时间
 * @returns {Promise<{text:string}>} 回答文本
 * @throws {UpstreamError} 网络失败、非 2xx、上游报错时，message 是可以直接给用户看的中文
 */
export async function callModel(cfg, messages, { timeout = cfg.timeout, now = new Date() } = {}) {
	const request = buildRequest(cfg, messages, now);
	let response;
	try {
		response = await fetchWithRetry({ ...request, timeout });
	} catch (error) {
		throw new UpstreamError(`连不上 DeepSeek：${failureText(error)}`);
	}
	return parseResponse(response.status, typeof response.body === "string" ? response.body : "", headerOf(response.headers, "content-type"));
}
