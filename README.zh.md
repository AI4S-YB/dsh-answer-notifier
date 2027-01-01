# 回答完成提醒（Answer notifier）

[English](README.md) | 中文

一个 DeepSeek Harness（DSH）插件：当某个 Session 的一轮运行结束、而你并没有正在查看该 Session 时，在 DSH Web 页面顶部显示提醒横幅并播放一段短提示音。横幅会显示结束的 Session 名称，并提供**查看**按钮直接打开它。

![回答完成提醒插件预览：页面顶部的提醒横幅](https://raw.githubusercontent.com/AI4S-YB/dsh-answer-notifier/main/docs/preview.png)

*示意图：后台 Session 结束时页面顶部显示的提醒横幅。*

![回答完成提醒插件预览：DeepSeek 视频来电](https://raw.githubusercontent.com/AI4S-YB/dsh-answer-notifier/main/docs/demo-call.png)

*示意图：长任务或里程碑式后台完成时的「DeepSeek 视频来电」整活提醒。*

**能力分类：** 会话与消息 → 通知与提醒

## 行为

- 监听内置的 Session 状态表。当 Session 从 running 变为 idle 时，播放三音提示音，并为该 Session 添加一条横幅。
- **整活视频来电**：后台运行超过 10 分钟、或每第 3 次后台完成时（且你当前没在看该 Session），不再弹普通横幅，而是全屏弹出 **DeepSeek 视频来电**。点**接听**打开会话，**拒绝**显示「已老实」，**稍后** 1 分钟后再打来；普通完成仍保持轻量横幅。
- **主题与来电显示**：提醒主题可选「DeepSeek 视频来电」或复古 **BP 机寻呼机**（仿 90 年代经典寻呼机外观、绿色 LCD 屏）；呼叫者支持列表，默认随机显示，也可按顺序轮换或固定第一个。每个呼叫者都可以上传自定义头像（本地裁剪为 128×128 保存），名字和头像会出现在呼叫界面和分享海报上。
- **按任务类型静音**：可全部静音、关闭常规任务提醒，或把自动化任务设为「不提醒 / 仅结束时提醒一次 / 每次完成都提醒」。定时任务与目标自动续跑算作自动化任务。
- **帮我装一下**：每条提醒都有「装一下」按钮，生成一张 1080×1440 的本地战报海报和朋友圈 / 小红书 / 群聊三套文案，可**复制文案**、**换一条**、**保存图片**，全程在浏览器本地完成。
- 正在可见、聚焦的主视图中查看的 Session 不会重复提醒；其他任何 Session 的完成都会提醒，即使页面处于可见且聚焦状态。
- 横幅会一直保留，直到点击**查看**、关闭按钮，或该 Session 成为当前可见的主视图。
- 触发条件看的是运行结束（running → idle），不区分成功与否；失败、取消或被用户停止的运行同样会提醒，文案只表示回答已结束，不宣称成功。
- 提示音由 Web Audio API 合成，没有音频文件，也没有网络请求。浏览器可能要求你先与页面交互一次才能出声；横幅不受影响。
- 点击**查看**会打开对应 Session 并移除横幅。
- 跳过子代理（subagent）Session，由父 Session 结束时统一提醒。
- 同一 Session 的新提醒会替换旧提醒；最多同时保留 3 条。
- 插件不添加工具、Session 事件或持久化存储，不会向模型发送任何内容。
- 关闭插件会移除提示音和横幅；Session 列表自带的未读圆点保持独立，不受影响。

## 隐私

- 无遥测、统计、远程请求或持久化存储；插件不会读取或上传消息正文。
- 只读取页面已在内存中维护的 Session 标题、运行/空闲状态、完成耗时和打开/聚焦状态；分享海报与文案只使用通用耗时数据，不包含消息内容。
- 不会向模型或任何第三方发送数据。

## 要求

- DSH Web profile，并带有内置的 Session 状态包（`@deepseek-ai/dsh-client-ui-session-status`，Web bundle 默认包含）。缺少该包的 profile 中插件不会激活。
- DeepSeek Harness `0.4.0-rc.1` 及以上（`0.4.x` 系列），即 `package.json` 中 `engines.dsh` 声明的 `^0.4.0-rc.1`。

### 兼容性

| DSH 版本 | 状态 |
| --- | --- |
| `0.4.0-rc.1` | 已在运行中的 Web profile 上测试 |
| `0.4.0-rc.2` | 已核对客户端 API；撰写时为最新发布版本 |
| `0.3.x` 及更早 | 不支持 |

仓库的 **CI** 工作流会在每次推送和每周检查最新发布的 `@deepseek-ai/dsh` 是否满足 `engines.dsh`。新版本超出范围时，需要按新版客户端 API 更新插件、测试并放宽版本范围。

## 安装

### 从 npm 安装（推荐）

```sh
dsh plugin --profile web add dsh-answer-notifier
```

### 从 GitHub 仓库源码安装

```sh
dsh plugin --profile web add github:AI4S-YB/dsh-answer-notifier
```

也可以在 DeepSeek Harness Web 界面打开 **Plugins** → **Add plugin**，输入 `github:AI4S-YB/dsh-answer-notifier`；本地目录安装则直接选择本目录。

没有构建步骤：Host 端是普通 ESM 模块，Client 端是由 DSH 模块加载器加载的浏览器模块。安装后如未自动启用，请在插件页启用 `dsh-answer-notifier` bundle。

在浏览器中打开 [`docs/demo-interactive.html`](docs/demo-interactive.html) 即可体验可点击的互动 demo。

## 配置

在 **插件** → **已安装插件** → **dsh-answer-notifier** → **设置** 页面里修改。插件不再向全局「设置」导航添加条目。配置页包含：

- **静音模式**
  - **全部静音**：暂停所有提醒，并立即关闭当前屏幕上的提醒；打开时下方两项置灰。
  - **常规任务提醒**：你手动发起的会话，默认开启。
  - **自动化任务提醒**：定时任务与目标自动续跑，可选「不提醒 / 仅在任务结束时提醒一次（默认）/ 每次完成都提醒」。选择「仅结束时」时，进行中的目标会保持安静，直到最后一轮结束才提醒一次。
- **提醒主题**：DeepSeek 视频来电（默认）或 BP 机 · 寻呼机（90 年代复古外壳 + 绿色 LCD）。
- **来电显示**：呼叫者名称和头像列表，默认随机显示，也可按顺序轮换或固定显示第一个。每个呼叫者可上传头像图片（本地裁剪为 128×128）。默认名单：`DeepSeek`（旧版鲸鱼标志）、`鲸鱼娘`（鲸鱼娘头像）、`老板`、`导师`、`10086`。可用**导出名单 / 导入名单**把自定义呼叫者名单存成本地 JSON 文件在浏览器间迁移，个人头像不需要放进代码仓库。
- **试一下当前效果**：立即用当前主题和呼叫者名称预览一次提醒。

修改立即生效，保存在当前浏览器的 `localStorage`（`dsh-answer-notifier:prefs`），并在同一浏览器的多个标签页之间同步。设置不会漫游到其他浏览器或 Host，也不会联网。

## 说明

- Host 上每个打开的浏览器标签页都会运行一份插件：多标签页时各自播放提示音和显示横幅，并各自判断 Session 是否正在查看。
- 提醒只在页面打开时生效；刷新或关闭页面会丢弃尚未关闭的横幅，历史记录不会重放提醒。
- 横幅通过宿主的 document portal 挂载到页面顶层，因此会显示在对话框和侧栏之上。
- npm 包名 `dsh-answer-notifier` 专用于本项目。维护者在更新 `version` 和 `CHANGELOG.md` 后执行 `npm publish` 发布新版本。

## 开发

```sh
node --check index.js
node --check client.js
node scripts/validate.mjs
npm pack --dry-run
```

`.github/workflows/ci.yml` 会运行上述检查，并校验 `engines.dsh` 是否覆盖最新发布的 DSH 版本。

## 许可证

[MIT](LICENSE) © 2026 YI Zheng

## 收录授权

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。
