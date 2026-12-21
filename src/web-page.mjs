/**
 * 精简自用版的设置页面：一个纯 HTML 页面（没有外链、没有框架），样式和脚本内联，
 * 由 CSP 的随机数放行。页面脚本只和同站的 /siri-llm/api/* 通信。
 */

const TITLE = "Siri 换脑 · DeepSeek 自用版";

/** 把文字放进网页前先转义（提示页里的错误文字也会用到） */
const escapeHtml = text =>
	String(text).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

/**
 * 页面响应头。CSP 只放行带本次随机数的脚本和样式，只允许连自己。
 * @param {string} nonce 本次响应的随机数
 * @param {{script?:boolean}} [options] script 为 true 时放行带随机数的脚本
 * @returns {Record<string, string>} 响应头
 */
export function pageHeaders(nonce, { script = false } = {}) {
	const extra = script ? `script-src 'nonce-${nonce}'; connect-src 'self'; ` : "";
	return {
		"Content-Type": "text/html; charset=utf-8",
		"Cache-Control": "no-store",
		"Content-Security-Policy": `default-src 'none'; style-src 'nonce-${nonce}'; img-src data:; ${extra}base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
		"X-Frame-Options": "DENY",
		"X-Content-Type-Options": "nosniff",
		"Referrer-Policy": "no-referrer",
	};
}

const STYLE = `
:root{color-scheme:light dark;--bg:#f2f4f8;--card:#fff;--ink:#14181f;--muted:#5c6675;--line:#dfe4ec;--accent:#2f6fed;--accent-ink:#fff;--ok:#12804a;--bad:#b3261e;--code:#f3f5f9}
@media(prefers-color-scheme:dark){:root{--bg:#0f1218;--card:#171c25;--ink:#e8ecf3;--muted:#98a3b4;--line:#2a3140;--accent:#6b9cff;--accent-ink:#0b1020;--ok:#5fd39b;--bad:#ff9d97;--code:#111620}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue",Arial,sans-serif}
main{max-width:700px;margin:0 auto;padding:24px 16px 56px}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin:8px 0 12px}
.eyebrow{margin:0 0 2px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
h1{font-size:28px;line-height:1.25;margin:0}
h1 span{color:var(--accent)}
h2{font-size:17px;margin:0 0 14px}
.lead{margin:0 0 18px;color:var(--muted)}
.badge{border:1px solid var(--line);border-radius:999px;padding:4px 12px;font-size:13px;white-space:nowrap;color:var(--muted)}
.badge.ok{color:var(--ok);border-color:currentColor}
.badge.no{color:var(--bad);border-color:currentColor}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px;margin:14px 0}
.row{display:block;margin:0 0 16px}
label{display:block;font-size:14px;font-weight:600;margin-bottom:6px}
input,textarea{width:100%;font:inherit;color:var(--ink);background:var(--code);border:1px solid var(--line);border-radius:10px;padding:11px 12px}
input{min-height:46px}
textarea{resize:vertical;line-height:1.5}
input:focus,textarea:focus{outline:2px solid var(--accent);outline-offset:1px}
.hint{margin:5px 0 0;font-size:13px;color:var(--muted)}
details{margin:4px 0 14px}
summary{cursor:pointer;font-size:14px;font-weight:600;padding:4px 0}
.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
button{font:inherit;font-weight:600;min-height:46px;padding:0 18px;border-radius:10px;border:1px solid var(--line);background:var(--code);color:var(--ink);cursor:pointer}
button.primary{background:var(--accent);color:var(--accent-ink);border-color:transparent}
button.ghost{color:var(--bad)}
button[disabled]{opacity:.5}
.msg{margin:12px 0 0;font-size:14px;white-space:pre-wrap;min-height:1.4em}
.msg.ok{color:var(--ok)} .msg.bad{color:var(--bad)}
.stats{font-size:15px;margin-bottom:8px}
.stats b{font-variant-numeric:tabular-nums}
#history{list-style:none;padding:0;margin:8px 0 0}
#history li{padding:8px 0;border-top:1px solid var(--line);font-size:13px;color:var(--muted);overflow-wrap:anywhere}
#history li.ok{color:var(--ok)} #history li.bad{color:var(--bad)}
ol{padding-left:20px;margin:0 0 8px}
li{margin:4px 0}
a{color:var(--accent)}
`;

/** 页面里用到的前端脚本。只有字符串拼接，没有模板字面量，方便放进下面的模板字符串。 */
const SCRIPT = `
(function(){
  var TOKEN = __TOKEN__;
  function $(id){ return document.getElementById(id); }
  function text(el, value){ el.textContent = value == null ? "" : String(value); }
  function api(action, body){
    return fetch("api/" + action, {
      method: "POST",
      headers: { "content-type": "application/json", "x-siri-token": TOKEN },
      body: JSON.stringify(body || {})
    }).then(function(res){
      return res.json().catch(function(){ return {}; }).then(function(json){
        if (!res.ok) throw new Error(json.error || ("请求失败（HTTP " + res.status + "）"));
        return json;
      });
    });
  }
  var view = null;
  function setMsg(message, kind){ var el = $("msg"); text(el, message); el.className = "msg" + (kind ? " " + kind : ""); }
  function shortTime(t){
    try { return new Date(t).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }); }
    catch (e) { return ""; }
  }
  function describeEntry(entry){
    if (entry.pass) return "放行（没接管）";
    var head = (entry.ok ? "成功" : "失败") + " · " + (entry.model || "DeepSeek") + " · " + Math.round((entry.ms || 0) / 100) / 10 + " 秒 · " + (entry.chars || 0) + " 字";
    if (!entry.ok && entry.error) head += " · " + entry.error;
    return head;
  }
  function render(v){
    view = v;
    var badge = $("badge");
    text(badge, v.configured ? "已配置" : "未配置");
    badge.className = "badge " + (v.configured ? "ok" : "no");
    text($("keyHint"), v.hasKey ? ("已保存 " + v.keyMask + "。留空表示不改。") : "还没填 API Key。");
    $("key").value = "";
    $("key").placeholder = v.hasKey ? v.keyMask : "sk-...";
    $("model").value = v.model || "";
    $("timeout").value = v.timeout;
    $("prompt").value = v.systemPrompt || "";
    $("prompt").placeholder = v.usingDefaultPrompt ? "留空使用内置提示词" : "";
    text($("promptHint"), v.usingDefaultPrompt ? "当前使用内置提示词。填写后点保存即改为自定义；清空保存可恢复内置。" : "当前使用自定义提示词。清空后点保存可恢复内置。");
    $("clear").hidden = !v.hasKey;
    text($("stats"), (v.configured ? "" : (v.error + " ")) + "成功 " + (v.stats.ok || 0) + " 次 · 失败 " + (v.stats.fail || 0) + " 次");
    var list = $("history");
    list.textContent = "";
    var history = v.history || [];
    if (!history.length) {
      var empty = document.createElement("li");
      text(empty, "还没有请求记录。");
      list.appendChild(empty);
    }
    history.forEach(function(entry){
      var li = document.createElement("li");
      li.className = entry.ok ? "ok" : "bad";
      text(li, shortTime(entry.t) + " · " + describeEntry(entry));
      list.appendChild(li);
    });
    var test = v.test;
    text($("testInfo"), test ? ("上次测试：" + (test.ok ? "成功" : "失败") + " · " + Math.round(test.ms || 0) + " 毫秒" + (test.error ? " · " + test.error : "")) : "还没有测试过。");
    text($("about"), "版本 " + (v.version || "开发版") + " · 基于 SirilLM/siri-llm 精简改造 · 只管 Siri 通用问答一条路径");
  }
  function fields(){
    var data = {
      model: $("model").value.trim(),
      timeout: Number($("timeout").value),
      systemPrompt: $("prompt").value
    };
    var key = $("key").value.trim();
    if (key) data.apiKey = key;
    return data;
  }
  function refresh(){
    return api("view").then(render).catch(function(err){ setMsg(err.message, "bad"); });
  }
  $("save").addEventListener("click", function(){
    var button = this;
    button.disabled = true;
    setMsg("正在保存…", "");
    api("save", fields()).then(function(v){
      render(v);
      setMsg("已保存。现在可以用 Siri 说「问千问 ……」试试。", "ok");
    }).catch(function(err){ setMsg(err.message, "bad"); }).then(function(){ button.disabled = false; });
  });
  $("test").addEventListener("click", function(){
    var button = this;
    button.disabled = true;
    setMsg("正在连接 DeepSeek…", "");
    api("test", fields()).then(function(result){
      if (result.ok) setMsg("连接正常 · " + Math.round(result.ms || 0) + " 毫秒\\n模型回答：" + (result.text || ""), "ok");
      else setMsg("连接失败 · " + (result.ms || 0) + " 毫秒\\n" + (result.error || "未知错误"), "bad");
    }).catch(function(err){ setMsg(err.message, "bad"); }).then(function(){ button.disabled = false; });
  });
  $("clear").addEventListener("click", function(){
    if (!confirm("确定清除已保存的 API Key？")) return;
    api("save", { clearKey: true }).then(function(v){
      render(v);
      setMsg("已清除 API Key。", "ok");
    }).catch(function(err){ setMsg(err.message, "bad"); });
  });
  $("reset").addEventListener("click", function(){
    if (!confirm("清除成功 / 失败次数和最近请求记录？设置不会动。")) return;
    api("reset", {}).then(function(v){ render(v); setMsg("统计已清除。", "ok"); }).catch(function(err){ setMsg(err.message, "bad"); });
  });
  refresh();
})();
`;

const shell = ({ nonce, body, script = "" }) => `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f2f4f8">
<meta name="theme-color" content="#f2f4f8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f1218" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${TITLE}">
<meta name="format-detection" content="telephone=no">
<meta name="referrer" content="no-referrer">
<title>${TITLE}</title>
<style nonce="${nonce}">${STYLE}</style>
</head>
<body>
${body}
${script}
</body>
</html>
`;

/**
 * 设置面板本体。
 * @param {{token:string, nonce:string}} options token 是访问令牌（只能是十六进制）；nonce 是本次响应的随机数
 * @returns {string} 网页
 */
export function renderPanelPage({ token, nonce }) {
	if (!/^[0-9a-f]+$/.test(token)) throw new Error("令牌格式不对");
	const script = `<script nonce="${nonce}">${SCRIPT.replace("__TOKEN__", JSON.stringify(token))}</script>`;
	return shell({
		nonce,
		body: `<main>
<header class="top">
<div><p class="eyebrow">Siri 换脑 · 自用版</p><h1>Siri 换脑 <span>DeepSeek</span></h1></div>
<span id="badge" class="badge">读取中</span>
</header>
<p class="lead">只把 Siri 的「问千问」通用问答换成 DeepSeek。写作工具、视觉智能、画图不由本模块接管。</p>

<section class="card">
<h2>DeepSeek</h2>
<div class="row">
<label for="key">API Key</label>
<input id="key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sk-...">
<p class="hint" id="keyHint"></p>
</div>
<div class="row">
<label for="model">模型</label>
<input id="model" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="deepseek-flash">
</div>
<div class="row">
<label for="timeout">最多等待（秒）</label>
<input id="timeout" type="number" inputmode="numeric" min="10" max="110">
<p class="hint">10 到 110 秒。模型的回答写完后会一次性显示给 Siri。</p>
</div>
<details>
<summary>系统提示词</summary>
<textarea id="prompt" rows="7" spellcheck="false"></textarea>
<p class="hint" id="promptHint"></p>
</details>
<div class="actions">
<button id="save" class="primary" type="button">保存</button>
<button id="test" type="button">测试连接</button>
<button id="clear" class="ghost" type="button" hidden>清除 API Key</button>
</div>
<p id="msg" class="msg" role="status" aria-live="polite"></p>
</section>

<section class="card">
<h2>状态</h2>
<p class="stats" id="stats"></p>
<p class="hint" id="testInfo"></p>
<details>
<summary>最近请求</summary>
<ul id="history"></ul>
</details>
<div class="actions"><button id="reset" type="button">清空统计</button></div>
</section>

<section class="card">
<h2>怎么用</h2>
<ol>
<li>对 Siri 说「问千问，……」。只有这类通用问答会交给 DeepSeek。</li>
<li>改完设置要点「保存」；「测试连接」用的只是还没保存的草稿。</li>
<li>想恢复原样：在小火箭的配置 → 模块里关掉「Siri 换脑 · DeepSeek 自用版」。</li>
</ol>
<p class="hint" id="about"></p>
</section>
</main>`,
		script,
	});
}

/** 链接过期、打不开之类的提示页 */
export function renderNoticePage({ heading, lines, nonce }) {
	return shell({
		nonce,
		body: `<main><section class="card">
<h1>${escapeHtml(heading)}</h1>
<p>${escapeHtml(lines.join("\n")).replaceAll("\n", "<br>")}</p>
</section></main>`,
	});
}
