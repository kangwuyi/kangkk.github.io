# jsbin · 在线代码实验室

轻量代码实验台，参考 JSBin 的多面板编辑与运行预览体验。运行时无需启动后端：可直接打开 `index.html`，也可通过任意静态 Web 服务器部署此目录。编译器和运行时均从本地 `vendor/` 按需加载，不依赖 CDN 或网络连接。代码高亮由本地打包的 highlight.js 11.11.1 提供；其 BSD 3-Clause 许可证见 [`vendor/LICENSE`](./vendor/LICENSE)。

## 功能

- 在 HTML、CSS 和 JavaScript 面板中编写代码，并在隔离的预览窗口中运行。HTML 模板可选 HTML、Vue template、Vue SFC、Svelte 或 React JSX；CSS 可选 CSS、Less 或 SCSS。切换模式后会即时编译并更新预览，错误会显示在预览区。
- 编辑器与导出展示页按当前模板/预处理器对源码进行语法高亮。
- 自动将当前草稿保存在浏览器本地；编辑内容不会上传到服务器。
- 通过“保存 MD”导出 Markdown 文件，或打开已有 Markdown 文件继续编辑。支持的格式如下：

  ````markdown
  ---
  title: "我的实验"
  template: html
  style: css
  updated: 2026-01-01T00:00:00.000Z
  ---

  ## HTML
  ```html
  <h1>Hello</h1>
  ```

  ## CSS
  ```css
  h1 { color: seagreen; }
  ```

  ## JavaScript
  ```js
  console.log("hello");
  ```
  ````

- “分享”会把代码嵌入链接的 URL 片段并复制到剪贴板；链接接收者可在相同页面打开实验。
- “导出预览”会生成一个独立的 HTML 页面，可离线打开或部署分享。
- “导出展示页”会生成一个独立的双栏 HTML 页面：左侧通过横向标签切换只读的 HTML、CSS、JavaScript 源码，右侧运行预览。源码会按 HTML 文本转义后展示，执行区与源码展示区相互隔离。
- Markdown frontmatter 中的 `template` 和 `style` 字段保存当前模板与 CSS 预处理器；旧 Markdown 和旧分享链接缺少这些字段时按 HTML/CSS 处理。

## 本地编译器资源

已提交的 `vendor/` 资源支持离线编译 Vue、Vue SFC、Svelte、React JSX、Less 和 SCSS；仅在选择对应模式时加载。Vue SFC 会编译 template/script 和 CSS/SCSS/Less 样式块；Svelte 和 Vue SFC 暂不支持从任意外部模块导入，相关编译错误会直接显示。

若修改 `package.json` 中的依赖版本，可运行 `npm install` 后执行 `npm run build:vendors` 重新生成 `vendor/` 中的本地资源与许可证清单。第三方依赖的版本及许可证信息见 [`vendor/THIRD-PARTY-NOTICES.md`](./vendor/THIRD-PARTY-NOTICES.md)。

浏览器出于安全限制无法静默写入任意目录。支持文件系统访问 API 的浏览器可选择保存位置；其他浏览器会下载 `.md` 文件。分享链接内含完整代码，较大的实验可能产生较长链接。
