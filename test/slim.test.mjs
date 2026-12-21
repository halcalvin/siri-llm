import assert from "node:assert/strict";
import { test } from "node:test";
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";
import { surge, setInput } from "./surge-global.mjs";
import { run as runRequest } from "../src/main.mjs";
import { route, run as runWeb } from "../src/web.mjs";
import { ENTRY_PATH, OAUTH_HOST, PANEL_PATH } from "../src/constants.mjs";

const DELTA = "session.response.choices[].items[].message.content[].text.value.delta";
const SESSION_CREATED = "session.created";
const SETTINGS_KEY = "SiriDS_Settings";

/** 把 SSE 文本拆成 {event,data} 数组 */
function parseFrames(raw) {
	return raw
		.split("\n\n")
		.map(block => block.trim())
		.filter(Boolean)
		.map(block => {
			const [eventLine, dataLine] = block.split("\n");
			return { event: eventLine.slice("event: ".length), data: JSON.parse(dataLine.slice("data: ".length)) };
		});
}

/** 把 delta 拼回 Siri 的 JSON 回答 */
function joinDeltas(frames) {
	const raw = frames
		.filter(frame => frame.event === DELTA)
		.map(frame => frame.data[DELTA].delta)
		.join("");
	return JSON.parse(raw);
}

/** 一个本地假 DeepSeek 上游：记录请求、按 replyText 回 OpenAI 格式的 JSON */
async function startUpstream({ replyText = "你好，世界！", status = 200, rawBody } = {}) {
	const requests = [];
	const server = createServer(async (request, response) => {
		let body = "";
		for await (const chunk of request) body += chunk;
		let parsed = null;
		try {
			parsed = JSON.parse(body);
		} catch {}
		requests.push({ url: request.url, method: request.method, headers: request.headers, body: parsed });
		response.writeHead(status, { "content-type": "application/json" });
		response.end(rawBody ?? JSON.stringify({ choices: [{ message: { role: "assistant", content: replyText } }] }));
	});
	await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
	const port = server.address().port;
	const url = `http://127.0.0.1:${port}`;
	surge.route = original => original.replace("https://api.deepseek.com", url);
	return { requests, url, close: () => new Promise(resolve => server.close(resolve)) };
}

/** 往「本机存储」里塞设置 */
function seed(settings) {
	surge.store.set(SETTINGS_KEY, JSON.stringify(settings));
}

const askBody = (text = "嘿Siri，问千问 用一句话介绍杭州") => ({
	input: [{ type: "message", message: { role: "user", content: [{ type: "text", text }] } }],
});
const siriHeaders = { "User-Agent": "Siri (iPhone - Version 27.3.0)" };

/** 触发一次 Siri 请求脚本，返回 $done 的 payload */
async function trigger(body = askBody(), { headers = siriHeaders, url = "https://prod-yabuli.qianwen.com/v1/sessions/responses" } = {}) {
	surge.done.length = 0;
	setInput({ body, headers, url });
	await runRequest();
	assert.equal(surge.done.length, 1, "$done 必须恰好调用一次");
	return surge.done[0];
}

test("Siri 对话：调用 DeepSeek、按千问格式返回、去掉唤起说法", async t => {
	const up = await startUpstream();
	t.after(() => up.close());
	surge.reset();
	seed({ Key: "sk-test-1234567890", Model: "deepseek-flash", Timeout: "60" });

	const out = await trigger();
	assert.equal(out.response.status, 200);
	assert.match(out.response.headers["Content-Type"], /text\/event-stream/);
	const frames = parseFrames(out.response.body);
	const json = joinDeltas(frames);
	assert.equal(json.content, "你好，世界！");
	assert.equal(frames.at(-1).event, "session.response.done");
	assert.equal(surge.blocked.length, 0);

	assert.equal(up.requests.length, 1);
	const [req] = up.requests;
	assert.equal(req.url, "/chat/completions");
	assert.equal(req.headers.authorization, "Bearer sk-test-1234567890");
	assert.equal(req.body.model, "deepseek-flash");
	assert.equal(req.body.stream, false);
	assert.deepEqual(req.body.thinking, { type: "disabled" });
	assert.equal(req.body.messages[0].role, "system");
	assert.match(req.body.messages[0].content, /当前时间：/);
	assert.equal(req.body.messages.at(-1).content, "用一句话介绍杭州", "开头的「嘿Siri，问千问」应被清理");
	assert.equal(req.body.tools, undefined, "精简版不带任何工具");
});

