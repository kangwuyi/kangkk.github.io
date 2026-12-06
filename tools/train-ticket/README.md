# 火车票根

这是一个纯静态网页，票根保存在同目录的 `tickets.json` 中。页面会按出发日期从新到旧展示票根。

## 添加票根

在 `tickets.json` 数组中添加一个对象。日期使用 `YYYY-MM-DD` 格式，其他必填字段均为字符串：

```json
{
  "ticketNumber": "TT-2025-1120",
  "date": "2025-11-20",
  "trainNumber": "G123",
  "departureStation": "上海虹桥",
  "departureCity": "上海",
  "departureTime": "08:00",
  "arrivalStation": "北京南",
  "arrivalCity": "北京",
  "arrivalTime": "12:30",
  "duration": "4 小时 30 分",
  "passenger": "乘车人",
  "seat": "二等座 · 03车 08A"
}
```

使用英文逗号分隔数组中的对象；最后一个对象后不要加逗号。保存文件后刷新页面即可看到新增票根。

## 打开页面

请通过网站或本地 HTTP 服务器打开页面，浏览器直接打开 `index.html`（`file://`）时通常会阻止读取 JSON 文件。可在此目录运行：

```sh
python3 -m http.server 8000
```

然后访问 `http://localhost:8000`。
