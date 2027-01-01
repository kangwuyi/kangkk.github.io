# Markdown 自定义模板参数

在 Markdown 文件开头使用 YAML Front Matter 配置模板参数：

```yaml
---
template: poem-v4
show: true
title: "文章标题"
datetime: 2008-08-16
mtime: "2008年08月16日"
datetxt: "二〇〇八年八月十六日"
author: "作者名"
description: "文章简介"
subtitle: "副标题"
abstract: "文章摘要"
---
```

参数说明、默认值和 `interhtml` 示例见 [SKILL.md](./SKILL.md)。

## 脚本使用说明

1. 图片裁剪脚本。

   ```bash
   node script/sharp-cut-edge.js ./assets/images/red-bow.png
   ```
