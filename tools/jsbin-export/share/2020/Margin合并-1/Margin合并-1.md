---
title: "Margin合并-1"
template: html
script: javascript
style: css
updated: 2026-12-03T14:32:28.507Z
---

## 模板
```html
<div class="test-red"></div>
<div class="test-green">
    <div class="test-green-child"></div>
</div>

```

## 样式
```css
.test-red{
    margin-bottom: 40px;
    width: 100%;
    height: 40px;
    background: red;
    padding: 40px;
}
.test-green{
    position: fixed;
    width: 100%;
    background: green;
}
.test-green-child{
    margin-top: 40px;
    width: 100%;
    height: 40px;
    background: black;
    padding: 40px;
}
```

## 脚本
```javascript
console.log('red-getBoundingClientRect.height',document.getElementsByClassName('test-red')[0].getBoundingClientRect().height)
console.log('green-getBoundingClientRect.height',document.getElementsByClassName('test-green')[0].getBoundingClientRect().height)

```
