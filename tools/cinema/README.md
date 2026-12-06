# 银幕手记 · Cinema Notes

一个纯静态的电影院票根展示网站。页面只从 [`data/movies.json`](./data/movies.json) 读取数据，按观影日期倒序展示记录；需要更新记录时，直接编辑 JSON 文件。

## 使用

部署到任意静态网站托管服务（例如 GitHub Pages）即可。无需 Node.js、后端服务或天气 API；天气数据直接从 JSON 读取。由于浏览器的文件访问限制，请通过静态网站服务器访问页面，不要直接以 `file://` 打开 `index.html`。

## 记录字段

`data/movies.json` 是 JSON 数组，每条记录包括电影名称、英文片名、订单号码 `orderNumber`、对应二维码路径 `orderQrCode`、IMDb 编号 `imdbId`、豆瓣链接 `doubanUrl`、海报路径 `cover`、影院 `venue`、分店名称 `branch`、观影日期、观影时间 `watchTime`（24 小时制 `HH:mm`）、上映日期、片长 `duration`（分钟）、影厅和座位。`orderQrCode` 指向 `./order/<orderNumber>.svg`；`watchTime` 未填写时页面显示“时间待补充”。点击票根右上角的 IMDb 编号会在新标签页打开对应的豆瓣页面。海报路径相对于网站目录；当前记录暂时使用 `./cover/poster-placeholder.svg` 占位。天气数据也存储在 `weather` 对象中，包括 `city`、`condition`、`highC`、`lowC` 和 `windLevel`（风级数字或描述文字；`null` 表示待补充），页面不再运行时请求天气 API：

```json
"weather": {
  "city": "杭州",
  "condition": "毛毛雨",
  "highC": 22.6,
  "lowC": 17.2
}
```

当前记录中的杭州、上海、成都、广州和北京均为随机占位城市，不代表影院真实所在地；请按实际情况修改。保留现有 JSON 结构即可添加、修改或移除记录。

> 票根仅供个人电子收藏，不是有效电影票。
