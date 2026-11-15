// MCP stdio 服务器（THBWiki 单站）：th_search / th_get / th_comments。
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { VERSION } from './core.js';
import { search, get, comments } from './site.js';

export function buildServer() {
  const server = new McpServer(
    { name: 'thbwiki-mcp', version: VERSION },
    {
      instructions: [
        'THBWiki（thwiki.cc）垂直检索工具：中文东方 Project 专门 wiki，官方设定 / 同人专辑 / 社团 / 游戏 / 捏他最全。纯文本、匿名免费、自带串行限速与磁盘缓存。',
        '用法：先 th_search 拿标题列表 → th_get 只取导语＋章节目录 → 需要细节时再用 section 参数取指定章节。不要把整篇条目灌进上下文。',
        '东方 Project 知识（角色/作品/设定/同人音乐专辑/社团/捏他）用本工具；泛 ACG、番剧、网络梗请改用配套的 moegirl-wiki-mcp。',
        '搜索 0 命中时工具会自动尝试梗别名表（如 红白→博丽灵梦）；仍无结果请换正式名称或日文原名重试。',
        '网友评论用 th_comments（FlowThread 评论区，含用户名 / 正文 / 时间 / 点赞）。',
        '引用内容时注明出处站点与条目标题，保留返回结果里的 url，低频引用。',
        '不要并发连发请求；工具内部已串行限速，缓存命中时零网络开销。',
      ].join('\n'),
    },
  );

  const ok = data => ({ content: [{ type: 'text', text: JSON.stringify(data) }] });
  const fail = e => ({ content: [{ type: 'text', text: JSON.stringify({ error: String(e?.message || e) }) }], isError: true });

  server.registerTool('th_search', {
    description: '全文搜索 THBWiki 条目，返回紧凑结果列表（标题/摘要≤150字/链接）。0 命中时自动尝试梗别名（如 红白→博丽灵梦）。这是三级检索的第一级。',
    inputSchema: {
      query: z.string().describe('搜索关键词，中文/日文均可，如：博丽灵梦 / 同人专辑 / 十万巫女'),
      limit: z.number().int().min(1).max(20).optional().describe('返回条数，默认 6'),
      offset: z.number().int().min(0).optional().describe('翻页偏移，默认 0'),
    },
  }, async ({ query, limit, offset }) => {
    try { return ok(await search(query, limit ?? 6, offset ?? 0)); } catch (e) { return fail(e); }
  });

  server.registerTool('th_get', {
    description: '取 THBWiki 条目内容（三级检索第二/三级）。不传 section：返回导语（≤1200字）＋章节目录（各章字数），用于决定读哪章。传 section（章节名或 1 起序号）：返回该章全文（默认上限 3000 字，超出标记 truncated）。',
    inputSchema: {
      title: z.string().describe('条目标题（th_search 返回的 title）'),
      section: z.string().optional().describe('章节名或序号（"1"、"2"…）。省略则只返回导语＋目录'),
      maxChars: z.number().int().min(200).max(20000).optional().describe('章节字数上限，默认 3000'),
    },
  }, async ({ title, section, maxChars }) => {
    try { return ok(await get(title, { section, maxChars: maxChars ?? 3000 })); } catch (e) { return fail(e); }
  });

  server.registerTool('th_comments', {
    description: '取 THBWiki 条目的网友评论（FlowThread 评论区，含用户名/正文/时间/点赞）。返回紧凑列表，适合了解社区观点与捏他的用法。',
    inputSchema: {
      title: z.string().describe('条目标题'),
      limit: z.number().int().min(1).max(50).optional().describe('评论条数，默认 10'),
    },
  }, async ({ title, limit }) => {
    try { return ok(await comments(title, limit ?? 10)); } catch (e) { return fail(e); }
  });

  return server;
}

export async function runStdio() {
  const server = buildServer();
  await server.connect(new StdioServerTransport());
}