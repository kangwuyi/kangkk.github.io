---
name: blog
description: 执行构建静态页面脚本或者运行调试模板服务时触发。
---

## 目标

在执行构建静态页面脚本或者运行调试模板服务时，正确处理模板相关的逻辑关系。

## md 文件的自定义模板参数

### 语法格式

所有的自定义模板参数均使用如下语法格式。

```
<!-- kk-<参数名称> <参数值> kk-<参数名称> stop -->
```

### 自定义模板参数描述

| 参数名称  |        默认值         |                                             描述 |
| :-------- | :-------------------: | -----------------------------------------------: |
| template  |        journal        |             指定处理此 md 文件时所使用的模板文件 |
| show      |         true          |           确定是否生成或加载此 md 文件的静态网页 |
| mtime     |        年月日         |                             指定此 md 文件的日期 |
| datetime  |                       |                     指定此 md 文件想要展示的日期 |
| interhtml | `<!-- inter html -->` | 指定插入此 md 文件转换的 html 文件的html标签内容 |

### 自定义模板参数示例

1. template

   ```html
   <!-- kk-template poem kk-template stop -->
   ```

   1. 提取 **kk-template** 与 **kk-template stop** 可以确定参数名称为 **template**。
   2. 提取 **kk-template** 与 **kk-template stop** 中间的内容去除首尾空格后，可以确定参数值为 **poem**。
   3. 当没有设置 **template** 参数时，使用 **journal** 模板处理 md 内容为 html。

2. show

   ```html
   <!-- kk-show true kk-show stop -->
   ```

   1. 提取 **kk-show** 与 **kk-show stop** 可以确定参数名称为 **show**。
   2. 提取 **kk-show** 与 **kk-show stop** 中间的内容去除首尾空格后，可以确定参数值为 **true**。
   3. 当参数值为 **true** 时，生成和加载此 md 文件。
   4. 当没有检索到 **show** 参数时，默认 **show** 值为 **true**。

3. mtime

   ```html
   <!-- kk-mtime 2008-08-16 kk-mtime stop -->
   ```

   1. 提取 **kk-mtime** 与 **kk-mtime stop** 可以确定参数名称为 **mtime**。
   2. 提取 **kk-mtime** 与 **kk-mtime stop** 中间的内容去除首尾空格后，可以确定参数值为 **2008-08-16**。
   3. 当没有检索到 **mtime** 参数时，不做任何日期相关的函数处理逻辑，默认 **mtime** 值为 **年月日**。

4. datetime

   ```html
   <!-- kk-datetime 2008-08-16 kk-datetime stop -->
   ```

   1. 提取 **kk-datetime** 与 **kk-datetime stop** 可以确定参数名称为 **datetime**。
   2. 提取 **kk-datetime** 与 **kk-datetime stop** 中间的内容去除首尾空格后，可以确定参数值为 **2008-08-16**。
   3. 当检测到**kk-datetime**参数的值为 **2008-08-16** 时，通过 **dayjs** 组件对此日期进行检查并判断日期格式合法性。
   4. 如果参数 **datetime** 的值的日期格式合法，对其转换为日期的英语格式并分别提取英语格式的年月日。代码示例如下：

      ```js
      import dayjs from 'dayjs';
      import advancedFormat from 'dayjs/plugin/advancedFormat.js';
      const currentDatetime = dayjs('2008-08-16');
      // 提取年份
      const currentYear = currentDatetime.format('YYYY');
      // 提取月份
      const currentMonth = currentDatetime.format('MM');
      const currentFullMonth = currentDatetime.format('MMMM');
      const currentShortMonth = currentDatetime.format('MMM');
      // 提取日（需 advancedFormat 插件）
      const currentOrdinalDay = currentDatetime.format('Do');
      const currentPaddedDay = currentDatetime.format('DD');
      const currentPlainDay  = currentDatetime.format('D');
      // 提取星期
      const currentFullWeekday = currentDatetime.format('dddd');
      const currentShortWeekday = currentDatetime.format('ddd');
      // 提取英语完整日期
      const currentUsFormat = currentDatetime.format('dddd, MMMM Do, YYYY');
      ```

   5. 如果参数 **datetime** 的值的日期格式不合法，则设置参数默认值为空，而输出到 ejs 模板文件的参数其默认值如下：

      ```js
      const currentYear = '年';
      const currentMonth = '月';
      const currentFullMonth = '月';
      const currentShortMonth = '月';
      const currentOrdinalDay = '日';
      const currentPaddedDay = '日';
      const currentPlainDay  = '日';
      const currentFullWeekday = '';
      const currentShortWeekday = '';
      const currentUsFormat = '年月日';
      ```

   6. 参数 **datetime** 的值转化的 **currentYear**、**currentShortMonth**、**currentOrdinalDay** 属性值输出到转换的 html 文件中。

5. interhtml

   ```html
   <!-- kk-interhtml
    <div>这是一个 html 标签</div>
   <style>
      body { margin: 0; background-color: #f8fafc; }
      .card { padding: 16px; border: 1px solid #cbd5e1; }
   </style>
   <script>
   document.write("Hello World!")
   </script>
    kk-interhtml stop -->
   ```

   1. 提取 **kk-interhtml** 与 **kk-interhtml stop** 可以确定参数名称为 **interhtml**。
   2. 提取 **kk-interhtml** 与 **kk-interhtml stop** 中间的内容 **interhtml**的值。
   3. 当没有设置 **interhtml** 参数时，**interhtml**的值为空。
   4. 当 **interhtml** 参数存在值时使用 **html-validate**工具检查 **interhtml** 值的合法性，示例如下：

      ```js
      import { HtmlValidate } from "html-validate";
      const htmlvalidate = new HtmlValidate();
      const report = await htmlvalidate.validateString("<p><div>非法嵌套</div></p>");
      ```

   5. 如果 **interhtml** 参数的值不合法，设置 currentInterHtml 为空

      ```js
      const currentInterHtml = '<!-- inter html -->'
      ```

   6. 如果 **interhtml** 参数的值合法，设置 currentInterHtml 为

      ```js
      const currentInterHtml = <interhtml参数的值>
      ```

   7. 将 **currentInterHtml** 插入生成或渲染的 html 文件的 body 标签里，在 body 标签内最顶部。

## 执行步骤

1. 所有的模板文件都在脚本执行文件所在的当前目录下的 **templates** 文件夹内。
2. 生成静态网页或运行调试服务时，分类聚合页使用 **archive** 模板文件。
3. 生成静态网页或运行调试服务时，日记详情页通过 **template** 模板参数值拼接 **.ejs** 文件后缀查找此模板文件，找到后通过此模板进行日记详情页渲染。
4. 没有设置**template** 模板参数或者 **template** 模板参数值为空或者查找不到此模板，则默认使用 **journal** 模板文件。
