# 行迹 · 我的世界足迹

基于 React 和 Vite 的轻量旅行足迹工具。可在世界地图上标记地点，记录日期与旅途回忆。数据仅保存在当前浏览器的本地存储中。

地图国家边界来自随应用打包的 `world-atlas` 110m 数据（Natural Earth），采用柔和的邻国区分配色与轻微漫画网点效果，无需运行时请求地图服务。地图以中国为中心，去除了方块与栅格背景；地点标记与地图点击坐标使用同一旋转投影。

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
