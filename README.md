# THBwikiMCP

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](https://github.com/the-shop/mitnc/blob/main/LICENSE)
[![declauded](https://raw.githubusercontent.com/delip/declauded/main/declauded.svg)](https://github.com/delip/declauded)


```
网上说说得了，现实里谁不想让自己费尽心思部属的agent能唱一首⑨的完美算术教室呢(ᗜˬᗜ)
```

THBWiki（thwiki.cc，中文东方 Project 专门 wiki）检索 MCP：搜索条目 / 取正文 / 取网友评论。纯文本、匿名免费，stdio 接入，Node ≥ 18。
工具：`th_search` · `th_get` · `th_comments`。泛 ACG / 梗 / 番剧检索用配套的 [MoegirlMCP](https://github.com/ODO-TECH/MoegirlMCP)。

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

THBWiki 读接口匿名开放、无明显硬限流，但请低频引用、勿并发（robots 建议爬虫间隔 60s）。工具已内置串行限速（间隔 1.2s）＋失败退避＋磁盘缓存。

## 许可

- 代码：MITNC-1.0 (MIT + NO CLAUDE) © ODO-TECH。
- THBWiki 内容：CC BY-NC-SA 3.0（版权归原作者所有），仅限非商业参考/摘要，须署名＋来源链接，不得全文转载。工具只做按需检索，不做全文镜像。