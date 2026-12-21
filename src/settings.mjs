import { Storage } from "./deps.mjs";

/**
 * 精简自用版：设置只存在本机（Shadowrocket 的本地存储）里，由设置面板读写。
 * 键名和上游区分开，避免和官方版模块的设置混在一起。
 */
export const SETTINGS_KEY = "SiriDS_Settings";

/** 允许保存的字段。其余字段一律忽略，免得旧版本留下的东西混进来。 */
const FIELDS = ["Key", "Model", "Timeout", "SystemPrompt", "LogLevel"];

/**
 * 读出已保存的设置。
 * @returns {Record<string, string>} 没有保存过时是空对象
 */
export function readSettings() {
	const saved = Storage.getItem(SETTINGS_KEY, {});
	if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
	const result = {};
	for (const name of FIELDS) if (typeof saved[name] === "string" && saved[name] !== "") result[name] = saved[name];
	return result;
}

/**
 * 保存设置（整份替换）。
 * @param {Record<string, string>} settings 新的设置
 * @returns {Record<string, string>} 实际保存下来的设置
 */
export function saveSettings(settings) {
	const next = {};
	for (const name of FIELDS) if (typeof settings?.[name] === "string" && settings[name] !== "") next[name] = settings[name];
	if (Object.keys(next).length > 0) Storage.setItem(SETTINGS_KEY, next);
	else Storage.removeItem(SETTINGS_KEY);
	return next;
}

/** 清掉全部设置（回到未配置状态）。 */
export function clearSettings() {
	Storage.removeItem(SETTINGS_KEY);
}
