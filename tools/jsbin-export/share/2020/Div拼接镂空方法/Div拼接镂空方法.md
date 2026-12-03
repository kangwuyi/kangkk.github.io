---
title: "Div拼接镂空方法"
template: html
script: javascript
style: css
updated: 2026-12-03T14:20:13.346Z
---

## 模板
```html
<div class="box">
  <div class="text" onclick="alert('点击事件')"></div>
  <div class="left-top"></div>
  <div class="right-top"></div>
  <div class="left-bottom"></div>
  <div class="right-bottom"></div>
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
.box {
  position: relative;
  width: 100%;
  height: 300px;
  overflow: hidden;
}
.left-top, .right-top, .left-bottom, .right-bottom {
  position: absolute;
}
.left-top {
  top: 0;
  left: 0;
  background: rgba(30,144,255, 0.5);
  width: calc(var(--x) + var(--w));
  height: var(--y);
}
.right-top {
  top: 0;
  left: calc(var(--x) + var(--w));
  right: 0;
  height: calc(var(--y) + var(--h));
  background: rgba(173,255,47, 0.5);
}
.left-bottom {
  top: calc(var(--y) + var(--h));
  left: var(--x);
  bottom: 0;
  right: 0;
  background: rgba(205,92,92, 0.5);
}
.right-bottom {
  top:var(--y);
  left: 0;
  bottom: 0;
  width: var(--x);
  background: rgba(255,20,147, 0.5);
}
```

## 脚本
```javascript
document.querySelectorAll('.text').forEach(item => {
  item.textContent = 'DIV拼接镂空方法示例'.repeat(50)
})
```
