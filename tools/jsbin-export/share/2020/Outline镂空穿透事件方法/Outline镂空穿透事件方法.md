---
title: "Outline镂空穿透事件方法"
template: html
script: javascript
style: css
updated: 2026-12-03T14:35:16.675Z
---

## 模板
```html
<div id="handler" class="box">
  <div class="content">
    <div class="card green" onclick="alert('点击事件 green')"></div>
    <div class="card yellow" onclick="alert('点击事件 yellow')"></div>
  </div>
  <div class="outline"></div>
  <div class="overlay"></div>
</div>
```

## 样式
```css
:root {
  --x: 100px;
  --y: 100px;
  --w: 100px;
  --h: 100px;
  --r: 50%;
}
.box {
  position: relative;
  width: 100%;
  height: 300px;
  overflow: hidden;
  background: #fff;
}
.card {
  width: 100px;
  height: 100px;
}
.card ~ .card {
  position: absolute;
  top: calc(var(--y) + 50px);
  left: calc(var(--x) + 50px);
}
.card:hover {
  background: #35b0ab;
}
.outline {
  position: absolute;
  left: var(--x);
  top: var(--y);
  width: var(--w);
  height: var(--h);
  border-radius: var(--r);
  outline: 1000px solid rgba(0, 0, 0, 0.5);
  pointer-events: none;
}
.overlay {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
}
.green {
  background: green;
}
.yellow {
  background: yellow;
}
```

## 脚本
```javascript
const handler = document.querySelector('#handler')
const rect = handler.querySelector('.overlay')

handler.addEventListener('mousemove', e => {
  const x = e.clientX
  const y = e.clientY

  if (x > 150 && x < 450 && y > 100 && y < 300) {
    rect.style.pointerEvents = 'none'
  } else {
    rect.style.pointerEvents = 'auto'
  }
}, false)

```
