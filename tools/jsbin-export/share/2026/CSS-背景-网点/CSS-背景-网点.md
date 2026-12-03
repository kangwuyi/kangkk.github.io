---
title: "CSS-背景-网点"
template: html
script: javascript
style: css
updated: 2026-12-03T12:45:00.455Z
---

## 模板
```html
<html><body></body></html>
```

## 样式
```css
html {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #000;
}

body {
  --dot-bg: #000;
  --dot-color: #fff;
  --dot-size: 1px;
  --dot-space: 22px;
  width: 100%;
  height: 100%;
  background:
    linear-gradient(90deg,var(--dot-bg) calc(var(--dot-space) - var(--dot-size)),transparent 1%) 50%/var(--dot-space) var(--dot-space),
    linear-gradient(var(--dot-bg) calc(var(--dot-space) - var(--dot-size)),transparent 1%) 50%/var(--dot-space) var(--dot-space),var(--dot-color)
}
```

## 脚本
```javascript

```
