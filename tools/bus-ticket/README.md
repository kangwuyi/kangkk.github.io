# 长途客车票根

这是一个纯静态网页，票根保存在同目录的 `tickets.json` 中。添加一条 JSON 数据并刷新页面，即可增加票根；列表按乘车日期从近到远排列。

## 添加票根

在 `tickets.json` 数组中添加一个对象，各字段填写为字符串：

```json
{
  "ticketNumber": "BUS-2026-0101",
  "date": "2026-01-01",
  "busNumber": "班次或线路名称",
  "operator": "客运公司名称",
  "departureCity": "出发城市",
  "departureStation": "出发车站",
  "departureTime": "08:30",
  "arrivalCity": "到达城市",
  "arrivalStation": "到达车站",
  "arrivalTime": "12:00",
  "duration": "约 3 小时 30 分",
  "passenger": "乘车人",
  "seat": "座位信息"
}
```

`ticketNumber` 和 `operator` 可以省略；其他字段均为必填。日期使用 `YYYY-MM-DD` 格式。新增对象时，请在相邻对象之间保留逗号，最后一个对象后不加逗号。

## 打开页面

通过支持静态文件的网页服务器访问 `index.html`，以便浏览器读取 `tickets.json`。例如在此目录执行 `python3 -m http.server 8000`，然后打开 `http://localhost:8000`。直接用浏览器打开 HTML 文件可能会因浏览器的本地文件安全策略而无法读取 JSON。
