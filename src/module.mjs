import { OAUTH_HOST, PATTERNS, SIRI_HOST } from "./constants.mjs";

/**
 * 只为 Shadowrocket 生成模块（精简自用版）。
 * 只有两个脚本：Siri 对话请求 + 设置面板；MITM 主机只留 qianwen 的两个域名。
 */

export const MODULE_NAME = "Siri 换脑 · DeepSeek 自用版";
const AUTHOR = "halcalvin (fork of SirilLM/siri-llm)";
const HOMEPAGE = "https://github.com/halcalvin/siri-llm";

const DESCRIPTION =
	"只把 Siri 的「问千问」通用问答换成 DeepSeek 的精简自用版。写作工具、视觉智能、画图、联网搜索都不接管。设置面板：iOS 设置 > 千问 > 反馈与申诉。";

const scriptUrl = (repoBase, name) => `${repoBase.replace(/\/+$/, "")}/dist/SiriLLM.${name}.js`;

/**
 * 生成 Shadowrocket 模块文件。
 * @param {{version:string,date:string,scriptBase:string}} options 版本、日期、脚本所在网址前缀
 * @returns {string} .sgmodule 文本
 */
export function renderShadowrocket({ version, date, repoBase }) {
	const at = name => scriptUrl(repoBase, name);
	const icon = `${repoBase.replace(/\/+$/, "")}/icons/siri-llm.png`;
	return [
		`#!name=${MODULE_NAME}`,
		`#!desc=${DESCRIPTION}`,
		`#!author=${AUTHOR}`,
		"#!system=ios",
		"#!category=AI",
		`#!version=${version}`,
		`#!date=${date}`,
		`#!icon=${icon}`,
		"",
		"[Script]",
		`SiriLLM.request = type=http-request,pattern=${PATTERNS.request},script-path=${at("request")},requires-body=true,max-size=4194304,timeout=120,engine=webview`,
		`SiriLLM.web = type=http-request,pattern=${PATTERNS.web},script-path=${at("web")},requires-body=true,max-size=262144,timeout=70,engine=webview`,
		"",
		"[MITM]",
		`hostname = %APPEND% ${SIRI_HOST}, ${OAUTH_HOST}`,
		"",
	].join("\n");
}

export { HOMEPAGE };
