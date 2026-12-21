import { secondsLeft } from "./budget.mjs";
import { resolveConfig } from "./config.mjs";
import { headerOf } from "./headers.mjs";
import { callModel } from "./llm.mjs";
import { complete, log, setLogLevel } from "./log.mjs";
import { notify } from "./notify.mjs";
import { FIX_HINT } from "./platform.mjs";
import { recallConversation, rememberConversation } from "./session.mjs";
import { readSettings } from "./settings.mjs";
import { IMAGE_GONE, IMAGE_NOTICE, buildSiriBody, deriveSummary, describeShape, newSessionId, parseSiriRequest, sessionIdOf, stripImages } from "./siri.mjs";
import { recordRequest } from "./state.mjs";

/**
 * 精简自用版：只有 Siri 通用问答（「问千问」）这一条路径。
 * 写作工具、视觉智能、设置页账号名、画图 —— 这些请求全部原样放行，不由本模块处理。
 */

const SSE_HEADERS = { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache" };
/** continue_url 用千问官网（Siri 回答底部的「继续对话」会打开它） */
const FALLBACK_SITE = "https://m.qianwen.com/";

const reasonOf = error => error?.message ?? String(error);
/** 把几行字拼成一段，空的行去掉 */
const lines = (...parts) => parts.filter(Boolean).join("\n");
/** 请求失败时显示给用户的回答（直接显示在 Siri 的回答里） */
const failure = (cfg, reason) => ({ ok: false, text: lines("请求失败", `模型：DeepSeek · ${cfg.model}`, `原因：${reason}`), error: reason });

/**
 * 这条请求是哪一类功能发的。只认 Siri 对话；写作工具和视觉智能返回它们自己的名字，由调用方原样放行。
 * @param {string} userAgent 请求头里的 User-Agent
 * @param {object} body 请求体 JSON
 * @returns {"chat"|"compose"|"vision"} 功能
 */
function featureOf(userAgent, body) {
	const agent = String(userAgent ?? "").trim();
	if (/^VisualIntelligence\b/i.test(agent)) return "vision";
	if (/^WritingTools\b/i.test(agent)) return "compose";
	if (/^Siri\b/i.test(agent)) return "chat";
	const group = String(body?.configuration?.response_configuration_group_id ?? "");
	if (/visualintelligence/i.test(group)) return "vision";
	if (/^compose/i.test(group)) return "compose";
	return "chat";
}

/**
 * 读出请求里的消息；不是 Siri 对话的请求返回 { skip: true }，由调用方原样放行。
 * @param {string|object|undefined} raw `$request.body`
 * @param {Record<string, string>|undefined} headers `$request.headers`
 * @returns {{skip:true}|{messages:{role:string,parts:object[]}[]}|null} 消息；不是预期的格式时返回 null
 */
function readRequest(raw, headers) {
	try {
		const body = typeof raw === "string" ? JSON.parse(raw) : raw;
		log.debug("Siri 请求结构：", JSON.stringify(describeShape(body)));
		if (featureOf(headerOf(headers, "user-agent"), body) !== "chat") return { skip: true };
		// 请求若要求的是写作工具的返回格式（正文放在 body 里），也原样放行
		const contentKey = body?.response_format?.json_schema?.content_property;
		if (typeof contentKey === "string" && contentKey !== "" && contentKey !== "content") return { skip: true };
		const messages = parseSiriRequest(body, { clean: true });
		return messages.length ? { messages } : null;
	} catch {
		return null;
	}
}

/**
 * 这条请求属于哪段会话、前文是什么。追问发往 /v1/sessions/<会话号>/responses，请求里只有新的一句话，
 * 前文要从自己存的对话里取回来，接在新的话前面；第一次提问就新开一个会话号。
 * @param {string|undefined} url `$request.url`
 * @param {object[]} asked 请求里的内部消息
 * @returns {{session:{id:string,resumed:boolean},messages:object[]}} 会话，以及要发给模型的完整消息
 */
function openSession(url, asked) {
	const id = sessionIdOf(url);
	if (!id) return { session: { id: newSessionId(), resumed: false }, messages: asked };
	// 请求里已经带着之前的回答，说明发来的就是完整的对话，不用再接
	const before = asked.some(message => message.role === "assistant") ? [] : recallConversation(id);
	if (before.length) log.info(`追问：带上前文 ${before.length} 条`);
	else log.warn("追问：没找到这段对话的前文（已过期或没存下来），只按这一句回答");
	return { session: { id, resumed: true }, messages: [...before, ...asked] };
}

/**
 * 处理一次 Siri 问话：把文字（图片换成占位说明）发给 DeepSeek，拿回完整回答。
 * @param {object} cfg resolveConfig 的成功结果
 * @param {object[]} messages 内部消息
 * @param {number} started 开始时间（毫秒）
 * @returns {Promise<{ok:boolean,text:string,error?:string}>} 本次结果；失败时 text 是给用户看的说明
 */
async function converse(cfg, messages, started) {
	const input = stripImages(messages, IMAGE_NOTICE);
	let reply;
	try {
		reply = await callModel(cfg, input, { timeout: secondsLeft(started, cfg.timeout) });
	} catch (error) {
		return failure(cfg, reasonOf(error));
	}
	const text = reply.text.trim();
	return text ? { ok: true, text } : failure(cfg, "DeepSeek 没有返回内容。");
}

/**
 * http-request 脚本入口：拦下 Siri 发往千问的通用问答请求，改调 DeepSeek，再按千问的格式把结果交给 Siri。
 * 任何环节出错都保证只调用一次 `$done`：看不懂的请求原样放行（同时弹一条通知），其余错误显示在 Siri 的回答里。
 * @returns {Promise<void>} `$done` 被调用后结束
 */
export async function run() {
	let finished = false;
	const finish = payload => {
		if (finished) return;
		finished = true;
		complete(payload);
	};
	try {
		const settings = readSettings();
		setLogLevel(settings.LogLevel || "WARN");
		const request = readRequest(globalThis.$request?.body, globalThis.$request?.headers);
		if (!request) {
			log.warn("请求体不是预期的 Siri 格式，已原样放行");
			notify("Siri 换脑 · DeepSeek", "请求格式看不懂，已交给千问", lines("这条请求不是预期的 Siri 对话，没有用 DeepSeek。", "可以回到设置面板看「最近请求」。"));
			return finish({});
		}
		if (request.skip) {
			log.info("不是 Siri 通用问答（写作工具或视觉智能），原样放行");
			return finish({});
		}

		const { session, messages } = openSession(globalThis.$request?.url, request.messages);
		const cfg = resolveConfig(settings);
		const started = Date.now();
		const outcome = cfg.ok ? await converse(cfg, messages, started) : { ok: false, text: lines("还没配置好", `原因：${cfg.error}`, `处理：${FIX_HINT}`), error: cfg.error };
		const ms = Date.now() - started;
		recordRequest({ ok: outcome.ok, kind: "text", feature: "chat", provider: "deepseek", label: "DeepSeek", model: cfg.model, ms, chars: outcome.text.length, error: outcome.error });
		log.info(`对话 DeepSeek ${cfg.model} ${outcome.ok ? "成功" : `失败：${outcome.error}`} · ${ms} 毫秒 · ${outcome.text.length} 字`);

		if (outcome.ok) {
			// 前文里之前的图片不再保留，换成一句说明（这个自用版没有识图）
			rememberConversation(session.id, [...stripImages(messages, IMAGE_GONE), { role: "assistant", parts: [{ type: "text", text: outcome.text }] }]);
		}

		const body = buildSiriBody({ text: outcome.text, continueUrl: FALLBACK_SITE, summary: deriveSummary(messages), session });
		finish({ response: { status: 200, headers: SSE_HEADERS, body } });
	} catch (error) {
		log.error(reasonOf(error));
		// 已经交出响应之后才出的错，请求并没有放行，不用通知
		if (!finished) notify("Siri 换脑 · DeepSeek", "脚本出错，请求已交给千问", lines(`原因：${reasonOf(error).slice(0, 80)}`));
		finish({});
	}
}