test("追问：从本地前文接上，而不是重发「问千问」", async t => {
	const up = await startUpstream();
	t.after(() => up.close());
	surge.reset();
	seed({ Key: "sk-test-1234567890", Model: "deepseek-flash" });

	const out = await trigger();
	const frames = parseFrames(out.response.body);
	const sessionId = frames.find(frame => frame.event === SESSION_CREATED).data[SESSION_CREATED].id;
	assert.match(sessionId, /^sess_/);

	const second = await trigger(askBody("再说详细一点"), {
		url: `https://prod-yabuli.qianwen.com/v1/sessions/${sessionId}/responses`,
	});
	assert.ok(second.response);
	assert.equal(joinDeltas(parseFrames(second.response.body)).content, "你好，世界！");

	assert.equal(up.requests.length, 2);
	const messages = up.requests[1].body.messages;
	assert.equal(messages.length, 4, "system + 上一轮 user/assistant + 新的一句");
	assert.equal(messages[1].content, "用一句话介绍杭州");
	assert.equal(messages[2].role, "assistant");
	assert.equal(messages[3].content, "再说详细一点");
});

test("写作工具 / 视觉智能：不接管，原样放行，不访问 DeepSeek", async t => {
	const up = await startUpstream();
	t.after(() => up.close());
	surge.reset();
	seed({ Key: "sk-test-1234567890", Model: "deepseek-flash" });

	for (const [agent] of [["WritingTools (iPhone - Version 27.3.0)"], ["VisualIntelligence (iPhone - Version 27.3.0)"]]) {
		surge.done.length = 0;
		setInput({ body: askBody(), headers: { "User-Agent": agent } });
		await runRequest();
		assert.equal(surge.done.length, 1);
		assert.deepEqual(surge.done[0], {}, "非 Siri 对话应该返回空对象让原请求照旧发出");
	}
	assert.equal(up.requests.length, 0);
});

test("没填 API Key：Siri 里显示「还没配置好」，不请求上游", async t => {
	const up = await startUpstream();
	t.after(() => up.close());
	surge.reset();

	const out = await trigger();
	const frames = parseFrames(out.response.body);
	const json = joinDeltas(frames);
	assert.match(json.content, /还没配置好/);
	assert.match(json.content, /API Key/);
	assert.equal(up.requests.length, 0);
	const state = JSON.parse(surge.store.get("SiriDS_State"));
	assert.equal(state.fail, 1);
});

test("DeepSeek 报错时，Siri 的回答里给出中文原因", async t => {
	const up = await startUpstream({ status: 401, rawBody: JSON.stringify({ error: { message: "Authentication Fails" } }) });
	t.after(() => up.close());
	surge.reset();
	seed({ Key: "sk-bad", Model: "deepseek-flash" });

	const out = await trigger();
	const json = joinDeltas(parseFrames(out.response.body));
	assert.match(json.content, /请求失败/);
	assert.match(json.content, /DeepSeek 返回 401/);
	assert.match(json.content, /Authentication Fails/);
});

/** 模拟 Shadowrocket 把设置面板的请求交给 web 脚本 */
async function callWeb(path, { method = "GET", headers = {}, body } = {}) {
	surge.done.length = 0;
	globalThis.$request = { url: `https://${OAUTH_HOST}${path}`, method, headers, body };
	await runWeb();
	assert.equal(surge.done.length, 1, "$done 必须恰好调用一次");
	return surge.done[0].response;
}

