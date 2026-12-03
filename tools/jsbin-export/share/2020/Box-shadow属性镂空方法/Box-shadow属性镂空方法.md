---
title: "Box-shadow属性镂空方法"
template: html
script: javascript
style: css
updated: 2026-12-03T14:29:26.868Z
---

## 模板
```html
<div class="box">
  <div class="text" onclick="alert('点击事件')">box-shadow属性镂空方法</div>
  <div class="box-shadow"></div>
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
}
.box-shadow {
  position: absolute;
  left: var(--x);
  top: var(--y);
  width: var(--w);
  height: var(--h);
  border-radius: var(--r);
  box-shadow: 0 0 0 1000px rgba(0, 0, 0, 0.5);
}
```

## 脚本
```javascript
document.querySelectorAll('.text').forEach(item => {
  item.textContent = 'box-shadow属性镂空方法'.repeat(50)
})
```
