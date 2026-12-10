# Four Seasons Programme · 四季音乐剧团电子场刊

校四季音乐剧团期末展演数字场刊平台。首期展演为 **《声浪失重乐园》（Weightless Soundwave Paradise）· 2026 期末展演流行乐篇**，并按多期展演归档架构设计，便于后续无缝并入「四季」校音乐剧团官网。

## 核心特性

- **克莱因蓝 × 黑白胶片视觉美学**：提炼自宣发推文的 `#0023B2` 克莱因蓝、高反差黑白摄影与阶梯斜体排版。
- **移步换景多层视差引擎**：基于 `requestAnimationFrame` 与 GPU `translate3d` 的四层景深滑动（动态声波远景、漂浮章节序号、画框窗格逆向视差、四幕情绪氛围平滑过渡）。
- **剧场暗场护眼 / 画报纪念双模式**：默认以低眩光深黑暗场呈现，适合黑暗礼堂内安静观演，也可一键切换纸白高反差画报纪念模式。
- **沉浸歌词抽屉**：完整收录全部曲目歌词、节目导语、演唱者与原唱词曲信息，支持小/标准/大三档字号与一键上下首切换。
- **「声浪失重」专属电子票根生成器**：纯前端高清 Canvas 渲染三种票面风格（克莱因蓝 / 暗夜剧场 / 纸白画报），支持微信内长按保存与一键下载 PNG。
- **下期心愿歌单**：当前以本地预览模式运行（`src/services/wishlistStore.ts`），已通过 `WishlistRepository` 抽象接口预留云端数据库接入位（如 Cloudflare Workers + D1 / Supabase）。

## 本地开发

```bash
npm install
npm run dev
```

构建生产静态包：

```bash
npm run build
```

## 替换剧团实拍排练照与官方海报

本期展演的配图统一存放在 `public/media/shows/2026-winter-pop/`，直接替换同名文件即可生效，无需改动任何组件代码（详见目录内 `README.md`）。

## 面向「四季」音乐剧团官网的扩展结构

- `src/data/shows/registry.ts`：多期展演注册表，后续新增展演只需新建 `src/data/shows/<show-slug>/` 并注册。
- `src/types/programme.ts`：统一演艺数据结构，可直接复用于官网的历届展演归档模块。
