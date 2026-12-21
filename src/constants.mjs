/**
 * 精简自用版（halcalvin/siri-llm）的常量。
 * 只接管 Siri 的通用问答，以及设置面板自己的两个地址。
 */

/** Siri 对话接口所在的主机 */
export const SIRI_HOST = "prod-yabuli.qianwen.com";
/** 设置面板借用的主机（iOS 设置里「千问 > 反馈与申诉」打开的地址） */
export const OAUTH_HOST = "oauth2-open.qianwen.com";

/** iOS 设置里「千问 > 反馈与申诉」打开的页面。打开它会直接跳到设置面板 */
export const ENTRY_PATH = "/gateway/oauth/banned";
/** 设置面板的地址前缀 */
export const PANEL_PATH = "/siri-llm/";

/** 只允许一个服务商：DeepSeek 的官方 Chat Completions 接口 */
export const DEEPSEEK_API = "https://api.deepseek.com/chat/completions";
/** DeepSeek 请求的 User-Agent */
export const USER_AGENT = "SiriLLM-DeepSeek/1.0";

const escapeHost = host => host.replaceAll(".", String.raw`\.`);
const escapePath = path => path.replaceAll("/", String.raw`\/`);

/** http-request 脚本的 pattern（Shadowrocket 兼容，逗号分隔参数，所以里面不能出现逗号） */
export const PATTERNS = {
	/** 第一次提问发往 /v1/sessions/responses，追问发往 /v1/sessions/<会话号>/responses */
	request: String.raw`^https:\/\/${escapeHost(SIRI_HOST)}\/v1\/sessions\/(?:[\w-]+\/)?responses(?:\?.*)?$`,
	/** 「反馈与申诉」入口 + 设置面板页面 + 设置面板接口 */
	web: String.raw`^https:\/\/${escapeHost(OAUTH_HOST)}(?:${escapePath(ENTRY_PATH)}(?:\?.*)?|${escapePath(PANEL_PATH)}.*)$`,
};
