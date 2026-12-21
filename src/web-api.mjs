import { TIMEOUT, defaultSystemPrompt, maskKey, resolveConfig } from "./config.mjs";
import { callModel } from "./llm.mjs";
import { readSettings, saveSettings } from "./settings.mjs";
import { readState, recordTest, resetStats } from "./state.mjs";

/**
 * 精简自用版设置面板的后端接口。
 * 只有四个操作：view（看当前设置和最近请求）、save（保存）、test（用还没保存的值试一次）、reset（清统计）。
 * 密钥只进不出：接口永远不会把已保存的密钥发回面板，只回遮蔽后的样子。
 */

/** 版本号：打包时由 esbuild 换成 package.json 里的值（见 bundle-options.mjs）；直接运行源码（测试）时没有 */
const VERSION = typeof __SIRI_LLM_VERSION__ === "undefined" ? "" : __SIRI_LLM_VERSION__;

/** 请求有问题（内容不合规矩）。message 直接给用户看，status 是 HTTP 状态码 */
export class ApiError extends Error {
	constructor(message, status = 400) {
		super(message);
		this.name = "ApiError";
		this.status = status;
	}
}

/** 把 JSON 请求体解出来；不是对象就报错 */
function parseBody(raw) {
	if (raw === undefined || raw === null || raw === "") return {};
	let value;
	try {
		value = typeof raw === "string" ? JSON.parse(raw) : raw;
	} catch {
		throw new ApiError("请求内容不是有效的 JSON。");
	}
	if (!value || typeof value !== "object" || Array.isArray(value)) throw new ApiError("请求内容应该是一个 JSON 对象。");
	return value;
}

/** 校验一个模型名或超时等文本字段 */
function checkModel(value) {
	const model = String(value ?? "").trim();
	if (!model) throw new ApiError("模型名不能为空。");
	if (model.length > 100 || /\s/.test(model)) throw new ApiError("模型名不对：不能有空格，最多 100 个字符。");
	return model;
}
function checkTimeout(value) {
	const seconds = Number(value);
	if (!Number.isInteger(seconds) || seconds < TIMEOUT.min || seconds > TIMEOUT.max) throw new ApiError(`最多等待时间要在 ${TIMEOUT.min} 到 ${TIMEOUT.max} 秒之间。`);
	return String(seconds);
}
function checkPrompt(value) {
	const prompt = String(value ?? "");
	if (prompt.length > 8000) throw new ApiError("系统提示词太长了，最多 8000 个字符。");
	return prompt;
}

/**
 * 给前端看的当前状态（不含密钥原文）。
 * @returns {object} 设置、统计和最近请求
 */
function buildView() {
	const settings = readSettings();
	const cfg = resolveConfig(settings);
	const state = readState();
	const prompt = String(settings.SystemPrompt ?? "");
	return {
		ok: true,
		version: VERSION,
		configured: cfg.ok,
		error: cfg.ok ? "" : cfg.error,
		hasKey: Boolean(settings.Key),
		keyMask: settings.Key ? maskKey(settings.Key) : "",
		model: cfg.model,
		timeout: cfg.timeout,
		systemPrompt: prompt,
		defaultPrompt: defaultSystemPrompt(),
		usingDefaultPrompt: !prompt.trim(),
		logLevel: settings.LogLevel ?? "",
		stats: { ok: state.ok ?? 0, fail: state.fail ?? 0 },
		history: Array.isArray(state.history) ? state.history.slice(0, 6) : [],
		test: state.test ?? null,
	};
}

/**
 * 保存面板提交的设置。没有传的字段保持不动；apiKey 留空也保持不动。
 * @param {object} body 请求体
 * @returns {object} 保存后的 buildView()
 */
function save(body) {
	const next = { ...readSettings() };
	if (body.model !== undefined) next.Model = checkModel(body.model);
	if (body.timeout !== undefined) next.Timeout = checkTimeout(body.timeout);
	if (body.systemPrompt !== undefined) {
		const prompt = checkPrompt(body.systemPrompt);
		if (prompt.trim()) next.SystemPrompt = prompt;
		else delete next.SystemPrompt;
	}
	if (body.logLevel !== undefined) {
		const level = String(body.logLevel ?? "");
		if (["", "OFF", "ERROR", "WARN", "INFO", "DEBUG", "ALL"].includes(level)) {
			if (level) next.LogLevel = level;
			else delete next.LogLevel;
		}
	}
	if (body.clearKey === true) delete next.Key;
	else if (typeof body.apiKey === "string" && body.apiKey.trim()) {
		const key = body.apiKey.trim();
		if (key.length > 300) throw new ApiError("API Key 太长了。");
		next.Key = key;
	}
	saveSettings(next);
	return buildView();
}

/** 把「还没保存的草稿 + 已保存的设置」拼成测试用的配置 */
function draftSettings(body) {
	const draft = { ...readSettings() };
	if (typeof body.model === "string" && body.model.trim()) draft.Model = body.model.trim();
	if (body.timeout !== undefined) draft.Timeout = String(body.timeout);
	if (typeof body.systemPrompt === "string") draft.SystemPrompt = body.systemPrompt;
	if (typeof body.apiKey === "string" && body.apiKey.trim()) draft.Key = body.apiKey.trim();
	return draft;
}

/**
 * 用面板里的设置（或还没保存的草稿）向 DeepSeek 发一次很短的请求，验证配置是否可用。
 * @param {object} body 请求体（可带 apiKey / model / timeout / systemPrompt 草稿）
 * @returns {Promise<object>} {ok, ms, text?, error?}
 */
async function test(body) {
	const cfg = resolveConfig(draftSettings(body));
	if (!cfg.ok) return { ok: false, error: cfg.error, ms: 0 };
	const started = Date.now();
	try {
		const reply = await callModel(cfg, [{ role: "user", parts: [{ type: "text", text: "请只回复四个字：连接正常" }] }], { timeout: Math.min(cfg.timeout, 30) });
		const ms = Date.now() - started;
		recordTest({ ok: true, ms, provider: "deepseek", model: cfg.model });
		return { ok: true, ms, text: reply.text.trim().slice(0, 200), model: cfg.model };
	} catch (error) {
		const ms = Date.now() - started;
		const message = error?.message ?? String(error);
		recordTest({ ok: false, ms, provider: "deepseek", model: cfg.model, error: message });
		return { ok: false, ms, error: message, model: cfg.model };
	}
}

/**
 * 设置面板的后端入口。
 * @param {string} action view / save / test / reset
 * @param {string|object} rawBody 请求体
 * @returns {Promise<object>} 给前端的 JSON
 */
export async function handleApi(action, rawBody) {
	const body = parseBody(rawBody);
	if (action === "view") return buildView();
	if (action === "save") return save(body);
	if (action === "test") return test(body);
	if (action === "reset") {
		resetStats();
		return buildView();
	}
	throw new ApiError("没有这个操作。", 404);
}
