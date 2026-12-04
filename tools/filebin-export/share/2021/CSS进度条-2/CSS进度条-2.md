# Filebin Workspace

<!-- filebin-workspace:v1 -->

<!-- filebin:name:Q1NT6L-b5bqm5p2hLTI -->

## index\.html
<!-- filebin:file:aW5kZXguaHRtbA -->
```html
<div className={styles.bar}>
    <div className={cls(styles.left, styles.wrapper)}>
        <div className={cls(styles.circle, styles.leftcircle)}></div>
    </div>
    <div className={cls(styles.right, styles.wrapper)}>
        <div className={cls(styles.circle, styles.rightcircle)}></div>
    </div>
</div>
```

## index\.css
<!-- filebin:file:aW5kZXguY3Nz -->
```css
.progress_container{
    position: fixed;
    width: 100%;
    z-index: 10000;
}
.bar{
    position: relative;
	width: 199px;
	height : 200px;
    .wrapper{
        width: 100px;
        height: 200px;
        position: absolute;
        top:0;
        overflow: hidden;
    }
    .right{
        right:0;
    }
    .left{
        left:0;
    }
    .circle{
        width: 160px;
        height: 160px;
        border:20px solid transparent;
        border-radius: 50%;
        position: absolute;
        top:0;
        transform : rotate(-135deg);
        box-sizing: content-box;
    }
    .rightcircle{
        border-top:20px solid green;
        border-right:20px solid green;
        right:0;
        animation: circle_right 5s linear infinite;
    }
    .leftcircle{
        border-bottom:20px solid green;
        border-left:20px solid green;
        left:0;
        animation: circle_left 5s linear infinite;
    }
}

@keyframes circle_right{
	0%{
		transform: rotate(-135deg);
	}
	50%,100%{
		transform: rotate(45deg);
	}
}
@keyframes circle_left{
	0%,50%{
		transform: rotate(-135deg);
	}
	100%{
		transform: rotate(45deg);
	}
}
```