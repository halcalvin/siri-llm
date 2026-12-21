# Siri 换脑 · DeepSeek 自用版

一个只给小火箭（Shadowrocket）用的精简版模块：把 Siri 的「问千问」通用问答交给 **DeepSeek** 回答。
基于 [SirilLM/siri-llm](https://github.com/SirilLM/siri-llm) v1.7.0（MIT）精简改造，原作者的版权见 [LICENSE](LICENSE)。

> 这是 halcalvin 的私人 fork，不是上游官方版本。上游有完整功能（多家服务商、画图、视觉智能、写作工具、联网搜索），这里只保留 Siri 对话一条路。

## 和上游比

| | 上游 | 本自用版 |
| --- | --- | --- |
| Siri 通用问答（「问千问」） | 支持 | **支持**（含追问） |
| 服务商 | Grok / Claude / GPT / Gemini / DeepSeek / 中转 / 自定义 | **只有 DeepSeek 官方 API** |
| 画图、改图 | 支持 | **没有** |
| 视觉智能（相机识图） | 支持 | **没有**（原样交给千问） |
| 写作工具「撰写」 | 支持 | **没有**（原样交给千问） |
| 设置页账号名 / 余额 | 支持 | **没有** |
| 联网搜索 | 支持 | **没有** |
| 脚本数量 | 5 个 | **2 个**（request、web） |
| MITM 主机 | 3 个 | **2 个**（qianwen 的两个域名） |

精简掉的东西带来两个变化：代码从约 6800 行删到约 3500 行；发送给 Siri 的回答不会再做「画图工具调用」这类处理。

## 安装

**先开启 HTTPS 解密并信任证书**（Shadowrocket：底部「配置」→ 当前配置文件右边的 ⓘ →「HTTPS 解密」→ 打开，生成证书并安装；再到系统设置 → 通用 → 关于本机 → 证书信任设置里打开）。装完模块后 MITM 主机名会自动加上这两个：

```
prod-yabuli.qianwen.com
oauth2-open.qianwen.com
```

然后在 Shadowrocket 里 **配置 → 模块 → 右上角 ＋ → 添加模块**，粘贴：

```
https://raw.githubusercontent.com/halcalvin/siri-llm/main/Siri.DeepSeek.sgmodule
```

下载后打开「Siri 换脑 · DeepSeek 自用版」的开关。需要 Shadowrocket 2.2.78 及以上。

**填 DeepSeek 的 Key**：手机 设置 → 千问 → 反馈与申诉，会打开这个模块的设置面板（不再是千问的申诉页）。在「模型」处填：

- **API Key**：到 platform.deepseek.com → API keys 创建（`sk-...`）。必须是开放平台的 API Key，网页版会员不行；账户要有余额。
- **模型**：默认 `deepseek-flash`，可改成你账号能用的模型名。
- 最多等待、系统提示词按需改。
- 点「测试连接」→ 成功 → 点「保存」。

**验证**：唤醒 Siri 说「问千问，用一句话介绍你自己」（必须带「问千问」或「让千问」）。回答风格变了，就说明生效了。设置面板的「最近请求」也能看到刚才那条。

卸载：小火箭 配置 → 模块 里关掉开关，删掉模块；再删掉 HTTPS 解密证书（或关掉 HTTPS 解密）。

## 工作原理

模块拦截 `prod-yabuli.qianwen.com` 上 `/v1/sessions/responses` 及 `/v1/sessions/<会话号>/responses` 的请求，
读取用户的话（去掉开头「嘿 Siri，问千问」这类唤起说法），把文字发给 `https://api.deepseek.com/chat/completions`，
拿到回答后按千问的 SSE 事件格式一次性交回给 Siri。请求不会再转发给千问。全部在手机本地处理，不需要服务器。

- 只有 User-Agent 以 `Siri` 开头的请求会被接管；`WritingTools` / `VisualIntelligence` 等请求原样放行。
- 追问：模块把上一轮对话存在本机（最多 6 段、每段 24 条消息、2.4 万字，1 小时过期），下一句接着用。
- 系统提示词默认来自本项目的 `src/config.mjs`，每次请求自动在末尾附上手机上的当前时间（含农历）。
- DeepSeek 请求带了 `thinking: {type: "disabled"}`，不等待思考，回答会和 `deepseek-chat` 一样直接给出。
- 当前只支持文字：Siri 对话里的图片会被替换成「看不到图片」的占位说明。
- 不联网搜索：问天气、新闻这类问题，模型可能凭旧知识回答，可能不准。

## 设置面板

设置存在 Shadowrocket 的本地存储里，键名和上游区分开（`SiriDS_Settings`）。

- 入口：设置 → 千问 → 反馈与申诉；或者直接访问 `https://oauth2-open.qianwen.com/gateway/oauth/banned`（需要小火箭在运行、模块和 HTTPS 解密已开）。
- 页面：当前是否配置好、API Key 是否已填（只显示首尾）、模型、最多等待、系统提示词、测试连接结果、成功 / 失败次数、最近 6 条请求。
- 「测试连接」用的只是还没保存的草稿；要保存才生效。保存后不用重启 Siri。
- 密钥只进不出：页面和接口不会把已保存的 Key 发回来，只显示 `sk-a…wxyz` 这样的首尾。
- 面板入口链接带两小时有效的访问令牌；接口只接受同站 POST + 正确令牌。

## 目录

```
Siri.DeepSeek.sgmodule  Shadowrocket 模块（生成物）
dist/                   两个打包好的脚本（生成物）
src/                    源码
test/                   测试（node:test）
build.mjs / bundle-options.mjs
```

改代码后：`npm ci && npm test && npm run build`。
构建默认把脚本地址写成 `https://raw.githubusercontent.com/halcalvin/siri-llm/main/...`；要换仓库前缀可设 `REPO_BASE`。
`dist/` 和 `Siri.DeepSeek.sgmodule` 是生成物，也需要一起提交（手机直接从 GitHub 的 raw 地址下载）。

## 许可

MIT。原项目 © 2026 baby (Yu9191)，派生文件保留原 LICENSE。脚本里打包了 [@nsnanocat/util](https://github.com/NSNanoCat/util)（Apache-2.0），见 [NOTICE](NOTICE)。

本模块只是把 Siri 的通用问答改到你自己的模型上，与 Apple、千问、DeepSeek 均无关。请自行判断是否符合你所在地的法律、服务条款和隐私要求；对话会发给 DeepSeek。
