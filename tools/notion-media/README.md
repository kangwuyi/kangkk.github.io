# MediaWiki 返回顶部小工具

右下角提供“返回顶部”和“转到底部”按钮：向下滚动超过 240px 后显示返回顶部按钮，尚未到页面底部时显示转到底部按钮。点击后平滑滚动；系统启用减少动态效果时使用即时滚动。

## 安装

1. 将 `BackToTop.js` 和 `BackToTop.css` 分别复制到 wiki 上的 `MediaWiki:Gadget-BackToTop.js` 和 `MediaWiki:Gadget-BackToTop.css`。
2. 在 `MediaWiki:Gadgets-definition` 中添加：

   ```text
   * BackToTop[ResourceLoader]|BackToTop.js|BackToTop.css
   ```

3. 用户前往“参数设置 → 小工具”启用 **BackToTop**。

若希望所有用户默认启用，可将定义改为：

```text
* BackToTop[ResourceLoader|default]|BackToTop.js|BackToTop.css
```
