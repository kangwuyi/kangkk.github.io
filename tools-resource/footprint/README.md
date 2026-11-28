# 行迹 · 我的世界足迹

基于 React 和 Vite 的旅行足迹地图，只读展示地点、日期与旅途回忆。

足迹标记从 [`src/data/locations.json`](./src/data/locations.json) 加载。编辑该文件即可更新地图数据，每条记录包含 `id`、`city`、`country`、`date`、`note`、`lat` 和 `lng` 字段。

地图国家边界来自随应用打包的 `world-atlas` 110m 数据（Natural Earth），采用柔和的邻国区分配色与轻微漫画网点效果，无需运行时请求地图服务。地图以中国为中心，去除了方块与栅格背景。

## 本地运行

```sh
npm install
npm run dev
```

## 构建与部署

```sh
npm run build
```

构建结果输出到仓库根目录的 `tools/footprint/`，可通过 `/tools/footprint/` 访问。
