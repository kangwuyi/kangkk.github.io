---
title: "CSS-背景-网格"
template: html
script: javascript
style: css
updated: 2026-12-03T08:51:28.742Z
---

## 模板
```html
<body></body>
```

## 样式
```css
body {
  --grid-line-color-1: #c7c7c740;
  --grid-line-color-2: #afafaf40;
background-size: 20px 20px;
  background-position: center center;
  background-image: linear-gradient(to right, var(--grid-line-color-1) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line-color-2) 1px, transparent 1px);
  /* Add a gradient mask around the perimeter */
  mask-image: linear-gradient(to bottom, transparent, #fff 50px calc(100% - 50px), transparent), linear-gradient(to right, transparent, #fff 50px calc(100% - 50px), transparent);
```

## 脚本
```javascript

```
