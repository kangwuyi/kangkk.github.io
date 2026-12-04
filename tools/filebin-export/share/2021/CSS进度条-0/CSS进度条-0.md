# Filebin Workspace

<!-- filebin-workspace:v1 -->

<!-- filebin:name:Q1NT6L-b5bqm5p2hLTA -->

## index\.html
<!-- filebin:file:aW5kZXguaHRtbA -->
```html
<div className={cls(styles.section_content, 'clearfix')}>
  <div className={cls(styles.section_content_icon_box, 'section_content_icon_box_style')}>
    <div className={styles.section_content_icon}
      onClick={()=>{setIsShowMenu(true)}}>
    </div>
  </div>
</div>
```

## index\.css
<!-- filebin:file:aW5kZXguY3Nz -->
```css
.section_content_icon_box{
 position: relative;
    float: right;
    width: 50px;
    height: 50px;
    text-align: center;
    line-height: 50px;
    background: conic-gradient(
   #4D4D57 45deg, transparent 45deg 135deg, transparent 180deg);
    border-radius: 50%;
    margin-top: 82px;
    z-index: -2;
    &::after{
      content: '';
      position: absolute;
      top: 2px;
      left: 2px;
      width: 46px;
      height: 46px;
      background: white;
      border-radius: 50%;
      z-index: -1;
    }
  }
  .section_content_icon{
    display: inline-block;
    width: 40px;
    height: 40px;
    background: url("../../../assets/home/菜单@3x.png") no-repeat;
    background-size: 100% 100%;
    margin-top: 5px;
  }
```

## index\.js
<!-- filebin:file:aW5kZXguanM -->
~~~javascript
useEffect(()=>{
  //监听火狐鼠标滚动事件
  document.addEventListener("DOMMouseScroll", handleScroll, false);

  //监听谷歌苹果浏览器滚动事件
  document.addEventListener("mousewheel", handleScroll, false);
  
  // useEffect中要移除刚刚监听的事件，否则如果有路由跳转到下个页面会继续监听
  return () => {
    document.removeEventListener("DOMMouseScroll", handleScroll, false);
    document.removeEventListener("mousewheel", handleScroll, false);
  }
});

useEffect(()=>{
  (document.getElementsByClassName('section_content_icon_box_style') as HTMLCollectionOf<HTMLElement>)[0].style.background = `conic-gradient(#4D4D57 ${45*(pageIndex-1)}deg, transparent ${45*(pageIndex-1)}deg ${180 - 45*(pageIndex-1)}deg, transparent 180deg)`;
}, [pageIndex]);

const handleScroll = (event: any)=>{
  //判断鼠标滚轮的上下滑动
  let deta = event.deltaY || 0;
  if(deta > 0){
    pageIndex<5 && setPageIndex(pageIndex+1);
  }else{
    pageIndex>1 && setPageIndex(pageIndex-1);
  }
}
~~~