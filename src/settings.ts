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
        
        // 标题
        containerEl.createEl('h2', { text: '图片本地化设置' });
        
        // 功能说明区域
        const descDiv = containerEl.createDiv('setting-item-description');
        descDiv.style.marginBottom = '20px';
        descDiv.style.lineHeight = '1.6';
        descDiv.innerHTML = `
            <h3>📖 插件简介</h3>
            <p>本插件用于管理 Obsidian 笔记中的图片，支持网络图片本地化、智能重命名、清理未使用图片和检测重复图片。</p>
            
            <h3>🔧 核心功能</h3>
            <p><strong>1. 扫描网络图片</strong></p>
            <ul>
                <li>扫描所有笔记中的网络图片链接（http/https）</li>
                <li>统计网络图片数量和所在文件数</li>
            </ul>
            <p><strong>2. 下载并替换全部</strong></p>
            <ul>
                <li>将网络图片下载到本地附件文件夹</li>
                <li>自动替换笔记中的网络链接为本地路径</li>
                <li>支持跳过已存在的图片，避免重复下载</li>
                <li>下载过程中实时显示进度，防止重复操作</li>
            </ul>
            <p><strong>3. 智能重命名图片</strong></p>
            <ul>
                <li>根据图片在笔记中的位置自动重命名</li>
                <li>支持自定义重命名文件夹（含子文件夹）</li>
                <li>重命名后自动更新所有笔记中的引用链接</li>
                <li>支持 Markdown 图片链接和 Obsidian Wiki 链接格式</li>
            </ul>
            <p><strong>4. 清理未使用图片</strong></p>
            <ul>
                <li>递归扫描附件文件夹及其子文件夹中的所有图片</li>
                <li>对比笔记中的图片引用，找出未被使用的图片</li>
                <li>支持三种删除方式：Obsidian 回收站、系统回收站、永久删除</li>
                <li>可设置排除文件夹，避免误删重要图片</li>
            </ul>
            <p><strong>5. 检测重复图片</strong></p>
            <ul>
                <li>使用 MD5 哈希检测内容相同但文件名不同的图片</li>
                <li>显示重复图片组，标记被引用和未被引用的文件</li>
                <li>只删除未被引用的重复图片，保护已有链接不被破坏</li>
            </ul>
            
            <h3>📝 命名规则</h3>
            <p>智能重命名会根据图片在笔记中的位置生成文件名：</p>
            <table style="width:100%;border-collapse:collapse;margin:8px 0">
                <tr style="border-bottom:1px solid var(--background-modifier-border)">
                    <th style="text-align:left;padding:4px 8px">引用情况</th>
                    <th style="text-align:left;padding:4px 8px">命名格式</th>
                    <th style="text-align:left;padding:4px 8px">示例</th>
                </tr>
                <tr style="border-bottom:1px solid var(--background-modifier-border)">
                    <td style="padding:4px 8px">单文件引用</td>
                    <td style="padding:4px 8px"><code>笔记名_序号.扩展名</code></td>
                    <td style="padding:4px 8px"><code>高数笔记_01.jpg</code></td>
                </tr>
                <tr>
                    <td style="padding:4px 8px">多文件共享</td>
                    <td style="padding:4px 8px"><code>笔记名_序号_s共享数.扩展名</code></td>
                    <td style="padding:4px 8px"><code>高数笔记_02_s3.jpg</code></td>
                </tr>
            </table>
            <ul>
                <li><strong>笔记名</strong>：引用该图片的笔记文件名（不含扩展名）</li>
                <li><strong>序号</strong>：该图片在笔记中出现的顺序（01, 02, 03...）</li>
                <li><strong>s共享数</strong>：被多少个不同笔记引用（仅多文件共享时显示）</li>
            </ul>
            <p>示例：笔记"高数笔记.md"中有3张图片，第2张也被"心得笔记.md"引用：</p>
            <ul>
                <li><code>高数笔记_01.jpg</code> — 只被高数笔记引用</li>
                <li><code>高数笔记_02_s2.jpg</code> — 被高数笔记和心得笔记共同引用</li>
                <li><code>高数笔记_03.jpg</code> — 只被高数笔记引用</li>
            </ul>
            
            <h3>⚠️ 注意事项</h3>
            <ul>
                <li>首次使用重命名或清理功能前，建议备份仓库</li>
                <li>重命名后会自动更新所有笔记中的引用链接</li>
                <li>已下载的图片不会重复下载（需开启"跳过已存在的图片"）</li>
                <li>清理功能默认移动到 Obsidian 回收站，可恢复</li>
                <li>检测重复图片时，被引用的文件不会被删除</li>
            </ul>
        `;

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
        containerEl.createEl('h3', { text: '智能重命名文件夹设置', cls: 'setting-item' });
        
        const renameFoldersDesc = containerEl.createEl('p', { 
            cls: 'setting-item-description',
            text: '添加需要智能重命名的文件夹，可设置是否包含子文件夹。留空则默认使用附件文件夹。'
        });
        renameFoldersDesc.style.marginBottom = '12px';
        
        const renameFoldersContainer = containerEl.createDiv('rename-folders-container');
        renameFoldersContainer.style.marginBottom = '20px';
        
        // 渲染已添加的文件夹列表
        this.renderRenameFoldersList(renameFoldersContainer);
        
        // 添加新文件夹按钮
        const addBtn = containerEl.createEl('button', { text: '+ 添加文件夹' });
        addBtn.style.marginBottom = '20px';
        addBtn.addEventListener('click', () => {
            this.plugin.settings.renameFolders.push({
                path: '',
                includeSubfolders: true
            });
            this.plugin.saveSettings();
            this.renderRenameFoldersList(renameFoldersContainer);
        });

        // 清理功能设置
        containerEl.createEl('h3', { text: '清理未使用图片设置', cls: 'setting-item' });
        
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
            itemDiv.style.display = 'flex';
            itemDiv.style.alignItems = 'center';
            itemDiv.style.gap = '8px';
            itemDiv.style.marginBottom = '8px';
            itemDiv.style.padding = '8px';
            itemDiv.style.border = '1px solid var(--background-modifier-border)';
            itemDiv.style.borderRadius = '4px';
            itemDiv.style.backgroundColor = 'var(--background-primary-alt)';
            
            // 序号
            const indexSpan = itemDiv.createEl('span', { text: `${index + 1}.` });
            indexSpan.style.minWidth = '24px';
            indexSpan.style.fontWeight = 'bold';
            
            // 路径输入框
            const pathInput = itemDiv.createEl('input', {
                type: 'text',
                placeholder: '文件夹路径，如：附件/图片'
            });
            pathInput.style.flex = '1';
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
            subfolderLabel.style.fontSize = '12px';
            subfolderLabel.style.whiteSpace = 'nowrap';
            subfolderLabel.style.cursor = 'pointer';
            subfolderLabel.style.display = 'flex';
            subfolderLabel.style.alignItems = 'center';
            subfolderLabel.style.gap = '4px';
            
            const subfolderToggle = itemDiv.createEl('input', { type: 'checkbox' });
            subfolderToggle.checked = folder.includeSubfolders !== false;
            subfolderToggle.addEventListener('change', async () => {
                this.plugin.settings.renameFolders[index].includeSubfolders = subfolderToggle.checked;
                await this.plugin.saveSettings();
            });
            subfolderLabel.prepend(subfolderToggle);
            
            // 删除按钮
            const deleteBtn = itemDiv.createEl('button', { text: '删除' });
            deleteBtn.style.marginLeft = '4px';
            deleteBtn.addEventListener('click', async () => {
                this.plugin.settings.renameFolders.splice(index, 1);
                await this.plugin.saveSettings();
                this.renderRenameFoldersList(container);
            });
        });
    }
}