test("设置面板：入口跳转 → 页面 → 看设置 → 保存 → 测试", async t => {
	const up = await startUpstream({ replyText: "连接正常" });
	t.after(() => up.close());
	surge.reset();

	const entry = await callWeb(ENTRY_PATH);
	assert.equal(entry.status, 302);
	const location = new URL(entry.headers.Location);
	assert.equal(location.hostname, OAUTH_HOST);
	assert.equal(location.pathname, PANEL_PATH);
	const token = location.searchParams.get("t");
	assert.match(token, /^[0-9a-f]+$/);

	const page = await callWeb(PANEL_PATH + `?t=${token}`);
	assert.equal(page.status, 200);
	assert.match(page.body, /Siri 换脑/);
	assert.match(page.body, /id="key"/);
	assert.match(page.headers["Content-Security-Policy"], /script-src 'nonce-/);
	const pageScript = /<script nonce="[^"]+">([\s\S]*?)<\/script>/.exec(page.body)?.[1];
	assert.ok(pageScript, "面板页应该带内联脚本");
	assert.doesNotThrow(() => new vm.Script(pageScript), "面板页的脚本语法要过");
	assert.ok(!page.body.includes("__TOKEN__"));

	const post = (action, payload = {}) =>
		callWeb(PANEL_PATH + `api/${action}`, {
			method: "POST",
			headers: { "x-siri-token": token, "sec-fetch-site": "same-origin" },
			body: JSON.stringify(payload),
		});
	const jsonOf = response => JSON.parse(response.body);

	const before = await post("view");
	assert.equal(before.status, 200);
	assert.equal(jsonOf(before).configured, false);
	assert.equal(jsonOf(before).hasKey, false);

	const saved = await post("save", { apiKey: "sk-abc123456789xyz", model: "deepseek-flash", timeout: 70, systemPrompt: "" });
	assert.equal(saved.status, 200);
	const after = jsonOf(saved);
	assert.equal(after.hasKey, true);
	assert.equal(after.configured, true);
	assert.equal(after.timeout, 70);
	assert.ok(!saved.body.includes("sk-abc123456789xyz"), "密钥不能回传给页面");
	const stored = JSON.parse(surge.store.get(SETTINGS_KEY));
	assert.equal(stored.Key, "sk-abc123456789xyz");

	const tested = await post("test", { apiKey: "", model: "deepseek-flash", timeout: 30, systemPrompt: "" });
	assert.equal(tested.status, 200);
	assert.equal(jsonOf(tested).ok, true, jsonOf(tested).error);
	assert.equal(up.requests.at(-1).headers.authorization, "Bearer sk-abc123456789xyz");
	assert.equal(up.requests.at(-1).body.messages.at(-1).content, "请只回复四个字：连接正常");

	const badTimeout = await post("save", { timeout: 3 });
	assert.equal(badTimeout.status, 400);
	assert.match(jsonOf(badTimeout).error, /10 到 110/);

	const noToken = await callWeb(PANEL_PATH + "api/view", { method: "POST", body: "{}" });
	assert.equal(noToken.status, 401);

	const reset = await post("reset");
	assert.equal(reset.status, 200);
	assert.deepEqual(jsonOf(reset).stats, { ok: 0, fail: 0 });
});

test("route：只有入口、面板页和接口会命中", () => {
	const origin = `https://${OAUTH_HOST}`;
	assert.equal(route(`${origin}${ENTRY_PATH}`).kind, "entry");
	assert.equal(route(`${origin}${PANEL_PATH}?t=abc`).kind, "page");
	assert.equal(route(`${origin}${PANEL_PATH}api/save`).action, "save");
	assert.equal(route("https://example.com/not-ours").kind, "missing");
});

test("构建产物：两个脚本都在，纯 ASCII，模块只带两个脚本和两个 MITM 主机", () => {
	assert.ok(existsSync("dist/SiriLLM.request.js"));
	assert.ok(existsSync("dist/SiriLLM.web.js"));
	for (const file of ["dist/SiriLLM.request.js", "dist/SiriLLM.web.js"]) {
		const text = readFileSync(file, "utf8");
		assert.ok(!/[^\x00-\x7F]/.test(text), `${file} 应该是纯 ASCII`);
		assert.ok(text.length < 120_000, `${file} 应该足够小`);
	}
	const module = readFileSync("Siri.DeepSeek.sgmodule", "utf8");
	assert.equal((module.match(/^SiriLLM\.[a-z]+ = /gm) ?? []).length, 2, "只有 request 和 web 两个脚本");
	assert.match(module, /script-path=https:\/\/raw\.githubusercontent\.com\/halcalvin\/siri-llm\/main\/dist\/SiriLLM\.request\.js/);
	assert.match(module, /hostname = %APPEND% prod-yabuli\.qianwen\.com, oauth2-open\.qianwen\.com\n/);
	assert.ok(!module.includes("yabuli-sh-prod"), "图片主机不应再出现在 MITM 名单里");
	assert.equal(module, readFileSync("Siri.DeepSeek.sgmodule", "utf8"), "模块文件读得出来");
});

test("打包后的 dist 能完整跑通一次对话（VM 里只有脚本环境）", async t => {
	const up = await startUpstream({ replyText: "来自打包脚本的回答" });
	t.after(() => up.close());
	surge.reset();
	seed({ Key: "sk-bundle-1234567890", Model: "deepseek-flash", Timeout: "60" });

	surge.done.length = 0;
	globalThis.$request = {
		url: "https://prod-yabuli.qianwen.com/v1/sessions/responses",
		method: "POST",
		headers: siriHeaders,
		body: JSON.stringify(askBody()),
	};
	const sandbox = { ...surge.globals, $request: globalThis.$request, console: { log() {} }, setTimeout, clearTimeout };
	vm.createContext(sandbox);
	vm.runInContext(readFileSync("dist/SiriLLM.request.js", "utf8"), sandbox);
	const out = await surge.waitDone();
	assert.ok(out.response, "打包脚本应该给出响应");
	const json = joinDeltas(parseFrames(out.response.body));
	assert.equal(json.content, "来自打包脚本的回答");
	assert.equal(up.requests.length, 1);
	assert.equal(up.requests[0].body.model, "deepseek-flash");
});
