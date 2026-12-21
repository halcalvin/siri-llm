import { Storage } from "./deps.mjs";

/** 持久化键名：请求脚本写入，面板脚本读取（共用同一个显式键名） */
const KEY = "SiriDS_State";
/** 请求记录最多留几条（设置面板的「最近请求」用） */
export const KEEP_HISTORY = 20;

/**
 * 读取已保存的状态。
 * @returns {{last?:object,test?:object,history?:object[],ok?:number,fail?:number}} 没有数据时是空对象
 */
export function readState() {
	const state = Storage.getItem(KEY, {});
	return state && typeof state === "object" ? state : {};
}

/**
 * 合并写入状态。
 * @param {object} patch 要更新的字段
 */
function patchState(patch) {
	Storage.setItem(KEY, { ...readState(), ...patch });
}

/** 把一条记录放到请求记录的最前面，只留最近的 KEEP_HISTORY 条 */
const pushHistory = (history, entry) => [entry, ...(Array.isArray(history) ? history : [])].slice(0, KEEP_HISTORY);

/**
 * 记录一次请求的结果，并累加成功 / 失败次数。
 * @param {{ok:boolean,provider?:string,label?:string,model?:string,ms:number,chars:number,error?:string}} result 本次结果
 */
export function recordRequest(result) {
	const state = readState();
	const entry = { ...result, t: Date.now(), error: result.error?.slice(0, 200) };
	patchState({
		ok: (state.ok ?? 0) + (result.ok ? 1 : 0),
		fail: (state.fail ?? 0) + (result.ok ? 0 : 1),
		last: entry,
		history: pushHistory(state.history, entry),
	});
}

/**
 * 记录一次「测试连接」的结果（不计入累计次数）。只存这几项，模型的回答不存。
 * @param {{ok:boolean,ms:number,provider?:string,model?:string,error?:string}} result 测试结果
 */
export function recordTest({ ok, ms, provider, model, error }) {
	patchState({ test: { ok, ms, provider, model, t: Date.now(), error: error?.slice(0, 200) } });
}

/** 清除累计次数、请求记录、最近一次请求和测试结果 */
export function resetStats() {
	patchState({ ok: 0, fail: 0, last: undefined, test: undefined, history: undefined });
}
