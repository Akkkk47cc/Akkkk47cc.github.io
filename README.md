# Knight7 的博客维护手册

使用 Hexo + Butterfly。日常写作只需编辑 Markdown；技术笔记、生活随笔、归档和标签列表会自动更新。

## 想改什么，去哪里改

| 想修改的内容 | 编辑位置 |
| --- | --- |
| 关于我、个人介绍、交流方式 | `source/about/index.md` |
| 已发布的技术笔记、生活随笔 | `source/_posts/` 中对应的 `.md` 文件 |
| 未完成的文章 | `source/_drafts/` |
| 导航、头像、首页和内页背景、侧栏、评论 | **`_config.butterfly.yml`** |
| 博客名称、作者、站点简介、分类和标签的网址 | `_config.yml` |
| 分类页、标签页的标题和简介 | `source/categories/index.md`、`source/tags/index.md` |
| 配色以外的自定义样式 | `source/css/custom.css` |
| 文章和页面模板 | `scaffolds/` |
| 图片 | `source/img/` |

**不要直接修改 `public/`**，它会在构建时重新生成。主题功能的个人设置集中在根目录的 `_config.butterfly.yml`，优先于主题自带配置；以后不用去 `themes/butterfly/` 里找设置。

## 本地查看

在博客文件夹打开终端。首次使用或依赖有变化时运行：

```sh
npm ci
```

预览正式文章：

```sh
npm run preview
```

打开 <http://127.0.0.1:4173/>。修改文章、关于页或样式并保存后，刷新浏览器即可看到变化。修改配置文件或 `scripts/` 后，先按 `Ctrl+C` 停止，再重新运行预览。

需要看草稿时，停止当前预览，改用 `npm run preview:drafts`，地址不变。两个预览不要同时启动；草稿预览仅用于本机，正式构建会清除旧输出且不包含草稿。草稿源码如果提交到公开仓库，仍然会被别人看见。

## 写技术笔记或生活随笔

新建技术笔记：

```sh
npm run new:tech -- "文章标题"
```

新建生活随笔：

```sh
npm run new:life -- "文章标题"
```

命令会在 `source/_drafts/` 创建草稿，并自动填写分类、日期和固定网址。打开生成的文件，填写摘要、标签和正文：

```yaml
---
title: 我的文章标题
date: 2026-10-17 12:00:00
permalink: posts/我的文章标题/
categories:
  - 技术笔记
tags:
  - 深度学习
description: 用一两句话写出文章讲什么，首页会显示这段摘要。
---
```

三条 `---` 后面的区域就是正文，可写标题、列表、代码、图片和 LaTeX 公式。`categories` 只选一个栏目：技术笔记或生活随笔；`tags` 可以有多个，也可以是 `[]`。生成的 `permalink` 是固定网址，标题以后可以改，网址尽量保留。

写好后，把草稿移入正式文章区（参数是草稿**文件名，不带 `.md`**）：

```sh
npm run publish -- "文章标题"
```

这个命令只把本地草稿转成正式文章，并不会上传网站。日期默认沿用创建时间，想按完成时间排序时，可在发布前调整 `date`；网址不会随之改变。已经发布的文章直接编辑原文件，无需再次运行 publish。

Hexo 的示例 `hello-world.md` 也放在草稿目录，仅供参考。

## 图片、头像和背景

- 文章图片放在 `source/img/文章短名称/`，正文写 `![图片说明](/img/文章短名称/图片.jpg)`。文件夹名尽量简短且不含空格。
- 头像路径由 `_config.butterfly.yml` 的 `avatar.img` 控制，目前是 `/img/avatar.jpg`。
- 浏览器图标由 `favicon` 控制，目前是 `/img/avatar-favicon.ico`；`source/favicon.ico` 是浏览器默认请求的备用图标。更换头像后，这两个图标文件也需要同步更新。ICO 应包含 16、32、48 等多种尺寸；也可使用方形 PNG 并修改 `favicon` 路径。
- `index_img` 是首页背景，`default_top_img` 是关于、分类等页面的默认背景，目前都指向 `/img/blog.jpg`。单篇文章或独立页面可在顶部信息里加 `top_img: /img/自定义背景.jpg`；文章卡片封面用 `cover`。
- 图标换了但浏览器仍显示旧图时，换一个图标文件名并更新 `favicon`，然后重新启动预览。

## 增加栏目或页面

新栏目先在 `_config.yml` 的 `category_map` 中添加中文名称与稳定英文路径，例如 `读书笔记: reading`；文章的 `categories` 填入该中文名称。然后在 `_config.butterfly.yml` 的 `menu` 中添加 `/categories/reading/`。栏目至少要有一篇正式文章才会生成页面；不要手工维护文章列表。

独立页面可运行 `npx hexo new page "页面英文路径"`，编辑生成的 `source/页面英文路径/index.md`，补齐标题、摘要和正文，需要时再加入导航。

## 发布前检查与上线

```sh
npm run check
```

检查会验证正式文章和独立页面的标题、摘要、文章分类、重复网址，以及生成 HTML/CSS 引用的站内页面和本地图片等资源。失败时会列出出错文件或页面；修正后再运行。检查不验证外部网站可用性、链接中的页内锚点或 JavaScript 动态加载资源。

检查通过后，在本地浏览首页、关于和改过的文章，特别看公式和图片。将确认后的源码提交并推送到 GitHub 的 `main` 分支，现有 Pages 工作流会重新检查、构建和发布；Pull Request 只检查，不发布。若自动检查失败，线上版本不会被此次失败构建替换。

`npm run build` 只生成正式网站，不执行完整内容检查。**不用 `hexo deploy`**：这个博客使用 GitHub Actions 发布。

## 长期维护

- **升级主题**：先保留 Git 中的当前可用版本，再替换 `themes/butterfly/`。根目录的个人配置、`source/css/custom.css` 和 `scripts/` 要保留。运行检查，并人工确认导航、头像、背景、评论和公式；大版本仍可能有配置兼容变化。
- **升级依赖**：一次只升级一组，保留并提交 `package-lock.json`。本地和 GitHub 都用 `npm ci` 安装锁定版本。不要为一次内容修改顺手升级全部依赖。
- **备份与恢复**：源码、图片、配置、模板和锁文件都纳入 Git；`node_modules/`、`public/`、`db.json` 无需提交。已发布版本出错时，用 Git 撤销对应提交并重新推送，让 Actions 重建。
- **自定义脚本**：`scripts/mathjax-protect.js` 保护数学公式；`scripts/check-content.js` 提供发布检查；`scripts/preview-watch.js` 让本地预览兼容文件监听受限的环境。主题升级时都要保留。
- **源码和网页分开**：新增内容放 `source/`，维护说明放本 README；不要把备份文件或私人资料放进 `source/`。
