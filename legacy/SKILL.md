---
name: blog
description: 执行构建静态页面脚本或者运行调试模板服务时触发。
---

## 目标

在执行静态页面构建或运行调试模板服务时，正确处理模板相关逻辑。

## Markdown Front Matter 自定义参数

所有自定义模板参数都从 Markdown 文件开头的 YAML Front Matter 中读取。Front Matter 必须位于文件最前面，并使用 `---` 包围；结束分隔符之后的内容才是 Markdown 正文。

```yaml
---
template: poem-v4
show: true
datetime: 2009-07-02
mtime: "2009年07月02日.初夏"
datetxt: "二〇〇九年七月二日"
author: "作者名"
description: "文章简介"
subtitle: "副标题"
introduction: "文章导语"
interhtml: |
  <div>这是一个 HTML 标签</div>
---

正文从这里开始。
```

| 参数 | 默认值 | 描述 |
| --- | --- | --- |
| `template` | `journal` | 指定详情页模板，值对应 `templates/<值>.ejs`。 |
| `show` | `true` | 是否生成或加载此 Markdown 页面；使用 YAML 布尔值。 |
| `mtime` | `年月日` | 页面中展示的日期文本；需要保留特定格式时请使用引号。 |
| `datetime` | 空 | 用于日期模板变量的日期，格式为 `YYYY-MM-DD`。 |
| `date` | 无 | 兼容现有文章的日期字段；仅当未设置 `datetime` 时作为日期来源。 |
| `datetxt` | 空字符串 | 传递给详情页模板的日期文本字符串。 |
| `author` | 空字符串 | 传递给详情页模板的作者字符串。 |
| `description` | 空字符串 | 传递给详情页模板的描述字符串。 |
| `subtitle` | 空字符串 | 传递给详情页模板的副标题字符串。 |
| `introduction` | 空字符串 | 传递给详情页模板的文章导语字符串。 |
| `interhtml` | `<!-- inter html -->` | 要插入到 HTML `<body>` 开始处的 HTML 片段，使用 YAML 多行字符串。 |

### 参数规则

1. 未设置 `template`、值为空或对应模板文件不存在时，使用 `journal.ejs`。
2. 未设置 `show` 时默认显示；`show: false` 时不生成或加载页面。
3. `datetime` 优先于 `date`。日期必须符合 `YYYY-MM-DD`；有效时会生成 `currentYear`、`currentMonth`、`currentFullMonth`、`currentShortMonth`、`currentOrdinalDay`、`currentPaddedDay`、`currentPlainDay`、`currentFullWeekday`、`currentShortWeekday` 和 `currentUsFormat` 模板变量。
4. `datetime`/`date` 缺失或格式无效时，日期模板变量使用占位默认值：年月为“年/月”，日期为“日”，星期为空，`currentUsFormat` 为“年月日”。
5. `datetxt`、`author`、`description`、`subtitle` 和 `introduction` 作为字符串模板变量传入详情页模板；缺失或不是字符串时为空字符串。
6. `interhtml` 缺失或为空时使用 `<!-- inter html -->`。存在内容时通过 `html-validate` 校验；无效内容也回退到该默认值。
7. Front Matter 不会作为正文输出；只将结束分隔符之后的 Markdown 内容渲染为页面正文。

## 执行步骤

1. 模板文件位于脚本目录下的 `templates` 文件夹。
2. 静态构建和调试服务的分类聚合页使用 `archive.ejs`。
3. 详情页根据 `template` 参数加载相应 EJS 模板；未指定或不可用时使用 `journal.ejs`。
4. 详情页正文使用 Front Matter 结束分隔符之后的 Markdown 内容。
