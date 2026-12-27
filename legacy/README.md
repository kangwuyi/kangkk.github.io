# md 文件的自定义模板参数

1. 所有的模板文件都在脚本执行文件所在的当前目录下的 **templates** 文件夹内

```html
<!-- kk-template poem kk-template stop -->
<!-- kk-show true kk-show stop -->
<!-- kk-mtime 2008-08-16 kk-mtime stop -->
```

## 脚本使用说明

1. 图片裁剪脚本。

   ```bash
   node script/sharp-cut-edge.js ./assets/images/red-bow.png
   ```
