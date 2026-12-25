var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => ImageLocalizerPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian2 = require("obsidian");
var https = __toESM(require("https"));
var http = __toESM(require("http"));
var crypto = __toESM(require("crypto"));
var fs = __toESM(require("fs"));

// src/settings.ts
var import_obsidian = require("obsidian");
var ImageLocalizerSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "\u56FE\u7247\u672C\u5730\u5316\u8BBE\u7F6E" });
    const descDiv = containerEl.createDiv("setting-item-description");
    descDiv.style.marginBottom = "20px";
    descDiv.style.lineHeight = "1.6";
    descDiv.innerHTML = `
            <h3>\u{1F4D6} \u63D2\u4EF6\u7B80\u4ECB</h3>
            <p>\u672C\u63D2\u4EF6\u7528\u4E8E\u7BA1\u7406 Obsidian \u7B14\u8BB0\u4E2D\u7684\u56FE\u7247\uFF0C\u652F\u6301\u7F51\u7EDC\u56FE\u7247\u672C\u5730\u5316\u3001\u667A\u80FD\u91CD\u547D\u540D\u3001\u6E05\u7406\u672A\u4F7F\u7528\u56FE\u7247\u548C\u68C0\u6D4B\u91CD\u590D\u56FE\u7247\u3002</p>
            
            <h3>\u{1F527} \u6838\u5FC3\u529F\u80FD</h3>
            <p><strong>1. \u626B\u63CF\u7F51\u7EDC\u56FE\u7247</strong></p>
            <ul>
                <li>\u626B\u63CF\u6240\u6709\u7B14\u8BB0\u4E2D\u7684\u7F51\u7EDC\u56FE\u7247\u94FE\u63A5\uFF08http/https\uFF09</li>
                <li>\u7EDF\u8BA1\u7F51\u7EDC\u56FE\u7247\u6570\u91CF\u548C\u6240\u5728\u6587\u4EF6\u6570</li>
            </ul>
            <p><strong>2. \u4E0B\u8F7D\u5E76\u66FF\u6362\u5168\u90E8</strong></p>
            <ul>
                <li>\u5C06\u7F51\u7EDC\u56FE\u7247\u4E0B\u8F7D\u5230\u672C\u5730\u9644\u4EF6\u6587\u4EF6\u5939</li>
                <li>\u81EA\u52A8\u66FF\u6362\u7B14\u8BB0\u4E2D\u7684\u7F51\u7EDC\u94FE\u63A5\u4E3A\u672C\u5730\u8DEF\u5F84</li>
                <li>\u652F\u6301\u8DF3\u8FC7\u5DF2\u5B58\u5728\u7684\u56FE\u7247\uFF0C\u907F\u514D\u91CD\u590D\u4E0B\u8F7D</li>
                <li>\u4E0B\u8F7D\u8FC7\u7A0B\u4E2D\u5B9E\u65F6\u663E\u793A\u8FDB\u5EA6\uFF0C\u9632\u6B62\u91CD\u590D\u64CD\u4F5C</li>
            </ul>
            <p><strong>3. \u667A\u80FD\u91CD\u547D\u540D\u56FE\u7247</strong></p>
            <ul>
                <li>\u6839\u636E\u56FE\u7247\u5728\u7B14\u8BB0\u4E2D\u7684\u4F4D\u7F6E\u81EA\u52A8\u91CD\u547D\u540D</li>
                <li>\u652F\u6301\u81EA\u5B9A\u4E49\u91CD\u547D\u540D\u6587\u4EF6\u5939\uFF08\u542B\u5B50\u6587\u4EF6\u5939\uFF09</li>
                <li>\u91CD\u547D\u540D\u540E\u81EA\u52A8\u66F4\u65B0\u6240\u6709\u7B14\u8BB0\u4E2D\u7684\u5F15\u7528\u94FE\u63A5</li>
                <li>\u652F\u6301 Markdown \u56FE\u7247\u94FE\u63A5\u548C Obsidian Wiki \u94FE\u63A5\u683C\u5F0F</li>
            </ul>
            <p><strong>4. \u6E05\u7406\u672A\u4F7F\u7528\u56FE\u7247</strong></p>
            <ul>
                <li>\u9012\u5F52\u626B\u63CF\u9644\u4EF6\u6587\u4EF6\u5939\u53CA\u5176\u5B50\u6587\u4EF6\u5939\u4E2D\u7684\u6240\u6709\u56FE\u7247</li>
                <li>\u5BF9\u6BD4\u7B14\u8BB0\u4E2D\u7684\u56FE\u7247\u5F15\u7528\uFF0C\u627E\u51FA\u672A\u88AB\u4F7F\u7528\u7684\u56FE\u7247</li>
                <li>\u652F\u6301\u4E09\u79CD\u5220\u9664\u65B9\u5F0F\uFF1AObsidian \u56DE\u6536\u7AD9\u3001\u7CFB\u7EDF\u56DE\u6536\u7AD9\u3001\u6C38\u4E45\u5220\u9664</li>
                <li>\u53EF\u8BBE\u7F6E\u6392\u9664\u6587\u4EF6\u5939\uFF0C\u907F\u514D\u8BEF\u5220\u91CD\u8981\u56FE\u7247</li>
            </ul>
            <p><strong>5. \u68C0\u6D4B\u91CD\u590D\u56FE\u7247</strong></p>
            <ul>
                <li>\u4F7F\u7528 MD5 \u54C8\u5E0C\u68C0\u6D4B\u5185\u5BB9\u76F8\u540C\u4F46\u6587\u4EF6\u540D\u4E0D\u540C\u7684\u56FE\u7247</li>
                <li>\u663E\u793A\u91CD\u590D\u56FE\u7247\u7EC4\uFF0C\u6807\u8BB0\u88AB\u5F15\u7528\u548C\u672A\u88AB\u5F15\u7528\u7684\u6587\u4EF6</li>
                <li>\u53EA\u5220\u9664\u672A\u88AB\u5F15\u7528\u7684\u91CD\u590D\u56FE\u7247\uFF0C\u4FDD\u62A4\u5DF2\u6709\u94FE\u63A5\u4E0D\u88AB\u7834\u574F</li>
            </ul>
            
            <h3>\u{1F4DD} \u547D\u540D\u89C4\u5219</h3>
            <p>\u667A\u80FD\u91CD\u547D\u540D\u4F1A\u6839\u636E\u56FE\u7247\u5728\u7B14\u8BB0\u4E2D\u7684\u4F4D\u7F6E\u751F\u6210\u6587\u4EF6\u540D\uFF1A</p>
            <table style="width:100%;border-collapse:collapse;margin:8px 0">
                <tr style="border-bottom:1px solid var(--background-modifier-border)">
                    <th style="text-align:left;padding:4px 8px">\u5F15\u7528\u60C5\u51B5</th>
                    <th style="text-align:left;padding:4px 8px">\u547D\u540D\u683C\u5F0F</th>
                    <th style="text-align:left;padding:4px 8px">\u793A\u4F8B</th>
                </tr>
                <tr style="border-bottom:1px solid var(--background-modifier-border)">
                    <td style="padding:4px 8px">\u5355\u6587\u4EF6\u5F15\u7528</td>
                    <td style="padding:4px 8px"><code>\u7B14\u8BB0\u540D_\u5E8F\u53F7.\u6269\u5C55\u540D</code></td>
                    <td style="padding:4px 8px"><code>\u9AD8\u6570\u7B14\u8BB0_01.jpg</code></td>
                </tr>
                <tr>
                    <td style="padding:4px 8px">\u591A\u6587\u4EF6\u5171\u4EAB</td>
                    <td style="padding:4px 8px"><code>\u7B14\u8BB0\u540D_\u5E8F\u53F7_s\u5171\u4EAB\u6570.\u6269\u5C55\u540D</code></td>
                    <td style="padding:4px 8px"><code>\u9AD8\u6570\u7B14\u8BB0_02_s3.jpg</code></td>
                </tr>
            </table>
            <ul>
                <li><strong>\u7B14\u8BB0\u540D</strong>\uFF1A\u5F15\u7528\u8BE5\u56FE\u7247\u7684\u7B14\u8BB0\u6587\u4EF6\u540D\uFF08\u4E0D\u542B\u6269\u5C55\u540D\uFF09</li>
                <li><strong>\u5E8F\u53F7</strong>\uFF1A\u8BE5\u56FE\u7247\u5728\u7B14\u8BB0\u4E2D\u51FA\u73B0\u7684\u987A\u5E8F\uFF0801, 02, 03...\uFF09</li>
                <li><strong>s\u5171\u4EAB\u6570</strong>\uFF1A\u88AB\u591A\u5C11\u4E2A\u4E0D\u540C\u7B14\u8BB0\u5F15\u7528\uFF08\u4EC5\u591A\u6587\u4EF6\u5171\u4EAB\u65F6\u663E\u793A\uFF09</li>
            </ul>
            <p>\u793A\u4F8B\uFF1A\u7B14\u8BB0"\u9AD8\u6570\u7B14\u8BB0.md"\u4E2D\u67093\u5F20\u56FE\u7247\uFF0C\u7B2C2\u5F20\u4E5F\u88AB"\u5FC3\u5F97\u7B14\u8BB0.md"\u5F15\u7528\uFF1A</p>
            <ul>
                <li><code>\u9AD8\u6570\u7B14\u8BB0_01.jpg</code> \u2014 \u53EA\u88AB\u9AD8\u6570\u7B14\u8BB0\u5F15\u7528</li>
                <li><code>\u9AD8\u6570\u7B14\u8BB0_02_s2.jpg</code> \u2014 \u88AB\u9AD8\u6570\u7B14\u8BB0\u548C\u5FC3\u5F97\u7B14\u8BB0\u5171\u540C\u5F15\u7528</li>
                <li><code>\u9AD8\u6570\u7B14\u8BB0_03.jpg</code> \u2014 \u53EA\u88AB\u9AD8\u6570\u7B14\u8BB0\u5F15\u7528</li>
            </ul>
            
            <h3>\u26A0\uFE0F \u6CE8\u610F\u4E8B\u9879</h3>
            <ul>
                <li>\u9996\u6B21\u4F7F\u7528\u91CD\u547D\u540D\u6216\u6E05\u7406\u529F\u80FD\u524D\uFF0C\u5EFA\u8BAE\u5907\u4EFD\u4ED3\u5E93</li>
                <li>\u91CD\u547D\u540D\u540E\u4F1A\u81EA\u52A8\u66F4\u65B0\u6240\u6709\u7B14\u8BB0\u4E2D\u7684\u5F15\u7528\u94FE\u63A5</li>
                <li>\u5DF2\u4E0B\u8F7D\u7684\u56FE\u7247\u4E0D\u4F1A\u91CD\u590D\u4E0B\u8F7D\uFF08\u9700\u5F00\u542F"\u8DF3\u8FC7\u5DF2\u5B58\u5728\u7684\u56FE\u7247"\uFF09</li>
                <li>\u6E05\u7406\u529F\u80FD\u9ED8\u8BA4\u79FB\u52A8\u5230 Obsidian \u56DE\u6536\u7AD9\uFF0C\u53EF\u6062\u590D</li>
                <li>\u68C0\u6D4B\u91CD\u590D\u56FE\u7247\u65F6\uFF0C\u88AB\u5F15\u7528\u7684\u6587\u4EF6\u4E0D\u4F1A\u88AB\u5220\u9664</li>
            </ul>
        `;
    new import_obsidian.Setting(containerEl).setName("\u56FE\u7247\u4FDD\u5B58\u76EE\u5F55").setDesc("\u4E0B\u8F7D\u7684\u56FE\u7247\u5C06\u4FDD\u5B58\u5230\u8BE5\u76EE\u5F55\u4E0B\uFF08\u76F8\u5BF9\u4E8E\u4ED3\u5E93\u6839\u76EE\u5F55\uFF09").addText((text) => text.setPlaceholder("assets/images").setValue(this.plugin.settings.imageFolder).onChange(async (value) => {
      this.plugin.settings.imageFolder = value || "assets/images";
      await this.plugin.saveSettings();
    }));
    new import_obsidian.Setting(containerEl).setName("\u8DF3\u8FC7\u5DF2\u5B58\u5728\u7684\u56FE\u7247").setDesc("\u5982\u679C\u672C\u5730\u5DF2\u5B58\u5728\u540C\u540D\u56FE\u7247\uFF0C\u5219\u8DF3\u8FC7\u4E0B\u8F7D").addToggle((toggle) => toggle.setValue(this.plugin.settings.skipExisting).onChange(async (value) => {
      this.plugin.settings.skipExisting = value;
      await this.plugin.saveSettings();
    }));
    new import_obsidian.Setting(containerEl).setName("\u91CD\u547D\u540D\u65F6\u5305\u542B\u6587\u4EF6\u5939\u540D").setDesc("\u5F00\u542F\u540E\u547D\u540D\u683C\u5F0F\u4E3A\uFF1A\u6587\u4EF6\u5939\u540D_\u7B14\u8BB0\u540D_\u5E8F\u53F7\u3002\u5173\u95ED\u5219\u53EA\u4F7F\u7528\uFF1A\u7B14\u8BB0\u540D_\u5E8F\u53F7").addToggle((toggle) => toggle.setValue(this.plugin.settings.includeFolderPath).onChange(async (value) => {
      this.plugin.settings.includeFolderPath = value;
      await this.plugin.saveSettings();
    }));
    containerEl.createEl("h3", { text: "\u667A\u80FD\u91CD\u547D\u540D\u6587\u4EF6\u5939\u8BBE\u7F6E", cls: "setting-item" });
    const renameFoldersDesc = containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "\u6DFB\u52A0\u9700\u8981\u667A\u80FD\u91CD\u547D\u540D\u7684\u6587\u4EF6\u5939\uFF0C\u53EF\u8BBE\u7F6E\u662F\u5426\u5305\u542B\u5B50\u6587\u4EF6\u5939\u3002\u7559\u7A7A\u5219\u9ED8\u8BA4\u4F7F\u7528\u9644\u4EF6\u6587\u4EF6\u5939\u3002"
    });
    renameFoldersDesc.style.marginBottom = "12px";
    const renameFoldersContainer = containerEl.createDiv("rename-folders-container");
    renameFoldersContainer.style.marginBottom = "20px";
    this.renderRenameFoldersList(renameFoldersContainer);
    const addBtn = containerEl.createEl("button", { text: "+ \u6DFB\u52A0\u6587\u4EF6\u5939" });
    addBtn.style.marginBottom = "20px";
    addBtn.addEventListener("click", () => {
      this.plugin.settings.renameFolders.push({
        path: "",
        includeSubfolders: true
      });
      this.plugin.saveSettings();
      this.renderRenameFoldersList(renameFoldersContainer);
    });
    containerEl.createEl("h3", { text: "\u6E05\u7406\u672A\u4F7F\u7528\u56FE\u7247\u8BBE\u7F6E", cls: "setting-item" });
    new import_obsidian.Setting(containerEl).setName("\u5220\u9664\u65B9\u5F0F").setDesc("\u9009\u62E9\u672A\u4F7F\u7528\u56FE\u7247\u7684\u5220\u9664\u65B9\u5F0F").addDropdown((dropdown) => dropdown.addOption(".trash", "\u79FB\u52A8\u5230 Obsidian \u56DE\u6536\u7AD9\uFF08\u63A8\u8350\uFF09").addOption("system-trash", "\u79FB\u52A8\u5230\u7CFB\u7EDF\u56DE\u6536\u7AD9").addOption("permanent", "\u6C38\u4E45\u5220\u9664\uFF08\u4E0D\u53EF\u6062\u590D\uFF09").setValue(this.plugin.settings.deleteOption).onChange(async (value) => {
      this.plugin.settings.deleteOption = value;
      await this.plugin.saveSettings();
    }));
    new import_obsidian.Setting(containerEl).setName("\u6392\u9664\u6587\u4EF6\u5939").setDesc("\u4E0D\u9700\u8981\u6E05\u7406\u7684\u6587\u4EF6\u5939\u5B8C\u6574\u8DEF\u5F84\uFF0C\u591A\u4E2A\u8DEF\u5F84\u7528\u9017\u53F7\u5206\u9694\u3002\u4F8B\u5982\uFF1A\u9644\u4EF6/\u91CD\u8981\u56FE\u7247, \u9644\u4EF6/\u5934\u50CF").addTextArea((text) => text.setValue(this.plugin.settings.excludedFolders).onChange(async (value) => {
      this.plugin.settings.excludedFolders = value;
      await this.plugin.saveSettings();
    }));
    new import_obsidian.Setting(containerEl).setName("\u663E\u793A\u5220\u9664\u65E5\u5FD7").setDesc("\u6E05\u7406\u5B8C\u6210\u540E\u663E\u793A\u5220\u9664\u7684\u6587\u4EF6\u5217\u8868").addToggle((toggle) => toggle.setValue(this.plugin.settings.showDeleteLogs).onChange(async (value) => {
      this.plugin.settings.showDeleteLogs = value;
      await this.plugin.saveSettings();
    }));
  }
  renderRenameFoldersList(container) {
    container.empty();
    if (!this.plugin.settings.renameFolders || this.plugin.settings.renameFolders.length === 0) {
      container.createEl("p", {
        text: "\u5F53\u524D\u672A\u6DFB\u52A0\u4EFB\u4F55\u6587\u4EF6\u5939\uFF0C\u5C06\u9ED8\u8BA4\u4F7F\u7528\u9644\u4EF6\u6587\u4EF6\u5939",
        cls: "setting-item-description"
      });
      return;
    }
    const folders = this.plugin.settings.renameFolders;
    folders.forEach((folder, index) => {
      const itemDiv = container.createDiv("rename-folder-item");
      itemDiv.style.display = "flex";
      itemDiv.style.alignItems = "center";
      itemDiv.style.gap = "8px";
      itemDiv.style.marginBottom = "8px";
      itemDiv.style.padding = "8px";
      itemDiv.style.border = "1px solid var(--background-modifier-border)";
      itemDiv.style.borderRadius = "4px";
      itemDiv.style.backgroundColor = "var(--background-primary-alt)";
      const indexSpan = itemDiv.createEl("span", { text: `${index + 1}.` });
      indexSpan.style.minWidth = "24px";
      indexSpan.style.fontWeight = "bold";
      const pathInput = itemDiv.createEl("input", {
        type: "text",
        placeholder: "\u6587\u4EF6\u5939\u8DEF\u5F84\uFF0C\u5982\uFF1A\u9644\u4EF6/\u56FE\u7247"
      });
      pathInput.style.flex = "1";
      pathInput.value = folder.path || "";
      pathInput.addEventListener("change", async () => {
        this.plugin.settings.renameFolders[index].path = pathInput.value.trim();
        await this.plugin.saveSettings();
      });
      const subfolderLabel = itemDiv.createEl("label", {
        text: "\u5305\u542B\u5B50\u6587\u4EF6\u5939",
        cls: "setting-item-description"
      });
      subfolderLabel.style.fontSize = "12px";
      subfolderLabel.style.whiteSpace = "nowrap";
      subfolderLabel.style.cursor = "pointer";
      subfolderLabel.style.display = "flex";
      subfolderLabel.style.alignItems = "center";
      subfolderLabel.style.gap = "4px";
      const subfolderToggle = itemDiv.createEl("input", { type: "checkbox" });
      subfolderToggle.checked = folder.includeSubfolders !== false;
      subfolderToggle.addEventListener("change", async () => {
        this.plugin.settings.renameFolders[index].includeSubfolders = subfolderToggle.checked;
        await this.plugin.saveSettings();
      });
      subfolderLabel.prepend(subfolderToggle);
      const deleteBtn = itemDiv.createEl("button", { text: "\u5220\u9664" });
      deleteBtn.style.marginLeft = "4px";
      deleteBtn.addEventListener("click", async () => {
        this.plugin.settings.renameFolders.splice(index, 1);
        await this.plugin.saveSettings();
        this.renderRenameFoldersList(container);
      });
    });
  }
};

