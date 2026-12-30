# Commit Pulse — 多平台多年期 Git 贡献图聚合面板

一个纯前端、零框架依赖的多平台代码提交热力图展示面板。支持聚合展示 **GitHub**、**Gitea** 和 **GitLab** 多个代码托管平台的多年期（默认 2023–2026）贡献记录，并支持在 **矢量 SVG** 与 **原生 DOM** 两种渲染引擎之间无缝切换。

---

## 目录结构

将所有文件置于同一静态目录下即可：

```text
commit-pulse/
├── heatmap.html      # 页面主入口与配置项初始化
├── assets/styles/heatmap.css       # 暗黑 Bento 卡片样式表与色阶变量
├── heatmap/heatmap.js      # 核心调度逻辑（多平台数据加载、统计汇总与卡片构建）
├── heatmap/svg-chart.js    # 矢量 SVG 热力图渲染引擎
├── heatmap/dom-chart.js    # 原生 DOM 网格热力图渲染引擎（备选）
├── heatmap/sync_gitea.sh   # Gitea 历史贡献数据增量抓取脚本
├── heatmap/gitea.json      # 脚本导出的本地 Gitea 贡献数据（运行脚本后生成）
└── heatmap/README.md       # 项目使用说明文档
```

---

## 快速开始

### 1. 启动本地 Web 服务

由于浏览器安全策略会拦截 `file://` 协议下的本地 `fetch('./gitea.json')` 请求，请通过任意 HTTP 服务打开页面：

- **方式一（Python 临时预览）**：

  ```bash
  python3 -m http.server 8080
  ```

  随后在浏览器访问 `http://localhost:8080`。

- **方式二（生产部署）**：
  直接将整个目录托管至 Nginx、Caddy、GitHub Pages 或 Cloudflare Pages 等任意静态站点服务。

### 2. 配置 `index.html` 参数

打开 `index.html`，修改底部 `renderCommitPulse({ ... })` 中的配置参数即可定制展示内容（所有未填写的选项均会安全回退至 `heatmap.js` 中的默认值）：

| 参数名               | 类型       | 默认值                     | 说明                                                        |
| :------------------- | :--------- | :------------------------- | :---------------------------------------------------------- |
| `pageTitle`          | `string`   | `'Commit Pulse'`           | 页面主标题                                                  |
| `pageDesc`           | `string`   | `'跨平台 4 年期...'`       | 页面副标题描述                                              |
| `years`              | `number[]` | `[2026, 2025, 2024, 2023]` | 默认年份列表（按展示顺序排列；未单独配置平台年份时使用）    |
| `githubYears`         | `number[]` | `years`                     | GitHub 单独展示的年份列表                                   |
| `giteaYears`          | `number[]` | `years`                     | Gitea 单独展示的年份列表                                    |
| `gitlabYears`         | `number[]` | `years`                     | GitLab 单独展示的年份列表                                   |
| `showMonths`         | `boolean`  | `true`                     | 是否在热力图顶部显示月份坐标轴（`Jan`–`Dec`）               |
| `showWeekdays`       | `boolean`  | `true`                     | 是否在热力图左侧显示星期坐标轴（`Mon` / `Wed` / `Fri`）     |
| `showGithub`         | `boolean`  | `true`                     | 是否显示 GitHub 平台卡片                                    |
| `ghUser`             | `string`   | `''`                       | GitHub 用户名（填入后自动拉取公开提交；留空则显示空白网格） |
| `ghDomain`           | `string`   | `'github.com'`             | 卡片副标题显示的域名                                        |
| `ghTitle` / `ghDesc` | `string`   | `'GitHub Public'` / `...`  | GitHub 卡片主标题与底部简介                                 |
| `showGitea`          | `boolean`  | `true`                     | 是否显示 Gitea 平台卡片                                     |
| `giteaUser`          | `string`   | `''`                       | Gitea 用户名（仅用于卡片副标题展示）                        |
| `giteaDomain`        | `string`   | `'git.internal.dev'`       | Gitea 实例域名                                              |
| `giteaJson`          | `string`   | `'./gitea.json'`           | 本地 Gitea 贡献数据 JSON 路径                               |
| `showGitlab`         | `boolean`  | `true`                     | 是否显示 GitLab 平台卡片                                    |
| `gitlabJson`         | `string`   | `''`                       | 本地 GitLab JSON 路径（默认留空显示空白网格）               |

---

## 切换渲染引擎（SVG / DOM）

`svg-chart.js` 与 `dom-chart.js` 实现了完全一致的组件接口，只需在 `index.html` 中按需引入其中一个脚本即可切换（**注意：引擎脚本必须在 `heatmap.js` 之前引入**）：

- **启用矢量 SVG 引擎（默认）**：

  ```html
  <script src="./heatmap/svg-chart.js"></script>
  <!-- <script src="./heatmap/dom-chart.js"></script> -->
  <script src="./heatmap/heatmap.js"></script>
  ```

- **切换为原生 DOM 网格引擎**：

  ```html
  <!-- <script src="./heatmap/svg-chart.js"></script> -->
  <script src="./heatmap/dom-chart.js"></script>
  <script src="./heatmap/heatmap.js"></script>
  ```

---

## 同步 Gitea 历史数据 (`sync_gitea.sh`)

Gitea 原生热力图接口默认仅返回近 1 年记录，项目配套的 `sync_gitea.sh` 通过分页遍历用户动态接口（`activities/feeds`）提取 2023–2026 年的完整提交记录并生成 `gitea.json`。

### 1. 获取 Gitea Access Token（私有仓库必填）

1. 登录 Gitea，进入 **设置（Settings） → 应用（Applications）**。
2. 输入令牌名称，在权限列表中将 **user（用户）** 设为 **只读（Read）**。
3. 点击生成并复制生成的 40 位令牌。

### 2. 配置并运行同步脚本

编辑 `sync_gitea.sh` 顶部的三个变量：

- `GITEA_URL`：你的 Gitea 实例地址（如 `https://example.com`）
- `GITEA_USER`：你的 Gitea 用户名
- `GITEA_TOKEN`：上一步生成的 Access Token（公开用户可留空）

赋予执行权限并运行：

```bash
chmod +x sync_gitea.sh
./sync_gitea.sh
```

### 3. 设置定时自动更新（可选）

通过 `crontab -e` 添加定时任务，每天凌晨 2 点自动增量更新 `gitea.json`：

```bash
0 2 * * * /你的实际路径/sync_gitea.sh >/dev/null 2>&1
```

---

## JSON 数据格式规范

所有本地加载的 `.json` 文件（如 `gitea.json`、`gitlab.json`）均遵循统一的日期键值格式，无提交的日期无需写入：

```json
{
  "2024-05-12": { "count": 4, "level": 2 },
  "2025-11-03": { "count": 11, "level": 4 }
}
```

- `count`（必填）：当日提交次数。
- `level`（可选）：色阶等级（`0`–`4`）；若省略该字段，前端会自动根据 `count` 数量（`0` / `1-2` / `3-5` / `6-9` / `10+`）计算对应颜色深度。
