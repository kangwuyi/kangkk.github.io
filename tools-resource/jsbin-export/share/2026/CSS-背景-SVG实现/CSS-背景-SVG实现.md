---
title: "CSS-背景-SVG实现"
template: html
script: javascript
style: css
updated: 2026-12-03T13:05:28.110Z
---

## 模板
```html
<svg style="width: 100%;height: 100%;">
  <defs>
    <pattern id="pattern-circles" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse" patternContentUnits="userSpaceOnUse">
      <circle id="pattern-circle" cx="4" cy="4" r="0.85" fill="rgb(99, 152, 191)" /></pattern>
  </defs>
  <rect x="0" y="0" width="100%" height="100%" fill="url(#pattern-circles)" />
</svg>
```

## 样式
```css

```

## 脚本
```javascript

```
