'use strict';

// 本地与 CI 共用：只检查正式内容及生成的本地资源，不请求外部网站。
const { URL } = require('node:url');

hexo.extend.console.register('check', '检查文章信息、重复网址和站内链接', {}, async function () {
  if (this.config.render_drafts || this.env.args.draft || this.env.args.drafts) {
    throw new Error('发布检查不能包含草稿，请保持 render_drafts: false。');
  }
  await this.load();
  const errors = new Set();
  const usedPaths = new Map();
  const posts = this.locals.get('posts').toArray();
  const pages = this.locals.get('pages').toArray().filter(page => /\.html?$/.test(page.path));
  const categoryMap = this.config.category_map || {};

  for (const item of [...posts, ...pages]) {
    const label = item.source || item.title;
    if (!String(item.title || '').trim()) errors.add(`${label}：缺少标题。`);
    if (!String(item.description || '').trim()) errors.add(`${label}：请填写 description 摘要。`);
    if (usedPaths.has(item.path)) {
      errors.add(`${label} 与 ${usedPaths.get(item.path)} 使用了同一个网址：${item.path}`);
    }
    usedPaths.set(item.path, label);
  }
  for (const post of posts) {
    const categories = post.categories.toArray().map(category => category.name);
    if (categories.length !== 1 || !Object.hasOwn(categoryMap, categories[0])) {
      errors.add(`${post.source}：请选择一个已有分类（${Object.keys(categoryMap).join('、')}）；新分类需先加入 _config.yml 的 category_map。`);
    }
    if (!post.date || !post.date.isValid()) errors.add(`${post.source}：日期无效。`);
  }

  const routes = new Set(this.route.list());
  const site = new URL(this.config.url);
  const root = this.config.root || '/';
  const decodeEntities = value => value.replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
  const checkLink = (value, from) => {
    if (!value || value.startsWith('#')) return;
    let url;
    try {
      url = new URL(decodeEntities(value), new URL(root + from, site));
    } catch {
      errors.add(`${from}：网址格式无效：${value}`);
      return;
    }
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== site.origin) return;
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch {
      errors.add(`${from}：网址编码无效：${value}`);
      return;
    }
    if (!pathname.startsWith(root)) {
      errors.add(`${from}：链接不在本站目录内：${value}`);
      return;
    }
    const target = pathname.slice(root.length);
    const candidates = [target, !target || target.endsWith('/') ? target + 'index.html' : target + '/index.html'];
    if (!candidates.some(candidate => routes.has(candidate))) {
      errors.add(`${from}：找不到站内页面或资源 ${value}`);
    }
  };
  const checkCss = (text, from) => {
    for (const match of text.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/g)) checkLink(match[2], from);
  };
  let htmlCount = 0;
  for (const route of routes) {
    if (!/\.(html|css)$/.test(route)) continue;
    const chunks = [];
    for await (const chunk of this.route.get(route)) chunks.push(Buffer.from(chunk));
    const content = Buffer.concat(chunks).toString('utf8');
    if (route.endsWith('.css')) {
      checkCss(content, route);
      continue;
    }
    htmlCount++;
    // 只检查实际标签，避免把文章代码块中的示例网址当成真实链接。
    const markup = content.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, tag => tag.slice(0, tag.indexOf('>') + 1));
    for (const tag of markup.matchAll(/<[a-z][^>]*>/gi)) {
      for (const attr of tag[0].matchAll(/\s(?:href|src|data-src|poster)=(['"])(.*?)\1/gi)) checkLink(attr[2], route);
      for (const style of tag[0].matchAll(/\sstyle=(['"])(.*?)\1/gi)) checkCss(style[2], route);
    }
    for (const style of markup.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) checkCss(style[1], route);
  }
  if (errors.size) {
    throw new Error(`发布检查未通过：\n- ${[...errors].join('\n- ')}`);
  }
  this.log.info(`检查通过：${posts.length} 篇文章、${pages.length} 个独立页面、${htmlCount} 个生成页面；站内链接和本地图片均存在。`);
});
