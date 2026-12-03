---
title: "Canvas镂空方法"
template: html
script: javascript
style: css
updated: 2026-12-03T14:30:19.526Z
---

## 模板
```html
<div class="box">
  <div class="text" onclick="alert('点击事件')"></div>
  <canvas class="canvas"></canvas>
</div>
```

## 样式
```css
.box {
  position: relative;
  width: 100%;
  height: 300px;
  overflow: hidden;
  background: #fff;
}
.canvas {
  position: absolute;
  top: 0;
  left: 0;
}

```

## 脚本
```javascript
document.querySelectorAll('.text').forEach(item => {
  item.textContent = 'canvas镂空方法'.repeat(50)
})

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const sw = canvas.parentNode.offsetWidth
const sh = canvas.parentNode.offsetHeight

canvas.width = sw
canvas.height = sh
ctx.fillStyle = 'rgba(0, 0, 0, .5)'
ctx.fillRect(0, 0, sw, sh)

ctx.beginPath()
roundRect(ctx, 100, 100, 100, 100, 50)
ctx.clip()

ctx.clearRect(0, 0, sw, sh)
```
