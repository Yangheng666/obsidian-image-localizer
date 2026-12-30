# Image Localizer

## English overview

Image Localizer is an Obsidian desktop plugin that scans Markdown notes for remote image links, downloads those images into local attachments, and rewrites the links to local paths. It can also rename images based on the note they appear in, clean up unused images, and detect duplicate images. The plugin uses Node.js APIs and is desktop-only. See [docs/USAGE.md](docs/USAGE.md) for detailed usage.

> Download remote images in Markdown notes into local attachments and rewrite links to local paths.

Obsidian 桌面插件，作者 **Yangheng666（杨衡）**。

## 项目结构

- `manifest.json` — 插件元数据（`id: image-localizer`，`minAppVersion: 1.6.6`，`isDesktopOnly: true`）
- `src/` — TypeScript 源码（从原编译产物还原）：
  - `src/types.ts` — 设置项与数据类型
  - `src/settings.ts` — 设置页
  - `src/main.ts` — 插件主体（扫描、下载、重命名、清理、去重、链接转换、浮动面板）
- `esbuild.config.mjs` — 构建脚本，输出 CommonJS `main.js`（直接 `module.exports = PluginClass`，符合 Obsidian 加载约定）
- `main.js` — 构建产物（随仓库提交，供直接安装与 Release 使用）
- `styles.css` — 样式

`data.json` 是个人配置，按 `.gitignore` 不纳入版本控制。

## 本地开发

```bash
npm install
npm run typecheck   # TypeScript 类型检查
npm run build       # 生成 main.js
npm run dev         # 监听 src/ 变化并自动重新构建
```

修改 `src/` 后运行 `npm run build`，再把 `manifest.json`、`main.js`、`styles.css` 复制到 `<Vault>/.obsidian/plugins/image-localizer/` 即可在 Obsidian 中重载生效。CI 会在每次 PR 上校验类型、构建产物与 `main.js` 一致。

## 安装到 Obsidian

```bash
mkdir -p "<Vault>/.obsidian/plugins/image-localizer"
cp manifest.json main.js styles.css "<Vault>/.obsidian/plugins/image-localizer/"
```

然后在 Obsidian「设置 → 第三方插件」中启用 **Image Localizer**。本插件使用 Node.js 内置模块，仅支持 Obsidian 桌面端。

## 使用说明

完整功能、设置项与安全建议见 [使用说明](docs/USAGE.md)。

| 操作面板 | 设置页 |
| --- | --- |
| ![操作面板预览](docs/images/panel-preview.png) | ![设置页预览](docs/images/settings-preview.png) |

> 以上两张预览图由插件真实 `styles.css` 与界面文案渲染生成，非 Obsidian 实机截图。

## 许可证

[MIT](LICENSE)（版权归 Yangheng666）。

## 后续计划

- [x] 补齐 TypeScript 源码与构建脚本（esbuild / npm scripts）
- [x] 补充使用说明与界面预览图
- [x] 增加 LICENSE
- [ ] 补充 Obsidian 实机截图

## 发行版

- [1.1.3](https://github.com/Yangheng666/obsidian-image-localizer/releases/tag/1.1.3)：修复社区审核 Error：内联样式改用 `setCssStyles`，`minAppVersion` 提升到 1.6.6（`Vault.createFolder` 需要 1.4.0+）。
- [1.1.2](https://github.com/Yangheng666/obsidian-image-localizer/releases/tag/1.1.2)：README 增加英文概览，满足社区目录英文描述要求。
- [1.1.1](https://github.com/Yangheng666/obsidian-image-localizer/releases/tag/1.1.1)：合规修复：Release tag 与 manifest 版本对齐、标记桌面端、移除空 `fundingUrl` / 调试日志 / `innerHTML`，并补充 `versions.json`。
- [v1.1.0](https://github.com/Yangheng666/obsidian-image-localizer/releases/tag/v1.1.0)：TS 源码与 esbuild 构建工程化，修复 `cachedRead` 缺少 `await` 的引用漏判问题。
- [v1.0.0](https://github.com/Yangheng666/obsidian-image-localizer/releases/tag/v1.0.0)：发布三件套 `manifest.json`、`main.js`、`styles.css`。

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
