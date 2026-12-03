---
title: "Mix-blend-mode属性镂空方法"
template: html
script: javascript
style: css
updated: 2026-12-03T14:34:41.309Z
---

## 模板
```html
<div class="box">
  <div class="text" onclick="alert('点击事件')"></div>
  <div class="overlay">
    <div class="spoltlight">
    </div>
  </div>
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
.overlay {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 999;
  background-color: rgba(0, 0, 0, 0.5);
  mix-blend-mode: hard-light;
  pointer-events: auto;
}
.spoltlight {
  position: absolute;
  left: var(--x);
  top: var(--y);
  width: var(--w);
  height: var(--h);
  border-radius: var(--r);
  background-color: gray;
}
.spoltlight::after {
  content: "";
  position: absolute;
  top: 50px;
  right: -50px;
  border: 15px solid transparent;
  border-top-color: gray;
}
```

## 脚本
```javascript
document.querySelectorAll('.text').forEach(item => {
  item.textContent = 'mix-blend-mode属性镂空法'.repeat(50)
})
```
