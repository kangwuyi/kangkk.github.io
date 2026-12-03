# 媒体资源

页面从 `media-manifest.json` 读取资源列表。静态托管环境无法在浏览器中直接遍历服务器目录；新增、删除或移动 `share/` 下的资源后，在本目录运行：

```sh
node generate-media-manifest.js
```

然后将更新后的清单与资源一起发布。生成脚本会递归扫描 `share/`，不需要手动维护资源条目。