// src/types.ts
var DEFAULT_SETTINGS = {
  imageFolder: "assets/images",
  skipExisting: true,
  includeFolderPath: false,
  deleteOption: ".trash",
  excludedFolders: "",
  showDeleteLogs: true,
  renameFolders: []
};

// src/main.ts
var ImageLocalizerPlugin = class extends import_obsidian2.Plugin {
  constructor() {
    super(...arguments);
    this.settings = DEFAULT_SETTINGS;
    this.actionPanel = null;
    this.actionPanelClickOutsideHandler = null;
    this.isDownloading = false;
  }
  async onload() {
    console.log("\u6B63\u5728\u52A0\u8F7D\u56FE\u7247\u672C\u5730\u5316\u63D2\u4EF6...");
    await this.loadSettings();
    this.actionPanel = null;
    this.actionPanelClickOutsideHandler = null;
    this.addRibbonIcon("image-file", "\u56FE\u7247\u672C\u5730\u5316", (evt) => {
      this.toggleActionPanel(evt);
    });
    this.addCommand({
      id: "open-image-localizer",
      name: "\u6253\u5F00\u56FE\u7247\u672C\u5730\u5316\u9762\u677F",
      callback: () => {
        this.showActionPanel(null);
      }
    });
    this.addSettingTab(new ImageLocalizerSettingTab(this.app, this));
    console.log("\u56FE\u7247\u672C\u5730\u5316\u63D2\u4EF6\u52A0\u8F7D\u6210\u529F");
  }
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  toggleActionPanel(evt) {
    if (this.actionPanel) {
      this.hideActionPanel();
    } else {
      this.showActionPanel(evt);
    }
  }
  showActionPanel(evt) {
    this.hideActionPanel();
    const panel = document.body.createDiv({ cls: "image-localizer-action-panel" });
    if (evt) {
      const ribbonEl = evt.currentTarget || evt.target;
      const rect = ribbonEl.getBoundingClientRect();
      panel.style.top = rect.bottom + 4 + "px";
      panel.style.left = rect.left + "px";
    } else {
      panel.style.top = "80px";
      panel.style.left = "60px";
    }
    const header = panel.createDiv({ cls: "image-localizer-panel-header" });
    header.createEl("span", { text: "\u{1F5BC}\uFE0F \u56FE\u7247\u672C\u5730\u5316", cls: "image-localizer-panel-title" });
    const actions = panel.createDiv({ cls: "image-localizer-panel-actions" });
    const addAction = (icon, title, desc, onClick, disabled = false) => {
      const item = actions.createDiv({
        cls: "image-localizer-panel-item" + (disabled ? " image-localizer-action-disabled" : "")
      });
      item.createEl("span", { text: icon, cls: "image-localizer-panel-item-icon" });
      const info = item.createDiv({ cls: "image-localizer-panel-item-info" });
      info.createEl("div", { text: title, cls: "image-localizer-panel-item-title" });
      info.createEl("div", { text: desc, cls: "image-localizer-panel-item-desc" });
      if (!disabled) {
        item.addEventListener("click", (e) => {
          e.stopPropagation();
          onClick();
        });
      }
    };
    addAction("\u{1F50D}", "\u626B\u63CF\u7F51\u7EDC\u56FE\u7247", "\u626B\u63CF\u7B14\u8BB0\u4E2D\u7684\u7F51\u7EDC\u56FE\u7247\u94FE\u63A5", async () => {
      const result = await this.scanRemoteImages();
      new import_obsidian2.Notice(`\u626B\u63CF\u5B8C\u6210\uFF1A\u53D1\u73B0 ${result.totalImages} \u5F20\u7F51\u7EDC\u56FE\u7247\uFF0C\u5206\u5E03\u5728 ${result.totalFiles} \u4E2A\u6587\u4EF6\u4E2D`);
    });
    addAction("\u{1F4E5}", "\u4E0B\u8F7D\u5E76\u66FF\u6362\u5168\u90E8", "\u4E0B\u8F7D\u7F51\u7EDC\u56FE\u7247\u5230\u672C\u5730\u5E76\u66FF\u6362\u94FE\u63A5", async () => {
      if (this.isDownloading) {
        new import_obsidian2.Notice("\u4E0B\u8F7D\u6B63\u5728\u8FDB\u884C\u4E2D\uFF0C\u8BF7\u7A0D\u5019...");
        return;
      }
      this.isDownloading = true;
      try {
        await this.downloadAndReplaceImages();
      } finally {
        this.isDownloading = false;
      }
    }, this.isDownloading);
    const divider1 = actions.createDiv({ cls: "image-localizer-panel-divider" });
    addAction("\u270F\uFE0F", "\u667A\u80FD\u91CD\u547D\u540D\u56FE\u7247", "\u6839\u636E\u7B14\u8BB0\u4F4D\u7F6E\u81EA\u52A8\u91CD\u547D\u540D\u56FE\u7247", async () => {
      await this.smartRenameImages();
    });
    addAction("\u{1F9F9}", "\u6E05\u7406\u672A\u4F7F\u7528\u56FE\u7247", "\u5220\u9664\u672A\u88AB\u5F15\u7528\u7684\u672C\u5730\u56FE\u7247", async () => {
      await this.clearUnusedImages();
    });
    addAction("\u{1F50D}", "\u68C0\u6D4B\u91CD\u590D\u56FE\u7247", "\u67E5\u627E\u5185\u5BB9\u76F8\u540C\u4F46\u6587\u4EF6\u540D\u4E0D\u540C\u7684\u56FE\u7247", async () => {
      await this.detectDuplicateImages();
    });
    const divider2 = actions.createDiv({ cls: "image-localizer-panel-divider" });
    addAction("\u{1F517}", "Markdown\u94FE\u63A5\u8F6CWiki\u94FE\u63A5", "\u5C06\u6807\u51C6Markdown\u5185\u90E8\u94FE\u63A5\u8F6C\u6362\u4E3AObsidian Wiki\u94FE\u63A5", async () => {
      this.hideActionPanel();
      await this.convertMarkdownLinksToWiki();
    });
    addAction("\u2699\uFE0F", "\u6253\u5F00\u63D2\u4EF6\u8BBE\u7F6E", "\u914D\u7F6E\u56FE\u7247\u4FDD\u5B58\u76EE\u5F55\u3001\u5220\u9664\u65B9\u5F0F\u7B49", () => {
      this.hideActionPanel();
      const appSettings = this.app.setting;
      appSettings.open();
      appSettings.openTabById("image-localizer");
    });
    this.actionPanel = panel;
    this.actionPanelClickOutsideHandler = (e) => {
      if (panel && !panel.contains(e.target)) {
        this.hideActionPanel();
      }
    };
    setTimeout(() => {
      document.addEventListener("click", this.actionPanelClickOutsideHandler);
    }, 100);
  }
  hideActionPanel() {
    if (this.actionPanel) {
      this.actionPanel.remove();
      this.actionPanel = null;
    }
    if (this.actionPanelClickOutsideHandler) {
      document.removeEventListener("click", this.actionPanelClickOutsideHandler);
      this.actionPanelClickOutsideHandler = null;
    }
  }
  getDeleteOptionText() {
    const options = {
      ".trash": "Obsidian\u56DE\u6536\u7AD9",
      "system-trash": "\u7CFB\u7EDF\u56DE\u6536\u7AD9",
      "permanent": "\u6C38\u4E45\u5220\u9664"
    };
    return options[this.settings.deleteOption] || "Obsidian\u56DE\u6536\u7AD9";
  }
  async scanRemoteImages() {
    const files = this.app.vault.getMarkdownFiles();
    let totalImages = 0;
    let totalFiles = 0;
    for (const file of files) {
      try {
        const content = await this.app.vault.read(file);
        const remoteImages = this.extractRemoteImages(content);
        if (remoteImages.length > 0) {
          totalFiles++;
          totalImages += remoteImages.length;
        }
      } catch (error) {
        console.error(`\u8BFB\u53D6\u6587\u4EF6 ${file.path} \u65F6\u51FA\u9519:`, error);
      }
    }
    return { totalImages, totalFiles };
  }
  extractRemoteImages(content) {
    const regex = /!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g;
    const images = [];
    let match;
    while ((match = regex.exec(content)) !== null) {
      images.push({
        alt: match[1],
        url: match[2],
        fullMatch: match[0]
      });
    }
    return images;
  }
  // 使用 Node.js https/http 模块下载图片
  async downloadImage(url) {
    return new Promise((resolve, reject) => {
      const client = url.startsWith("https:") ? https : http;
      const options = {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
      };
      const request = client.get(url, options, (response) => {
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          this.downloadImage(response.headers.location).then(resolve).catch(reject);
          return;
        }
        if (response.statusCode !== 200) {
          reject(new Error(`HTTP ${response.statusCode}`));
          return;
        }
        const chunks = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () => {
          const buffer = Buffer.concat(chunks);
          resolve(buffer);
        });
      });
      request.on("error", (error) => {
        reject(error);
      });
      request.setTimeout(3e4, () => {
        request.destroy();
        reject(new Error("\u8BF7\u6C42\u8D85\u65F6"));
      });
    });
  }
  async downloadAndReplaceImages() {
    const files = this.app.vault.getMarkdownFiles();
    let downloadedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    const failedImages = [];
    const imageFolderPath = this.settings.imageFolder;
    try {
      await this.app.vault.createFolder(imageFolderPath);
    } catch (e) {
    }
    let totalTasks = 0;
    let completedTasks = 0;
    for (const file of files) {
      try {
        const content = await this.app.vault.read(file);
        const remoteImages = this.extractRemoteImages(content);
        totalTasks += remoteImages.length;
      } catch (e) {
      }
    }
    let progressNotice = null;
    const updateProgress = () => {
      const percent = totalTasks > 0 ? Math.round(completedTasks / totalTasks * 100) : 0;
      const msg = `\u{1F4E5} \u4E0B\u8F7D\u8FDB\u5EA6: ${completedTasks}/${totalTasks} (${percent}%) | \u6210\u529F: ${downloadedCount}, \u8DF3\u8FC7: ${skippedCount}, \u5931\u8D25: ${errorCount}`;
      if (progressNotice) {
        progressNotice.setMessage(msg);
      } else {
        progressNotice = new import_obsidian2.Notice(msg, 0);
      }
    };
    updateProgress();
    for (const file of files) {
      try {
        const content = await this.app.vault.read(file);
        const remoteImages = this.extractRemoteImages(content);
        if (remoteImages.length === 0) continue;
        let newContent = content;
        let fileModified = false;
        for (const image of remoteImages) {
          try {
            const filename = this.getFilenameFromUrl(image.url);
            const localPath = `${imageFolderPath}/${filename}`;
            if (this.settings.skipExisting) {
              const existingFile = this.app.vault.getAbstractFileByPath(localPath);
              if (existingFile) {
                skippedCount++;
                completedTasks++;
                updateProgress();
                const relativePath2 = this.getRelativePath(file.path, localPath);
                newContent = newContent.replace(image.fullMatch, `![${image.alt}](${relativePath2})`);
                fileModified = true;
                continue;
              }
            }
            const buffer = await this.downloadImage(image.url);
            const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
            await this.app.vault.createBinary(localPath, arrayBuffer);
            const relativePath = this.getRelativePath(file.path, localPath);
            newContent = newContent.replace(image.fullMatch, `![${image.alt}](${relativePath})`);
            downloadedCount++;
            fileModified = true;
          } catch (error) {
            console.error(`\u4E0B\u8F7D\u5931\u8D25 ${image.url}:`, error);
            failedImages.push({
              url: image.url,
              file: file.path,
              error: error.message
            });
            errorCount++;
          }
          completedTasks++;
          updateProgress();
        }
        if (fileModified) {
          await this.app.vault.modify(file, newContent);
        }
      } catch (error) {
        console.error(`\u5904\u7406\u6587\u4EF6 ${file.path} \u65F6\u51FA\u9519:`, error);
      }
    }
    if (progressNotice) {
      progressNotice.hide();
    }
    if (failedImages.length > 0) {
      console.log("=== \u4E0B\u8F7D\u5931\u8D25\u7684\u56FE\u7247 ===");
      failedImages.forEach((item, index) => {
        console.log(`${index + 1}. URL: ${item.url}`);
        console.log(`   \u6587\u4EF6: ${item.file}`);
        console.log(`   \u9519\u8BEF: ${item.error}`);
      });
      const logContent = failedImages.map(
        (item, index) => `${index + 1}. URL: ${item.url}
   \u6587\u4EF6: ${item.file}
   \u9519\u8BEF: ${item.error}`
      ).join("\n\n");
      try {
        await this.app.vault.create("\u56FE\u7247\u4E0B\u8F7D\u5931\u8D25\u65E5\u5FD7.md", `# \u56FE\u7247\u4E0B\u8F7D\u5931\u8D25\u65E5\u5FD7

${logContent}`);
      } catch (e) {
        const existingFile = this.app.vault.getAbstractFileByPath("\u56FE\u7247\u4E0B\u8F7D\u5931\u8D25\u65E5\u5FD7.md");
        if (existingFile instanceof import_obsidian2.TFile) {
          await this.app.vault.modify(existingFile, `# \u56FE\u7247\u4E0B\u8F7D\u5931\u8D25\u65E5\u5FD7

${logContent}`);
        }
      }
    }
    new import_obsidian2.Notice(`\u{1F4E5} \u4E0B\u8F7D\u5B8C\u6210\uFF01\u6210\u529F: ${downloadedCount}, \u8DF3\u8FC7: ${skippedCount}, \u5931\u8D25: ${errorCount}`);
  }
  // 检测重复图片（相同内容不同文件名）
  async detectDuplicateImages() {
    const imageFolderPath = this.settings.imageFolder;
    const imageFolder = this.app.vault.getAbstractFileByPath(imageFolderPath);
    if (!imageFolder || !(imageFolder instanceof import_obsidian2.TFolder)) {
      new import_obsidian2.Notice("\u56FE\u7247\u76EE\u5F55\u4E0D\u5B58\u5728\uFF01");
      return;
    }
    new import_obsidian2.Notice("\u6B63\u5728\u626B\u63CF\u91CD\u590D\u56FE\u7247...");
    const allImageFiles = this.getAllImageFiles(imageFolder);
    if (allImageFiles.length === 0) {
      new import_obsidian2.Notice("\u6CA1\u6709\u627E\u5230\u56FE\u7247\u6587\u4EF6\uFF01");
      return;
    }
    const hashMap = /* @__PURE__ */ new Map();
    const vaultPath = this.app.vault.adapter.basePath;
    for (const imgFile of allImageFiles) {
      try {
        const fullPath = `${vaultPath}/${imgFile.path}`;
        const hash = await this.computeFileHash(fullPath);
        if (!hashMap.has(hash)) {
          hashMap.set(hash, []);
        }
        hashMap.get(hash).push(imgFile);
      } catch (error) {
        console.error(`\u8BA1\u7B97\u54C8\u5E0C\u5931\u8D25 ${imgFile.path}:`, error);
      }
    }
    const duplicateGroups = [];
    for (const [hash, files] of hashMap.entries()) {
      if (files.length > 1) {
        duplicateGroups.push(files);
      }
    }
    if (duplicateGroups.length === 0) {
      new import_obsidian2.Notice("\u6CA1\u6709\u53D1\u73B0\u91CD\u590D\u56FE\u7247\uFF01");
      return;
    }
    await this.showDuplicateImagesModal(duplicateGroups);
  }
  // 递归获取所有图片文件
  getAllImageFiles(folder) {
    const files = [];
    for (const child of folder.children) {
      if (child instanceof import_obsidian2.TFile && this.isImageFile(child.name)) {
        files.push(child);
      } else if (child instanceof import_obsidian2.TFolder) {
        files.push(...this.getAllImageFiles(child));
      }
    }
    return files;
  }
  // 计算文件哈希
  async computeFileHash(filePath) {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash("md5");
      const stream = fs.createReadStream(filePath);
      stream.on("error", reject);
      stream.on("data", (chunk) => hash.update(chunk));
      stream.on("end", () => resolve(hash.digest("hex")));
    });
  }
  // 显示重复图片对话框
  async showDuplicateImagesModal(duplicateGroups) {
    const modal = new import_obsidian2.Modal(this.app);
    modal.titleEl.setText("\u68C0\u6D4B\u5230\u91CD\u590D\u56FE\u7247");
    const { contentEl } = modal;
    contentEl.createEl("p", {
      text: `\u53D1\u73B0 ${duplicateGroups.length} \u7EC4\u91CD\u590D\u56FE\u7247\uFF0C\u6BCF\u7EC4\u4FDD\u7559\u4E00\u4E2A\uFF0C\u5220\u9664\u5176\u4F59\u672A\u5F15\u7528\u7684\u56FE\u7247\u3002`,
      cls: "setting-item-description"
    });
    const referencedImages = await this.getAllReferencedImageNames();
    const groupsContainer = contentEl.createDiv("duplicate-groups");
    groupsContainer.style.maxHeight = "400px";
    groupsContainer.style.overflow = "auto";
    const filesToDelete = [];
    duplicateGroups.forEach((group, groupIndex) => {
      const groupDiv = groupsContainer.createDiv("duplicate-group");
      groupDiv.style.marginBottom = "16px";
      groupDiv.style.padding = "12px";
      groupDiv.style.border = "1px solid var(--background-modifier-border)";
      groupDiv.style.borderRadius = "4px";
      groupDiv.createEl("h4", { text: `\u91CD\u590D\u7EC4 ${groupIndex + 1} (${group.length} \u4E2A\u6587\u4EF6)` });
      const referencedFiles = group.filter((f) => referencedImages.has(f.name));
      const unreferencedFiles = group.filter((f) => !referencedImages.has(f.name));
      const keepFile = referencedFiles.length > 0 ? referencedFiles[0] : group[0];
      const listEl = groupDiv.createEl("ul");
      group.forEach((file) => {
        const li = listEl.createEl("li");
        li.style.display = "flex";
        li.style.alignItems = "center";
        li.style.gap = "8px";
        li.style.marginBottom = "4px";
        const isKeep = file === keepFile;
        const isReferenced = referencedImages.has(file.name);
        if (isKeep) {
          li.createEl("span", { text: "\u2705 \u4FDD\u7559", cls: "setting-item-description" });
        } else if (isReferenced) {
          li.createEl("span", { text: "\u26A0\uFE0F \u4FDD\u7559(\u88AB\u5F15\u7528)", cls: "setting-item-description" });
          li.style.color = "var(--text-accent)";
        } else {
          li.createEl("span", { text: "\u274C \u5220\u9664", cls: "setting-item-description" });
          filesToDelete.push(file);
        }
        li.createEl("span", { text: file.name });
        if (isReferenced) {
          const badge = li.createEl("span", { text: "\u5DF2\u5F15\u7528", cls: "setting-item-description" });
          badge.style.color = "var(--text-accent)";
          badge.style.fontSize = "11px";
        }
      });
      if (referencedFiles.length > 1) {
        const warningEl = groupDiv.createEl("p", {
          text: `\u26A0\uFE0F \u6CE8\u610F\uFF1A\u8BE5\u7EC4\u6709 ${referencedFiles.length} \u4E2A\u6587\u4EF6\u88AB\u5F15\u7528\uFF0C\u5C06\u4FDD\u7559\u6240\u6709\u88AB\u5F15\u7528\u7684\u6587\u4EF6\uFF0C\u53EA\u5220\u9664\u672A\u88AB\u5F15\u7528\u7684\u6587\u4EF6\u3002`,
          cls: "setting-item-description"
        });
        warningEl.style.color = "var(--text-accent)";
        warningEl.style.marginTop = "8px";
      }
    });
    const btnContainer = contentEl.createDiv("button-container");
    btnContainer.style.marginTop = "16px";
    const cancelBtn = btnContainer.createEl("button", { text: "\u53D6\u6D88" });
    cancelBtn.addEventListener("click", () => {
      modal.close();
    });
    if (filesToDelete.length > 0) {
      const confirmBtn = btnContainer.createEl("button", {
        text: `\u5220\u9664 ${filesToDelete.length} \u4E2A\u672A\u5F15\u7528\u91CD\u590D\u56FE\u7247`,
        cls: "mod-warning"
      });
      confirmBtn.style.marginLeft = "10px";
      confirmBtn.addEventListener("click", async () => {
        modal.close();
        await this.deleteUnusedImages(filesToDelete);
      });
    }
    modal.open();
  }
  // 获取所有被引用的图片名
  async getAllReferencedImageNames() {
    const referencedImages = /* @__PURE__ */ new Set();
    const markdownFiles = this.app.vault.getMarkdownFiles();
    for (const mdFile of markdownFiles) {
      try {
        const content = await this.app.vault.cachedRead(mdFile);
        const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
        let match;
        while ((match = imgRegex.exec(content)) !== null) {
          const imgPath = match[2];
          if (imgPath.startsWith("http")) continue;
          let imgName = imgPath.split("/").pop();
          try {
            imgName = decodeURIComponent(imgName);
          } catch (e) {
          }
          referencedImages.add(imgName);
        }
        const wikiRegex = /!\[\[([^\]|\]]+)(?:\|[^\]]*)?\]\]/g;
        let wikiMatch;
        while ((wikiMatch = wikiRegex.exec(content)) !== null) {
          let imgName = wikiMatch[1].split("/").pop();
          try {
            imgName = decodeURIComponent(imgName);
          } catch (e) {
          }
          referencedImages.add(imgName);
        }
        const htmlImgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
        let htmlMatch;
        while ((htmlMatch = htmlImgRegex.exec(content)) !== null) {
          let imgName = htmlMatch[1].split("/").pop();
          try {
            imgName = decodeURIComponent(imgName);
          } catch (e) {
          }
          referencedImages.add(imgName);
        }
      } catch (error) {
        console.error(`\u8BFB\u53D6\u6587\u4EF6 ${mdFile.path} \u65F6\u51FA\u9519:`, error);
      }
    }
    return referencedImages;
  }
  // 将标准Markdown内部链接转换为Obsidian Wiki链接
  async convertMarkdownLinksToWiki() {
    const files = this.app.vault.getMarkdownFiles();
    let convertedLinks = 0;
    let convertedFiles = 0;
    let errorCount = 0;
    new import_obsidian2.Notice("\u5F00\u59CB\u8F6C\u6362Markdown\u5185\u90E8\u94FE\u63A5\u4E3AWiki\u94FE\u63A5...");
    for (const file of files) {
      try {
        const content = await this.app.vault.read(file);
        let newContent = content;
        let fileModified = false;
        const codeBlocks = [];
        const inlineCodes = [];
        newContent = newContent.replace(/```[\s\S]*?```/g, (match) => {
          codeBlocks.push(match);
          return `%%CODE_BLOCK_${codeBlocks.length - 1}%%`;
        });
        newContent = newContent.replace(/`[^`]+`/g, (match) => {
          inlineCodes.push(match);
          return `%%INLINE_CODE_${inlineCodes.length - 1}%%`;
        });
        const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
        newContent = newContent.replace(imgRegex, (match, alt, path) => {
          if (/^(https?:\/\/|ftp:\/\/)/.test(path)) return match;
          if (path.startsWith("#") || path.startsWith("mailto:")) return match;
          fileModified = true;
          convertedLinks++;
          let decodedPath = path;
          try {
            decodedPath = decodeURIComponent(path);
          } catch (e) {
          }
          if (alt) {
            return `![[${decodedPath}|${alt}]]`;
          }
          return `![[${decodedPath}]]`;
        });
        const linkRegex = /(?<!!)\[([^\]]*)\]\(([^)]+)\)/g;
        newContent = newContent.replace(linkRegex, (match, display, path) => {
          if (/^(https?:\/\/|ftp:\/\/)/.test(path)) return match;
          if (path.startsWith("#") || path.startsWith("mailto:")) return path.startsWith("#") && !display ? match : match;
          fileModified = true;
          convertedLinks++;
          let decodedPath = path;
          try {
            decodedPath = decodeURIComponent(path);
          } catch (e) {
          }
          const pathWithoutExt = decodedPath.replace(/\.md$/i, "");
          const basename = pathWithoutExt.split("/").pop();
          if (display && display !== basename) {
            return `[[${pathWithoutExt}|${display}]]`;
          }
          return `[[${pathWithoutExt}]]`;
        });
        codeBlocks.forEach((block, i) => {
          newContent = newContent.replace(`%%CODE_BLOCK_${i}%%`, block);
        });
        inlineCodes.forEach((code, i) => {
          newContent = newContent.replace(`%%INLINE_CODE_${i}%%`, code);
        });
        if (fileModified) {
          await this.app.vault.modify(file, newContent);
          convertedFiles++;
        }
      } catch (error) {
        console.error(`\u8F6C\u6362\u6587\u4EF6 ${file.path} \u65F6\u51FA\u9519:`, error);
        errorCount++;
      }
    }
    new import_obsidian2.Notice(`\u8F6C\u6362\u5B8C\u6210\uFF01\u8F6C\u6362\u4E86 ${convertedLinks} \u4E2A\u94FE\u63A5\uFF0C\u6D89\u53CA ${convertedFiles} \u4E2A\u6587\u4EF6\uFF0C\u5931\u8D25 ${errorCount} \u4E2A`);
  }
  // 智能重命名：根据图片在笔记中的位置命名
  async smartRenameImages() {
    let targetFolders = [];
    const renameFolders = this.settings.renameFolders || [];
    if (renameFolders.length === 0) {
      const imageFolderPath = this.settings.imageFolder;
      const imageFolder = this.app.vault.getAbstractFileByPath(imageFolderPath);
      if (!imageFolder || !(imageFolder instanceof import_obsidian2.TFolder)) {
        new import_obsidian2.Notice("\u56FE\u7247\u76EE\u5F55\u4E0D\u5B58\u5728\uFF01");
        return;
      }
      targetFolders.push(imageFolder);
    } else {
      for (const config of renameFolders) {
        if (!config.path) continue;
        const folder = this.app.vault.getAbstractFileByPath(config.path);
        if (!folder || !(folder instanceof import_obsidian2.TFolder)) {
          console.warn(`\u6587\u4EF6\u5939\u4E0D\u5B58\u5728: ${config.path}`);
          continue;
        }
        targetFolders.push(folder);
        if (config.includeSubfolders !== false) {
          const subfolders = this.getAllSubfolders(folder);
          targetFolders.push(...subfolders.slice(1));
        }
      }
    }
    if (targetFolders.length === 0) {
      new import_obsidian2.Notice("\u6CA1\u6709\u6709\u6548\u7684\u76EE\u6807\u6587\u4EF6\u5939\uFF01");
      return;
    }
    let renamedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    new import_obsidian2.Notice("\u5F00\u59CB\u667A\u80FD\u91CD\u547D\u540D\u56FE\u7247...");
    const markdownFiles = this.app.vault.getMarkdownFiles();
    const imageContextMap = /* @__PURE__ */ new Map();
    console.log("\u76EE\u6807\u6587\u4EF6\u5939:", targetFolders.map((f) => f.path));
    for (const mdFile of markdownFiles) {
      try {
        const content = await this.app.vault.read(mdFile);
        const lines = content.split("\n");
        let fileImageIndex = 0;
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const imgRegexGlobal = /!\[([^\]]*)\]\(([^)]+)\)/g;
          let imgMatch;
          while ((imgMatch = imgRegexGlobal.exec(line)) !== null) {
            const imgPath = imgMatch[2];
            const normalizedPath = imgPath.replace(/\\/g, "/");
            let imgName = normalizedPath.split("/").pop();
            try {
              imgName = decodeURIComponent(imgName);
            } catch (e) {
            }
            if (imgPath.startsWith("http")) continue;
            fileImageIndex++;
            if (imgName.length > 20) {
              console.log(`\u7B14\u8BB0 ${mdFile.path} \u5F15\u7528\u56FE\u7247: ${imgName} (\u5E8F\u53F7: ${fileImageIndex})`);
            }
            const context = this.getImageContext(null, i, mdFile, fileImageIndex);
            if (!imageContextMap.has(imgName)) {
              imageContextMap.set(imgName, []);
            }
            imageContextMap.get(imgName).push(context);
          }
          const wikiRegexGlobal = /!\[\[([^\]|\]]+)(?:\|[^\]]*)?\]\]/g;
          let wikiMatch;
          while ((wikiMatch = wikiRegexGlobal.exec(line)) !== null) {
            const wikiPath = wikiMatch[1];
            const normalizedPath = wikiPath.replace(/\\/g, "/");
            let imgName = normalizedPath.split("/").pop();
            try {
              imgName = decodeURIComponent(imgName);
            } catch (e) {
            }
            fileImageIndex++;
            if (imgName.length > 20) {
              console.log(`\u7B14\u8BB0 ${mdFile.path} \u5F15\u7528\u56FE\u7247(Wiki): ${imgName} (\u5E8F\u53F7: ${fileImageIndex})`);
            }
            const context = this.getImageContext(null, i, mdFile, fileImageIndex);
            if (!imageContextMap.has(imgName)) {
              imageContextMap.set(imgName, []);
            }
            imageContextMap.get(imgName).push(context);
          }
        }
      } catch (error) {
        console.error(`\u8BFB\u53D6\u6587\u4EF6 ${mdFile.path} \u65F6\u51FA\u9519:`, error);
      }
    }
    let allImageFiles = [];
    for (const folder of targetFolders) {
      const imageFiles = folder.children.filter((f) => f instanceof import_obsidian2.TFile && this.isImageFile(f.name));
      allImageFiles = allImageFiles.concat(imageFiles);
    }
    console.log("\u627E\u5230\u7684\u56FE\u7247\u6587\u4EF6:", allImageFiles.map((f) => f.name));
    console.log("\u5F15\u7528\u6620\u5C04\u7684keys:", Array.from(imageContextMap.keys()));
    for (const imgFile of allImageFiles) {
      const oldName = imgFile.name;
      const ext = oldName.split(".").pop();
      const baseName = oldName.slice(0, -(ext.length + 1));
      let contexts = imageContextMap.get(oldName);
      if (!contexts || contexts.length === 0) {
        for (const [key, value] of imageContextMap.entries()) {
          if (key.toLowerCase() === oldName.toLowerCase()) {
            contexts = value;
            console.log(`\u5927\u5C0F\u5199\u4E0D\u654F\u611F\u5339\u914D: ${oldName} -> ${key}`);
            break;
          }
        }
      }
      if (!contexts || contexts.length === 0) {
        console.log(`\u8DF3\u8FC7: ${oldName} - \u672A\u5728\u7B14\u8BB0\u4E2D\u627E\u5230\u5F15\u7528`);
        skippedCount++;
        continue;
      }
      const context = contexts[0];
      const referencingFiles = new Set(contexts.map((c) => c.fileName));
      const shareCount = referencingFiles.size;
      let newName = this.generateNameFromContext(context, ext, shareCount);
      if (newName === oldName) {
        console.log(`\u8DF3\u8FC7: ${oldName} - \u65B0\u540D\u5B57\u4E0E\u65E7\u540D\u5B57\u76F8\u540C: ${newName}`);
        skippedCount++;
        continue;
      }
      let uniqueName = newName;
      let counter = 1;
      const imgFolderPath = imgFile.parent ? imgFile.parent.path : this.settings.imageFolder;
      while (this.app.vault.getAbstractFileByPath(`${imgFolderPath}/${uniqueName}`) && uniqueName !== oldName) {
        const nameWithoutExt = newName.slice(0, -(ext.length + 1));
        const baseName2 = nameWithoutExt.replace(/_\d{2,}$/, "");
        uniqueName = `${baseName2}_${String(counter).padStart(2, "0")}.${ext}`;
        counter++;
      }
      if (uniqueName === oldName) {
        console.log(`\u8DF3\u8FC7: ${oldName} - \u552F\u4E00\u6027\u68C0\u67E5\u540E\u4E0E\u65E7\u540D\u5B57\u76F8\u540C`);
        skippedCount++;
        continue;
      }
      try {
        await this.app.vault.rename(imgFile, `${imgFolderPath}/${uniqueName}`);
        await this.updateImageReferences(oldName, uniqueName);
        renamedCount++;
        console.log(`\u91CD\u547D\u540D: ${oldName} -> ${uniqueName}`);
      } catch (error) {
        console.error(`\u91CD\u547D\u540D\u5931\u8D25 ${oldName}:`, error);
        errorCount++;
      }
    }
    new import_obsidian2.Notice(`\u667A\u80FD\u91CD\u547D\u540D\u5B8C\u6210\uFF01\u6210\u529F: ${renamedCount}, \u8DF3\u8FC7: ${skippedCount}, \u5931\u8D25: ${errorCount}`);
  }
  // 判断是否为图片文件
  isImageFile(filename) {
    const imageExtensions = ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg", "ico"];
    const ext = filename.split(".").pop().toLowerCase();
    return imageExtensions.includes(ext);
  }
  // 递归获取文件夹及其所有子文件夹
  getAllSubfolders(folder) {
    const folders = [folder];
    for (const child of folder.children) {
      if (child instanceof import_obsidian2.TFolder) {
        folders.push(...this.getAllSubfolders(child));
      }
    }
    return folders;
  }
  // 判断是否需要重命名的文件名
  shouldRename(name) {
    if (/[\u4e00-\u9fa5]/.test(name)) {
      return false;
    }
    if (/^\d+$/.test(name)) {
      return true;
    }
    if (/^\d{4}[-_]\d{2}[-_]\d{2}[-_]\d{2}[-_]\d{2}[-_]\d{2}$/.test(name)) {
      return true;
    }
    if (/^Pasted\s+image\s+\d+$/i.test(name)) {
      return true;
    }
    if (/^[a-f0-9]{32,64}$/i.test(name)) {
      return true;
    }
    if (/^\d[\d\-]{10,}$/.test(name)) {
      return true;
    }
    return false;
  }
  // 获取图片的上下文信息
  getImageContext(headings, lineIndex, mdFile, imageIndex) {
    const context = {
      fileName: mdFile.basename,
      folderPath: mdFile.parent ? mdFile.parent.path : "",
      imageIndex: imageIndex || 1
      // 图片在文件中的序号
    };
    return context;
  }
  // 根据上下文生成文件名：文件名_序号.扩展名 或 文件名_序号_s共享数.扩展名
  generateNameFromContext(context, ext, shareCount) {
    const fileName = this.sanitizeFileName(context.fileName);
    const indexStr = String(context.imageIndex || 1).padStart(2, "0");
    if (shareCount > 1) {
      return `${fileName}_${indexStr}_s${shareCount}.${ext}`;
    }
    return `${fileName}_${indexStr}.${ext}`;
  }
  // 清理文件名中的非法字符
  sanitizeFileName(name) {
    return name.replace(/[<>:"\/\\|?*]/g, "_").replace(/[()]/g, "").replace(/[（）]/g, "").replace(/\s+/g, "_").replace(/_+/g, "_").replace(/^[_.]+/g, "").substring(0, 50);
  }
  async updateImageReferences(oldName, newName) {
    const markdownFiles = this.app.vault.getMarkdownFiles();
    const encodedOldName = encodeURIComponent(oldName).replace(/%2F/g, "/");
    const encodedNewName = encodeURIComponent(newName).replace(/%2F/g, "/");
    const lowerOldName = oldName.toLowerCase();
    const upperOldName = oldName.toUpperCase();
    const lowerNewName = newName.toLowerCase();
    const upperNewName = newName.toUpperCase();
    for (const mdFile of markdownFiles) {
      try {
        const content = await this.app.vault.read(mdFile);
        let newContent = content;
        let modified = false;
        if (newContent.includes(oldName)) {
          newContent = newContent.split(oldName).join(newName);
          modified = true;
        }
        if (newContent.includes(encodedOldName)) {
          newContent = newContent.split(encodedOldName).join(encodedNewName);
          modified = true;
        }
        const spaceEncodedOldName = oldName.replace(/ /g, "%20");
        const spaceEncodedNewName = newName.replace(/ /g, "%20");
        if (spaceEncodedOldName !== oldName && newContent.includes(spaceEncodedOldName)) {
          newContent = newContent.split(spaceEncodedOldName).join(spaceEncodedNewName);
          modified = true;
        }
        if (modified) {
          await this.app.vault.modify(mdFile, newContent);
          console.log(`\u66F4\u65B0\u5F15\u7528: ${mdFile.path}`);
        }
      } catch (error) {
        console.error(`\u66F4\u65B0\u5F15\u7528\u5931\u8D25 ${mdFile.path}:`, error);
      }
    }
  }
  // 清理未使用图片
  async clearUnusedImages() {
    const imageFolderPath = this.settings.imageFolder;
    const imageFolder = this.app.vault.getAbstractFileByPath(imageFolderPath);
    if (!imageFolder || !(imageFolder instanceof import_obsidian2.TFolder)) {
      new import_obsidian2.Notice("\u56FE\u7247\u76EE\u5F55\u4E0D\u5B58\u5728\uFF01");
      return;
    }
    new import_obsidian2.Notice("\u6B63\u5728\u626B\u63CF\u672A\u4F7F\u7528\u7684\u56FE\u7247...");
    const referencedImages = /* @__PURE__ */ new Set();
    const markdownFiles = this.app.vault.getMarkdownFiles();
    for (const mdFile of markdownFiles) {
      try {
        const content = await this.app.vault.read(mdFile);
        const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
        let match;
        while ((match = imgRegex.exec(content)) !== null) {
          const imgPath = match[2];
          let imgName = imgPath.split("/").pop();
          try {
            imgName = decodeURIComponent(imgName);
          } catch (e) {
          }
          referencedImages.add(imgName);
        }
        const wikiRegex = /!\[\[([^\]|\]]+)(?:\|[^\]]*)?\]\]/g;
        let wikiMatch;
        while ((wikiMatch = wikiRegex.exec(content)) !== null) {
          let imgName = wikiMatch[1].split("/").pop();
          try {
            imgName = decodeURIComponent(imgName);
          } catch (e) {
          }
          referencedImages.add(imgName);
        }
        const htmlImgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
        let htmlMatch;
        while ((htmlMatch = htmlImgRegex.exec(content)) !== null) {
          const imgPath = htmlMatch[1];
          let imgName = imgPath.split("/").pop();
          try {
            imgName = decodeURIComponent(imgName);
          } catch (e) {
          }
          referencedImages.add(imgName);
        }
      } catch (error) {
        console.error(`\u8BFB\u53D6\u6587\u4EF6 ${mdFile.path} \u65F6\u51FA\u9519:`, error);
      }
    }
    const excludedFolders = this.settings.excludedFolders.split(",").map((f) => f.trim()).filter((f) => f.length > 0);
    const unusedImages = [];
    const allImageFiles = this.getAllImageFiles(imageFolder);
    for (const imgFile of allImageFiles) {
      const imgPath = imgFile.path;
      let isExcluded = false;
      for (const excludedFolder of excludedFolders) {
        if (imgPath.startsWith(excludedFolder) || imgPath.includes("/" + excludedFolder + "/")) {
          isExcluded = true;
          break;
        }
      }
      if (isExcluded) continue;
      if (!referencedImages.has(imgFile.name)) {
        unusedImages.push(imgFile);
      }
    }
    if (unusedImages.length === 0) {
      new import_obsidian2.Notice("\u6CA1\u6709\u53D1\u73B0\u672A\u4F7F\u7528\u7684\u56FE\u7247\uFF01");
      return;
    }
    const confirmModal = new import_obsidian2.Modal(this.app);
    confirmModal.titleEl.setText("\u786E\u8BA4\u6E05\u7406\u672A\u4F7F\u7528\u56FE\u7247");
    const { contentEl } = confirmModal;
    contentEl.createEl("p", {
      text: `\u53D1\u73B0 ${unusedImages.length} \u5F20\u672A\u4F7F\u7528\u7684\u56FE\u7247\uFF0C\u662F\u5426\u6E05\u7406\uFF1F`
    });
    const listEl = contentEl.createEl("ul");
    listEl.style.maxHeight = "200px";
    listEl.style.overflow = "auto";
    unusedImages.slice(0, 10).forEach((img) => {
      listEl.createEl("li", { text: img.path });
    });
    if (unusedImages.length > 10) {
      listEl.createEl("li", { text: `... \u8FD8\u6709 ${unusedImages.length - 10} \u5F20` });
    }
    const btnContainer = contentEl.createDiv("button-container");
    const cancelBtn = btnContainer.createEl("button", { text: "\u53D6\u6D88" });
    cancelBtn.addEventListener("click", () => {
      confirmModal.close();
    });
    const confirmBtn = btnContainer.createEl("button", {
      text: "\u786E\u8BA4\u6E05\u7406",
      cls: "mod-warning"
    });
    confirmBtn.style.marginLeft = "10px";
    confirmBtn.addEventListener("click", async () => {
      confirmModal.close();
      await this.deleteUnusedImages(unusedImages);
    });
    confirmModal.open();
  }
  async deleteUnusedImages(unusedImages) {
    let deletedCount = 0;
    let errorCount = 0;
    const deletedFiles = [];
    for (const imgFile of unusedImages) {
      try {
        switch (this.settings.deleteOption) {
          case "permanent":
            await this.app.vault.delete(imgFile, true);
            break;
          case "system-trash":
            await this.app.vault.trash(imgFile, true);
            break;
          case ".trash":
          default:
            await this.app.vault.trash(imgFile, false);
            break;
        }
        deletedCount++;
        deletedFiles.push(imgFile.name);
        console.log(`\u5220\u9664: ${imgFile.path}`);
      } catch (error) {
        console.error(`\u5220\u9664\u5931\u8D25 ${imgFile.path}:`, error);
        errorCount++;
      }
    }
    if (this.settings.showDeleteLogs && deletedFiles.length > 0) {
      const logModal = new import_obsidian2.Modal(this.app);
      logModal.titleEl.setText("\u6E05\u7406\u5B8C\u6210");
      const { contentEl } = logModal;
      contentEl.createEl("p", {
        text: `\u6210\u529F\u5220\u9664 ${deletedCount} \u5F20\u56FE\u7247\uFF0C\u5931\u8D25 ${errorCount} \u5F20`
      });
      const listEl = contentEl.createEl("ul");
      listEl.style.maxHeight = "300px";
      listEl.style.overflow = "auto";
      deletedFiles.forEach((name) => {
        listEl.createEl("li", { text: name });
      });
      const closeBtn = contentEl.createEl("button", { text: "\u5173\u95ED", cls: "mod-cta" });
      closeBtn.addEventListener("click", () => {
        logModal.close();
      });
      logModal.open();
    } else {
      new import_obsidian2.Notice(`\u6E05\u7406\u5B8C\u6210\uFF01\u5220\u9664: ${deletedCount}, \u5931\u8D25: ${errorCount}`);
    }
  }
  getFilenameFromUrl(url) {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      let filename = pathname.split("/").pop();
      try {
        filename = decodeURIComponent(filename);
      } catch (e) {
      }
      const cleanFilename = filename.replace(/[<>:"\/\\|?*]/g, "_");
      return cleanFilename || `image_${Date.now()}.jpg`;
    } catch {
      return `image_${Date.now()}.jpg`;
    }
  }
  getRelativePath(fromFile, toFile) {
    const fromParts = fromFile.split("/");
    const toParts = toFile.split("/");
    fromParts.pop();
    let commonLength = 0;
    while (commonLength < fromParts.length && commonLength < toParts.length && fromParts[commonLength] === toParts[commonLength]) {
      commonLength++;
    }
    const upCount = fromParts.length - commonLength;
    const downParts = toParts.slice(commonLength);
    const result = [];
    for (let i = 0; i < upCount; i++) {
      result.push("..");
    }
    result.push(...downParts);
    return result.join("/");
  }
  onunload() {
    this.hideActionPanel();
    console.log("\u6B63\u5728\u5378\u8F7D\u56FE\u7247\u672C\u5730\u5316\u63D2\u4EF6");
  }
};

module.exports = ImageLocalizerPlugin;

