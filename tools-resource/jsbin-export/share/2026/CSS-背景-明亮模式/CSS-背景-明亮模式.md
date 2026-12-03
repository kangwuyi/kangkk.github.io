---
title: "CSS-背景-明亮模式"
template: html
script: javascript
style: css
updated: 2026-12-03T13:07:39.450Z
---

## 模板
```html
<body></body>
```

## 样式
```css
body {
  --bg-color-notebook: #faf9deaf;
  --grid-notebook-line-color-1: #b5f3a600;
  --grid-notebook-line-color-2: #b5f3a600;
  --dotted-notebook-dot-color: #c9cfc880;
  background: var(--bg-color-notebook);
  background-image:
    radial-gradient(var(--dotted-notebook-dot-color) 1px, transparent 0),
    linear-gradient(90deg, var(--grid-notebook-line-color-2) 1px,transparent 0),
    linear-gradient(var(--grid-notebook-line-color-1) 1px, transparent 0),
    linear-gradient(90deg,var(--grid-notebook-line-color-1) 1px, transparent 0);
  background-size: 15px 15px, 75px 75px, 15px 15px, 15px 15px;
}
```

## 脚本
```javascript

```
