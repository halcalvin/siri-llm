import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import { bundleOptions } from "./bundle-options.mjs";
import { renderShadowrocket } from "./src/module.mjs";

/**
 * 构建精简自用版：打包 request / web 两个脚本，并生成 Shadowrocket 模块文件。
 * 脚本地址默认指向 halcalvin/siri-llm 的 main 分支；要换仓库或本地路径，设 SCRIPT_BASE。
 */
const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const repoBase = process.env.REPO_BASE ?? "https://raw.githubusercontent.com/halcalvin/siri-llm/main";

mkdirSync("dist", { recursive: true });
await build({ ...bundleOptions, logLevel: "warning" });

const pad = n => String(n).padStart(2, "0");
const now = new Date();
const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

writeFileSync("Siri.DeepSeek.sgmodule", renderShadowrocket({ version, date, repoBase }));
console.log("已生成 dist/SiriLLM.request.js、dist/SiriLLM.web.js、Siri.DeepSeek.sgmodule");
