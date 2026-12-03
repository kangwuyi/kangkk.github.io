---
title: "Outline属性镂空方法"
template: html
script: javascript
style: css
updated: 2026-12-03T14:35:49.867Z
---

## 模板
```html
<div class="box">
  <div class="text" onclick="alert('点击事件')">outline属性镂空方法</div>
  <div class="outline"></div>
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
.outline {
  position: absolute;
  left: var(--x);
  top: var(--y);
  width: var(--w);
  height: var(--h);
  outline: 1000px solid rgba(0, 0, 0, 0.5);
}
```

## 脚本
```javascript
document.querySelectorAll('.text').forEach(item => {
  item.textContent = 'outline属性镂空方法'.repeat(50)
})
```
