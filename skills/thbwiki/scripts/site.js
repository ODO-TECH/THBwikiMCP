// THBWiki 适配器：search / get（三级紧凑输出）/ comments（FlowThread 评论区）。
import { SITE, api, stripHtml, clamp, resolveAlias, HOUR, DAY } from './core.js';

/* ---------------- search ---------------- */

async function doSearch(q, limit, offset) {
  const j = await api({ action: 'query', list: 'search', srsearch: q, srlimit: limit, sroffset: offset, srprop: 'snippet' }, { ttl: HOUR });
  const hits = (j.query?.search || []).map(x => ({ title: x.title, pageid: x.pageid, snippet: clamp(stripHtml(x.snippet), 150), url: SITE.pageUrl(x.title) }));
  return { hits, more: offset + hits.length < (j.query?.searchinfo?.totalhits ?? hits.length), total: j.query?.searchinfo?.totalhits };
}

export async function search(q, limit = 6, offset = 0) {
  let r = await doSearch(q, limit, offset);
  if (!r.hits.length && offset === 0) {
    const alias = resolveAlias(q);
    if (alias) r = { ...(await doSearch(alias, limit, offset)), aliasUsed: alias };
  }
  return { query: q, ...r };
}

/* ---------------- get：导语＋目录 / 指定章节 ---------------- */

function splitSections(text) {
  const marks = [];
  let off = 0;
  for (const line of text.split('\n')) {
    const m = /^(={2,6})\s*(.+?)\s*\1\s*$/.exec(line);
    if (m) marks.push({ name: m[2], level: m[1].length, start: off });
    off += line.length + 1;
  }
  const lead = marks.length ? text.slice(0, marks[0].start) : text;
  const sections = marks.map((m, i) => ({
    name: m.name,
    chars: (marks[i + 1]?.start ?? text.length) - m.start,
    body: text.slice(m.start, marks[i + 1]?.start ?? text.length),
  }));
  return { lead, sections };
}

export async function get(title, { section, maxChars = 3000 } = {}) {
  const j = await api({ action: 'query', titles: title, prop: 'extracts|info', explaintext: 1, redirects: 1 }, { ttl: DAY });
  const p = Object.values(j.query?.pages || {})[0];
  if (!p || 'missing' in p) throw new Error('页面不存在: ' + title);
  const text = p.extract || '';
  const url = SITE.pageUrl(p.title);
  const { lead, sections } = splitSections(text);
  if (section === undefined || section === null || section === '') {
    return {
      title: p.title, url, totalChars: text.length,
      lead: clamp(lead.trim(), 1200),
      sections: sections.map(s => ({ name: s.name, chars: s.chars })),
      hint: '用 section 参数（章节名或序号）取指定章节全文，避免整篇灌入上下文。',
    };
  }
  let sec = null;
  if (/^\d+$/.test(String(section))) sec = sections[Number(section) - 1];
  else sec = sections.find(s => s.name === section) || sections.find(s => s.name.includes(String(section)));
  if (!sec) throw new Error('章节不存在: ' + section + '；可选: ' + sections.map(s => s.name).join(' / '));
  return { title: p.title, url, section: sec.name, text: clamp(sec.body.trim(), maxChars), truncated: sec.body.length > maxChars };
}

/* ---------------- comments：FlowThread 评论区 ---------------- */

async function pageidOf(title) {
  const j = await api({ action: 'query', titles: title, prop: 'info', redirects: 1 }, { ttl: DAY });
  const p = Object.values(j.query?.pages || {})[0];
  if (!p || 'missing' in p) throw new Error('页面不存在: ' + title);
  return { pageid: p.pageid, title: p.title };
}

export async function comments(title, limit = 10) {
  const { pageid, title: real } = await pageidOf(title);
  const j = await api({ action: 'flowthread', type: 'list', pageid, limit }, { ttl: 10 * 60e3 });
  const posts = j.flowthread?.posts || [];
  const cs = posts.map(p => ({ user: p.username, text: p.text, time: p.timestamp, like: p.like }));
  for (const c of cs) if (c.time) c.time = new Date(c.time * 1000).toISOString();
  return { title: real, url: SITE.pageUrl(real), count: j.flowthread?.count ?? posts.length, comments: cs };
}