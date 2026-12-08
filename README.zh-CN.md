[English](README.md) | 简体中文

# richardzuikov.com

Richard Zuikov（嵌入式系统与硬件工程师）的个人作品集站点。基于 React 构建的单页应用（SPA），内置 Three.js WebGL2 交互舞台，支持德语 / 英语（`de` / `en`）双语切换以及明暗主题。

## 页面与路由

| 路由 | 说明 |
|---|---|
| `/` | 交互式 3D 舞台（`Stage`），包含菜单石碑、精选项目 Arcana 卡片与 WebGL2 篝火联系区（不支持 WebGL2 或开启减弱动态效果时自动降级为静态视图） |
| `/quick` | 快速阅读模式：单页长滚动完整履历（`about`、`direction`、`work`、`stack`、`career`、`contact`） |
| `/about` | 全屏“关于我”视图 |
| `/work` | 全屏精选项目视图 |
| `/stack` | 全屏技术栈视图 |
| `/career` | 全屏履历与资质认证视图 |
| `/lab` | 完整项目归档页 |
| `/impressum` | 法律声明与隐私条款（同时挂载于 `/datenschutz` 与 `/legal`） |

路由重定向与兜底：
- `/contact` 重定向至 `/#bonfire`。
- `/works`、`/portfolio` 与 `/dev` 重定向至 `/lab`。
- 其余未匹配路径渲染 `NotFound`（404）页面。

## 技术栈

核心依赖见 [`package.json`](package.json)：

- **前端框架与路由**：React 18、React Router 6
- **构建工具**：Vite 5（`@vitejs/plugin-react`）
- **3D 渲染**：Three.js（`three`，用于程序化 WebGL2 舞台与篝火场景）
- **样式与字体**：Tailwind CSS 3 + Sass（`src/css/style.scss`、`src/css/tokens.css`），以及本地托管的 `@fontsource/anton`、`@fontsource/cinzel`
- **动效与图标**：`framer-motion`（菜单动效，按需懒加载）、`lucide-react`
- **工具函数**：`clsx` + `tailwind-merge`（`src/lib/utils.js` 中的 `cn()`）

## 快速开始

### 依赖环境

- Node.js 20+ 与 `npm`
- 如需本地重新生成人像抠图（`npm run portraits`），另需安装 `rembg` 与 ImageMagick（`magick`），详见 [`src/assets/portraits/raw/README.md`](src/assets/portraits/raw/README.md)

### 本地开发

```sh
npm i
npm run dev      # 默认监听 http://localhost:5173
```

> 提示：国内网络环境如遇 `npm` 安装缓慢，可临时使用镜像源：`npm i --registry=https://registry.npmmirror.com`；项目根目录的 `.npmrc` 已配置 `legacy-peer-deps=true`，无需额外传参。

### 常用命令

- `npm run build`：生产构建，产物输出至 `dist/`
- `npm run preview`：本地预览生产构建产物
- `npm test`：运行单元测试与脚本冒烟测试（基于 Node.js 内置 `node --test`）
- `npm run portraits`：调用 [`scripts/portraits.sh`](scripts/portraits.sh)，将 [`src/assets/portraits/raw/`](src/assets/portraits/raw/README.md) 下的原始照片批处理为 `1400px` 与 `700px` 高度的透明背景 WebP 资源

## 部署说明

站点直接通过本仓库部署至 Vercel：
- [`vercel.json`](vercel.json) 配置了 SPA 路由回写、安全响应头（`X-Frame-Options`、`X-Content-Type-Options`、CSP Report-Only 等）以及 `/assets/*` 的长效不可变缓存策略。
- Vercel 构建命令为 `npm run build`，静态发布目录为 `dist/`。
- `.npmrc` 中的 `legacy-peer-deps=true` 用于确保依赖安装阶段兼容对等依赖声明。

## 目录结构

```text
public/               静态资源（简历 PDF、favicon、OG 图、robots.txt、sitemap.xml、篝火 PBR 贴图）
scripts/
  portraits.sh        本地人像抠图与 WebP 导出脚本
src/
  main.jsx            应用入口
  App.jsx             路由表、懒加载页面与转场外壳
  pages/              各路由页面（Stage、Quick、About、Work、Stack、Career、Lab、Impressum、NotFound）
  components/         Layout、Header、MenuOverlay、Footer 及 atlus/、home/、stage/ 模块
  three/              Three.js 通用工具与程序化篝火场景模块
  data/               精选项目、人像资源清单与技术栈层级数据
  hooks/              语言、主题、减弱动效、滚动监听、元素渐显、联系邮箱与转场 Hooks
  lib/                德/英双语词条、路由与区块配置、噪点纹理及 cn() 工具
  css/                全局 SCSS 与设计 Token
  assets/             站点图片与人像 WebP 资源
tests/                单元测试与脚本冒烟测试（Node.js 内置测试运行器）
```
