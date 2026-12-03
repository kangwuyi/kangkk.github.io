---
title: "SVG镂空方法"
template: html
script: javascript
style: css
updated: 2026-12-03T14:36:34.661Z
---

## 模板
```html
 <div class="box">
   <div class="text"></div>
   <svg width=100% height=100% class="svg">
     <defs>
       <mask id="mask">
         <rect x=0 y=0 width=100% height=100% fill=#fff />
         <rect x=100 y=100 rx=50 ry=50 width=100 height=100 />
       </mask>
     </defs>
     <rect x="0" y="0" width="100%" height="100%" style="stroke: none; fill:rgba(0,0,0,.5); mask: url(#mask)"></rect>
   </svg>
</div>
```

## 样式
```css
.box {
  position: relative;
  width: 100%;
  height: 300px;
  overflow: hidden;
}
.svg {
  position: absolute;
  top: 0;
  left: 0;
}
```

## 脚本
```javascript
document.querySelectorAll('.text').forEach(item => {
  item.textContent = 'svg镂空方法'.repeat(176)
})
```
