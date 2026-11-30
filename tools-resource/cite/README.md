# 引文 · 引用格式生成器

基于 React 和 Vite 的轻量引用格式工具。

支持 APA 第 7 版、MLA 第 9 版、Chicago 第 17 版、Harvard、Vancouver、IEEE、Turabian 第 9 版、AMA、CSE、ACS、OSCOLA、MHRA、APSA、Bluebook、AGLC 及 GB/T 7714—2015 格式。

来源类型包括书籍、期刊文章、图书章节、网页、报纸、杂志、学位论文、会议论文、技术报告、标准、专利、数据集、软件、百科或手册、音视频、手稿或档案、博客、社交媒体、新闻通稿、访谈、讲座、地图、艺术作品、图片、电子邮件、判例、法规和政府文件。

依据 GB/T 3469—2013 与 GB/T 7714—2015 补充了专著析出文献、连续出版物、连续出版物析出文献、古籍、汇编、参考工具、检索工具、电子公告、条例及其他文献，并支持 OL、CD、MT、DK 电子载体标识。

## 本地运行

```sh
npm install
npm run dev
```

## 构建与部署

```sh
npm run build
```

构建结果输出到仓库根目录的 `tools/cite/`，可通过 `/tools/cite/` 访问。引用列表仅保存在当前浏览器的本地存储中。
