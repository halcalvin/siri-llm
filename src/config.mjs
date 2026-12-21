import { readSettings } from "./settings.mjs";

/**
 * 精简自用版配置：只有 DeepSeek 一个服务商，只有 Siri 对话一条路径。
 * 没有 Provider 选项、没有中转、没有自定义服务商、没有画图、视觉、写作、联网搜索。
 */

/** 默认模型。可以在设置面板里改成自己账号能用的模型名。 */
export const DEFAULT_MODEL = "deepseek-flash";
/** 等待模型的最长秒数：默认值和允许范围。上限要小于模块里脚本自身的超时（120 秒） */
export const TIMEOUT = { default: 60, min: 10, max: 110 };

/** 内置系统提示词。只描述「Siri 通用问答」这一件事。 */
export function defaultSystemPrompt() {
	return [
		"你是 iPhone 上 Siri 背后的智能助手。用户用什么语言提问就用什么语言回答，直接给出结果，不要寒暄和自我介绍。",
		"回答排版简洁，不要使用 emoji。",
		"写作类请求（小说、文章、文案等）直接写出完整内容，不要先反问需求。",
		"用户是对 Siri 说「问千问」「让千问……」「帮我问千问……」这类话来唤起你的。这只是唤起方式，请忽略这些说法，直接回答问题本身，不要说你没法向千问提问。",
		"回答日期、星期、时间、节日、农历之类的问题时，以系统提示最后给出的「当前时间」为准，那是用户手机上的时间。",
		"你不能直接画图。用户要求画图时，如实说明，并给一段可以交给绘图工具的提示词。",
		"用户要求生成视频时，说明目前无法生成视频，并给一段可以交给视频工具的提示词。",
		"如果用户消息里出现「[图片：…]」这样的占位说明，说明你看不到图片，请如实告诉用户，不要编造图片内容。",
	].join("\n");
}

/**
 * 把设置整理成可直接用的配置。
 * @param {Record<string, string>} [settings] 不传就读取本机保存的设置
 * @returns {{ok:true, provider:"deepseek", label:"DeepSeek", model:string, key:string, timeout:number, system:string}
 *         | {ok:false, provider:"deepseek", label:"DeepSeek", model:string, error:string}}
 */
export function resolveConfig(settings = readSettings()) {
	const rawKey = String(settings.Key ?? "").trim();
	const key = rawKey.replace(/^Bearer\s+/i, "").trim();
	const model = String(settings.Model ?? "").trim() || DEFAULT_MODEL;
	const seconds = Number.parseInt(settings.Timeout, 10);
	const timeout = Math.min(TIMEOUT.max, Math.max(TIMEOUT.min, Number.isFinite(seconds) ? seconds : TIMEOUT.default));
	const system = String(settings.SystemPrompt ?? "").trim() || defaultSystemPrompt();
	if (!key) {
		return {
			ok: false,
			provider: "deepseek",
			label: "DeepSeek",
			model,
			error: "DeepSeek 的 API Key 还没填。打开 设置 → 千问 → 反馈与申诉，在设置面板里填上。",
		};
	}
	return { ok: true, provider: "deepseek", label: "DeepSeek", model, key, timeout, system };
}

/**
 * 把密钥遮成 `sk-a…wxyz` 的样子，用于面板和日志。
 * @param {string} key 密钥
 * @returns {string} 遮蔽后的文本；太短时只说「已填写」
 */
export function maskKey(key) {
	return key.length > 12 ? `${key.slice(0, 4)}…${key.slice(-4)}` : "已填写";
}
