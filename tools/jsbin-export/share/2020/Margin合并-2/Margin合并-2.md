---
title: "Margin合并-2"
template: html
script: javascript
style: css
updated: 2026-12-03T14:33:00.180Z
---

## 模板
```html
<div style="display: inline-block;background: yellow;">
  <div class="test"></div>
</div>
```

## 样式
```css
.test{
    position: absolute;
    top:0;
    left:0;
    width: 40px;
    height: 40px;
    margin: 40px;
    padding: 40px;
    border: 40px solid red;
    background: green;
}
```

## 脚本
```javascript
console.log('getBoundingClientRect.height',document.getElementsByClassName('test')[0].getBoundingClientRect().height)
```
