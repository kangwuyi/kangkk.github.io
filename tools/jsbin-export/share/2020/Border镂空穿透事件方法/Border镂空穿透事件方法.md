---
title: "Border镂空穿透事件方法"
template: html
script: javascript
style: css
updated: 2026-12-03T14:25:24.234Z
---

## 模板
```html
<div id="handler" class="box">
  <div class="content">
    <div class="card green" onclick="alert('点击事件 green')"></div>
    <div class="card yellow" onclick="alert('点击事件 yellow')"></div>
  </div>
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
  --r: 50%;
}
.box {
  width: 100vw;
  height: 100vw;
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

.border {
  position: fixed;
  top: 0; left: 0;
  width: var(--w);
  height: var(--h);
  border-style: solid;
  border-color: rgba(0, 0, 0, 0.5);
  border-top-width: var(--y);
  border-right-width: calc(100vw - var(--x) - var(--w));
  border-bottom-width: calc(100vh - var(--y));
  border-left-width: var(--x);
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
const rect = handler.querySelector('.border')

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
