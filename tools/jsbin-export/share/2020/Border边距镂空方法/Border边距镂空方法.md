---
title: "Border边距镂空方法"
template: html
script: javascript
style: css
updated: 2026-12-03T14:22:45.226Z
---

## 模板
```html
<div class="box">
  <div class="text" onclick="alert('点击事件')">border边距镂空方法</div>
  <div class="border"></div>
</div>
```

## 样式
```css
:root {
  --x: 100px;
  --y: 100px;
  --w: 100px;
  --h: 100px;
}
.border {
  position: fixed;
  top: 0;
  left: 0;
  width: var(--w);
  height: var(--h);
  border-style: solid;
  border-color: rgba(0, 0, 0, 0.5);
  border-top-width: var(--y);
  border-right-width: calc(100vw - var(--x) - var(--w));
  border-bottom-width: calc(100vh - var(--y) - var(--h));
  border-left-width: var(--x);
}
```

## 脚本
```javascript
document.querySelectorAll('.text').forEach(item => {
  item.textContent = 'border边距镂空方法'.repeat(50)
})
```
