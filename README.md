# Image Localizer

> Download remote images in Markdown files and convert links to local paths.

Obsidian 插件，原版本 `1.0.0`，原作者 **Trae AI**（原 `manifest.json` 中 `authorUrl` 为空）。

## 当前状态

本仓库保存的是从本地 Obsidian Vault 中导出的**已编译插件产物**：

- `manifest.json` — 插件元数据（`id: image-localizer`，`minAppVersion: 0.15.0`，`isDesktopOnly: false`）
- `main.js` — 已编译的主脚本
- `styles.css` — 样式

`data.json` 是个人配置，按 `.gitignore` 不纳入版本控制。

## 安装到 Obsidian

```bash
mkdir -p "<Vault>/.obsidian/plugins/image-localizer"
cp manifest.json main.js styles.css "<Vault>/.obsidian/plugins/image-localizer/"
```

然后在 Obsidian「设置 → 第三方插件」中启用 **Image Localizer**。

## 后续计划

- [ ] 补齐 TypeScript 源码与构建脚本（esbuild / npm scripts）
- [ ] 补充使用说明与截图
- [ ] 增加 LICENSE

## 发行版

- [v1.0.0](https://github.com/Yangheng666/obsidian-image-localizer/releases/tag/v1.0.0)：发布三件套 `manifest.json`、`main.js`、`styles.css`。

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
