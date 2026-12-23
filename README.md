# THBwikiMCP

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](https://github.com/the-shop/mitnc/blob/main/LICENSE)
[![declauded](https://raw.githubusercontent.com/delip/declauded/main/declauded.svg)](https://github.com/delip/declauded)


```
网上说说得了，现实里谁不想让自己费尽心思部属的agent能唱一首⑨的完美算术教室呢(ᗜˬᗜ)
```

THBWiki（thwiki.cc，中文东方 Project 专门 wiki）检索 MCP：搜索条目 / 取正文 / 取网友评论。纯文本、匿名免费，stdio 接入，Node ≥ 18。
工具：`th_search` · `th_get` · `th_comments`。泛 ACG / 梗 / 番剧检索用配套的 [MoegirlMCP](https://github.com/ODO-TECH/MoegirlMCP)。

## 为什么新增 Skill？（给上下文减负）

MCP 是常驻的：server 一旦接进客户端，工具定义就跟着每一个回合；而一次 `get` 若不加节制，整页设定足以把上下文推到悬崖边。所以我们把改好的独立 skill 放进了本仓库的 [`skills/thbwiki/`](skills/thbwiki/)：

- `SKILL.md` 只在真要查东方时按需加载，不查就不占上下文；
- `scripts/cli.js` 是零依赖的 Node 兜底——MCP 没连通时直接跑，不需要 `npm install`；
- 输出依旧克制：`search` 每条摘要 ≤150 字；`get` 不带章节只给导语（≤1200 字）＋章节目录，指定章节才给正文（默认 ≤3000 字）。

> 我们不想让彼此喜欢的角色成为压垮上下文的最后一根稻草。

### 装 Skill

- 从本仓库的 [Releases](https://github.com/ODO-TECH/THBwikiMCP/releases/latest) 下载 `thbwiki.zip`，解压到客户端的 skills 目录（如 `~/.claude/skills/`、`~/.codex/skills/`，以你用的客户端为准），得到 `<skills目录>/thbwiki/SKILL.md`。
- 或者直接把仓库里的 [`skills/thbwiki/`](skills/thbwiki/) 整个目录复制过去。
- 不需要 `npm install`，Node ≥ 18 即可直跑。MCP 照常可用；两者同装时，skill 内的约定是优先走已连通的 MCP，MCP 未连通才用本地脚本。如果只想省上下文，也可以只装 skill、不注册 MCP。

## 部署（MCP JSON）

在客户端（Qoder / Claude Desktop 等）的 MCP 配置里加入：

```json
{
  "mcpServers": {
    "thbwiki": {
      "command": "npx",
      "args": ["-y", "github:ODO-TECH/THBwikiMCP"]
    }
  }
}
```

- 发布到 npm 后，`args` 可简化为 `["-y", "thbwiki-mcp"]`。
- 本地源码：先 `npm install`，再改用 `"command": "node"`、`"args": ["/绝对路径/THBwikiMCP/bin/thbwiki-mcp.js"]`。
- Windows 若 `npx` 不在客户端 PATH：`command` 用 node 绝对路径（如 `C:\Program Files\nodejs\node.exe`）＋ bin 绝对路径。

## 限流

THBWiki 读接口匿名开放、无明显硬限流，但请低频引用、勿并发（robots 建议爬虫间隔 60s）。工具已内置串行限速（间隔 1.2s）＋失败退避＋磁盘缓存。仓库里的 Skill CLI 走另一套适合按需单发的节流：单站并发 ≤5、请求起点间隔 300ms（时间戳落盘，跨进程共享）＋ 3s 失败退避，同样带磁盘缓存。

## 许可

- 代码：MITNC-1.0 (MIT + NO CLAUDE) © ODO-TECH。
- THBWiki 内容：CC BY-NC-SA 3.0（版权归原作者所有），仅限非商业参考/摘要，须署名＋来源链接，不得全文转载。工具只做按需检索，不做全文镜像。
- 本仓库内的 Skill（`skills/thbwiki/`）同属 MITNC-1.0；用 skill 检索到的 THBWiki 内容仍适用上面 CC BY-NC-SA 3.0 的引用要求。