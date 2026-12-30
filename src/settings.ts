import { PluginSettingTab, Setting } from 'obsidian'
import type { App } from 'obsidian'
import type ImageLocalizerPlugin from './main'
import type { DeleteOption } from './types'

export class ImageLocalizerSettingTab extends PluginSettingTab {
    plugin: ImageLocalizerPlugin

    constructor(app: App, plugin: ImageLocalizerPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display() {
        const { containerEl } = this;
        containerEl.empty();
        
        // 功能说明
        const descDiv = containerEl.createDiv('setting-item-description');
        descDiv.setCssStyles({ marginBottom: '20px' });
        descDiv.setCssStyles({ lineHeight: '1.6' });
        descDiv.createEl('p', {
            text: '管理笔记中的图片：扫描并下载网络图片到本地附件，支持智能重命名、清理未使用图片和检测重复图片。'
        });
        descDiv.createEl('p', {
            text: '支持 Markdown 图片链接与 Obsidian Wiki 链接；重命名或清理前建议先备份仓库。详细说明见 README 与 docs/USAGE.md。'
        });

        new Setting(containerEl)
            .setName('图片保存目录')
            .setDesc('下载的图片将保存到该目录下（相对于仓库根目录）')
            .addText(text => text
                .setPlaceholder('assets/images')
                .setValue(this.plugin.settings.imageFolder)
                .onChange(async (value) => {
                    this.plugin.settings.imageFolder = value || 'assets/images';
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('跳过已存在的图片')
            .setDesc('如果本地已存在同名图片，则跳过下载')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.skipExisting)
                .onChange(async (value) => {
                    this.plugin.settings.skipExisting = value;
                    await this.plugin.saveSettings();
                }));
                
        new Setting(containerEl)
            .setName('重命名时包含文件夹名')
            .setDesc('开启后命名格式为：文件夹名_笔记名_序号。关闭则只使用：笔记名_序号')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.includeFolderPath)
                .onChange(async (value) => {
                    this.plugin.settings.includeFolderPath = value;
                    await this.plugin.saveSettings();
                }));

        // 智能重命名文件夹设置
        new Setting(containerEl).setName('智能重命名文件夹').setHeading();
        
        const renameFoldersDesc = containerEl.createEl('p', { 
            cls: 'setting-item-description',
            text: '添加需要智能重命名的文件夹，可设置是否包含子文件夹。留空则默认使用附件文件夹。'
        });
        renameFoldersDesc.setCssStyles({ marginBottom: '12px' });
        
        const renameFoldersContainer = containerEl.createDiv('rename-folders-container');
        renameFoldersContainer.setCssStyles({ marginBottom: '20px' });
        
        // 渲染已添加的文件夹列表
        this.renderRenameFoldersList(renameFoldersContainer);
        
        // 添加新文件夹按钮
        const addBtn = containerEl.createEl('button', { text: '+ 添加文件夹' });
        addBtn.setCssStyles({ marginBottom: '20px' });
        addBtn.addEventListener('click', () => {
            this.plugin.settings.renameFolders.push({
                path: '',
                includeSubfolders: true
            });
            this.plugin.saveSettings();
            this.renderRenameFoldersList(renameFoldersContainer);
        });

        // 清理功能设置
        new Setting(containerEl).setName('清理未使用图片').setHeading();
        
        new Setting(containerEl)
            .setName('删除方式')
            .setDesc('选择未使用图片的删除方式')
            .addDropdown(dropdown => dropdown
                .addOption('.trash', '移动到 Obsidian 回收站（推荐）')
                .addOption('system-trash', '移动到系统回收站')
                .addOption('permanent', '永久删除（不可恢复）')
                .setValue(this.plugin.settings.deleteOption)
                .onChange(async (value) => {
                    this.plugin.settings.deleteOption = value as DeleteOption;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('排除文件夹')
            .setDesc('不需要清理的文件夹完整路径，多个路径用逗号分隔。例如：附件/重要图片, 附件/头像')
            .addTextArea(text => text
                .setValue(this.plugin.settings.excludedFolders)
                .onChange(async (value) => {
                    this.plugin.settings.excludedFolders = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('显示删除日志')
            .setDesc('清理完成后显示删除的文件列表')
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.showDeleteLogs)
                .onChange(async (value) => {
                    this.plugin.settings.showDeleteLogs = value;
                    await this.plugin.saveSettings();
                }));
    }
    
    renderRenameFoldersList(container: HTMLElement) {
        container.empty();
        
        if (!this.plugin.settings.renameFolders || this.plugin.settings.renameFolders.length === 0) {
            container.createEl('p', { 
                text: '当前未添加任何文件夹，将默认使用附件文件夹',
                cls: 'setting-item-description'
            });
            return;
        }
        
        const folders = this.plugin.settings.renameFolders;
        
        folders.forEach((folder, index) => {
            const itemDiv = container.createDiv('rename-folder-item');
            itemDiv.setCssStyles({ display: 'flex' });
            itemDiv.setCssStyles({ alignItems: 'center' });
            itemDiv.setCssStyles({ gap: '8px' });
            itemDiv.setCssStyles({ marginBottom: '8px' });
            itemDiv.setCssStyles({ padding: '8px' });
            itemDiv.setCssStyles({ border: '1px solid var(--background-modifier-border)' });
            itemDiv.setCssStyles({ borderRadius: '4px' });
            itemDiv.setCssStyles({ backgroundColor: 'var(--background-primary-alt)' });
            
            // 序号
            const indexSpan = itemDiv.createEl('span', { text: `${index + 1}.` });
            indexSpan.setCssStyles({ minWidth: '24px' });
            indexSpan.setCssStyles({ fontWeight: 'bold' });
            
            // 路径输入框
            const pathInput = itemDiv.createEl('input', {
                type: 'text',
                placeholder: '文件夹路径，如：附件/图片'
            });
            pathInput.setCssStyles({ flex: '1' });
            pathInput.value = folder.path || '';
            pathInput.addEventListener('change', async () => {
                this.plugin.settings.renameFolders[index].path = pathInput.value.trim();
                await this.plugin.saveSettings();
            });
            
            // 包含子文件夹开关
            const subfolderLabel = itemDiv.createEl('label', { 
                text: '包含子文件夹',
                cls: 'setting-item-description'
            });
            subfolderLabel.setCssStyles({ fontSize: '12px' });
            subfolderLabel.setCssStyles({ whiteSpace: 'nowrap' });
            subfolderLabel.setCssStyles({ cursor: 'pointer' });
            subfolderLabel.setCssStyles({ display: 'flex' });
            subfolderLabel.setCssStyles({ alignItems: 'center' });
            subfolderLabel.setCssStyles({ gap: '4px' });
            
            const subfolderToggle = itemDiv.createEl('input', { type: 'checkbox' });
            subfolderToggle.checked = folder.includeSubfolders !== false;
            subfolderToggle.addEventListener('change', async () => {
                this.plugin.settings.renameFolders[index].includeSubfolders = subfolderToggle.checked;
                await this.plugin.saveSettings();
            });
            subfolderLabel.prepend(subfolderToggle);
            
            // 删除按钮
            const deleteBtn = itemDiv.createEl('button', { text: '删除' });
            deleteBtn.setCssStyles({ marginLeft: '4px' });
            deleteBtn.addEventListener('click', async () => {
                this.plugin.settings.renameFolders.splice(index, 1);
                await this.plugin.saveSettings();
                this.renderRenameFoldersList(container);
            });
        });
    }
}
