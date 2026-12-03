---
title: "CSS-背景-点线纸"
template: html
script: javascript
style: css
updated: 2026-12-03T13:06:47.533Z
---

## 模板
```html
<body></body>
```

## 样式
```css
body {
  --bg-color-notebook: #2a2825;
  --grid-notebook-line-color-1: #2a2825;
  --grid-notebook-line-color-2: #2a2825;
  --dotted-notebook-dot-color: #c7c7c71f;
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
