import { Plugin, Modal, Setting, Notice, TFolder, TFile } from 'obsidian'
import type { App } from 'obsidian'
import * as https from 'https'
import * as http from 'http'
import * as crypto from 'crypto'
import * as fs from 'fs'
import { ImageLocalizerSettingTab } from './settings'
import { DEFAULT_SETTINGS } from './types'
import type { ImageLocalizerSettings, RemoteImage, DuplicateGroup } from './types'

export default class ImageLocalizerPlugin extends Plugin {
    settings: ImageLocalizerSettings = DEFAULT_SETTINGS
    actionPanel: HTMLElement | null = null
    actionPanelClickOutsideHandler: ((e: MouseEvent) => void) | null = null
    isDownloading = false


    async onload() {
        console.log('正在加载图片本地化插件...');
        
        await this.loadSettings();

        // 添加左侧边栏图标 - 点击弹出浮动面板
        this.actionPanel = null;
        this.actionPanelClickOutsideHandler = null;
        
        this.addRibbonIcon('image-file', '图片本地化', (evt) => {
            this.toggleActionPanel(evt);
        });

        // 添加命令
        this.addCommand({
            id: 'open-image-localizer',
            name: '打开图片本地化面板',
            callback: () => {
                this.showActionPanel(null);
            }
        });

        // 添加设置页
        this.addSettingTab(new ImageLocalizerSettingTab(this.app, this));

        console.log('图片本地化插件加载成功');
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

        const panel = document.body.createDiv({ cls: 'image-localizer-action-panel' });

        if (evt) {
            const ribbonEl = evt.currentTarget || evt.target;
            const rect = ribbonEl.getBoundingClientRect();
            panel.style.top = (rect.bottom + 4) + 'px';
            panel.style.left = rect.left + 'px';
        } else {
            panel.style.top = '80px';
            panel.style.left = '60px';
        }

        const header = panel.createDiv({ cls: 'image-localizer-panel-header' });
        header.createEl('span', { text: '🖼️ 图片本地化', cls: 'image-localizer-panel-title' });

        const actions = panel.createDiv({ cls: 'image-localizer-panel-actions' });

        const addAction = (icon, title, desc, onClick, disabled = false) => {
            const item = actions.createDiv({
                cls: 'image-localizer-panel-item' + (disabled ? ' image-localizer-action-disabled' : '')
            });
            item.createEl('span', { text: icon, cls: 'image-localizer-panel-item-icon' });
            const info = item.createDiv({ cls: 'image-localizer-panel-item-info' });
            info.createEl('div', { text: title, cls: 'image-localizer-panel-item-title' });
            info.createEl('div', { text: desc, cls: 'image-localizer-panel-item-desc' });
            if (!disabled) {
                item.addEventListener('click', (e) => {
                    e.stopPropagation();
                    onClick();
                });
            }
        };

        addAction('🔍', '扫描网络图片', '扫描笔记中的网络图片链接', async () => {
            const result = await this.scanRemoteImages();
            new Notice(`扫描完成：发现 ${result.totalImages} 张网络图片，分布在 ${result.totalFiles} 个文件中`);
        });

        addAction('📥', '下载并替换全部', '下载网络图片到本地并替换链接', async () => {
            if (this.isDownloading) {
                new Notice('下载正在进行中，请稍候...');
                return;
            }
            this.isDownloading = true;
            try {
                await this.downloadAndReplaceImages();
            } finally {
                this.isDownloading = false;
            }
        }, this.isDownloading);

        const divider1 = actions.createDiv({ cls: 'image-localizer-panel-divider' });

        addAction('✏️', '智能重命名图片', '根据笔记位置自动重命名图片', async () => {
            await this.smartRenameImages();
        });

        addAction('🧹', '清理未使用图片', '删除未被引用的本地图片', async () => {
            await this.clearUnusedImages();
        });

        addAction('🔍', '检测重复图片', '查找内容相同但文件名不同的图片', async () => {
            await this.detectDuplicateImages();
        });

        const divider2 = actions.createDiv({ cls: 'image-localizer-panel-divider' });

        addAction('🔗', 'Markdown链接转Wiki链接', '将标准Markdown内部链接转换为Obsidian Wiki链接', async () => {
            this.hideActionPanel();
            await this.convertMarkdownLinksToWiki();
        });

        addAction('⚙️', '打开插件设置', '配置图片保存目录、删除方式等', () => {
            this.hideActionPanel();
            const appSettings = (this.app as any).setting;
            appSettings.open();
            appSettings.openTabById('image-localizer');
        });

        this.actionPanel = panel;

        this.actionPanelClickOutsideHandler = (e) => {
            if (panel && !panel.contains(e.target as Node)) {
                this.hideActionPanel();
            }
        };

        setTimeout(() => {
            document.addEventListener('click', this.actionPanelClickOutsideHandler);
        }, 100);
    }

    hideActionPanel() {
        if (this.actionPanel) {
            this.actionPanel.remove();
            this.actionPanel = null;
        }
        if (this.actionPanelClickOutsideHandler) {
            document.removeEventListener('click', this.actionPanelClickOutsideHandler);
            this.actionPanelClickOutsideHandler = null;
        }
    }

    getDeleteOptionText() {
        const options = {
            '.trash': 'Obsidian回收站',
            'system-trash': '系统回收站',
            'permanent': '永久删除'
        };
        return options[this.settings.deleteOption] || 'Obsidian回收站';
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
                console.error(`读取文件 ${file.path} 时出错:`, error);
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
    async downloadImage(url: string): Promise<Buffer> {
        return new Promise<Buffer>((resolve, reject) => {
            const client = url.startsWith('https:') ? https : http;
            
            const options = {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            };
            
            const request = client.get(url, options, (response) => {
                // 处理重定向
                if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
                    this.downloadImage(response.headers.location).then(resolve).catch(reject);
                    return;
                }
                
                if (response.statusCode !== 200) {
                    reject(new Error(`HTTP ${response.statusCode}`));
                    return;
                }
                
                const chunks: Buffer[] = [];
                response.on('data', (chunk) => chunks.push(chunk));
                response.on('end', () => {
                    const buffer = Buffer.concat(chunks);
                    resolve(buffer);
                });
            });
            
            request.on('error', (error) => {
                reject(error);
            });
            
            request.setTimeout(30000, () => {
                request.destroy();
                reject(new Error('请求超时'));
            });
        });
    }

    async downloadAndReplaceImages() {
        const files = this.app.vault.getMarkdownFiles();
        let downloadedCount = 0;
        let skippedCount = 0;
        let errorCount = 0;
        const failedImages = [];

        // 创建图片目录
        const imageFolderPath = this.settings.imageFolder;
        try {
            await this.app.vault.createFolder(imageFolderPath);
        } catch (e) {
            // 文件夹可能已存在
        }

        // 计算总任务数
        let totalTasks = 0;
        let completedTasks = 0;
        for (const file of files) {
            try {
                const content = await this.app.vault.read(file);
                const remoteImages = this.extractRemoteImages(content);
                totalTasks += remoteImages.length;
            } catch (e) {}
        }

        // 使用 Notice 显示进度
        let progressNotice = null;
        const updateProgress = () => {
            const percent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
            const msg = `📥 下载进度: ${completedTasks}/${totalTasks} (${percent}%) | 成功: ${downloadedCount}, 跳过: ${skippedCount}, 失败: ${errorCount}`;
            if (progressNotice) {
                progressNotice.setMessage(msg);
            } else {
                progressNotice = new Notice(msg, 0);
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
                        
                        // 检查是否已存在
                        if (this.settings.skipExisting) {
                            const existingFile = this.app.vault.getAbstractFileByPath(localPath);
                            if (existingFile) {
                                skippedCount++;
                                completedTasks++;
                                updateProgress();
                                // 替换链接
                                const relativePath = this.getRelativePath(file.path, localPath);
                                newContent = newContent.replace(image.fullMatch, `![${image.alt}](${relativePath})`);
                                fileModified = true;
                                continue;
                            }
                        }

                        // 下载图片
                        const buffer = await this.downloadImage(image.url);
                        
                        // 转换为 ArrayBuffer
                        const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
                        
                        await this.app.vault.createBinary(localPath, arrayBuffer);
                        
                        // 替换链接
                        const relativePath = this.getRelativePath(file.path, localPath);
                        newContent = newContent.replace(image.fullMatch, `![${image.alt}](${relativePath})`);
                        
                        downloadedCount++;
                        fileModified = true;
                    } catch (error) {
                        console.error(`下载失败 ${image.url}:`, error);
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

                // 保存修改后的文件
                if (fileModified) {
                    await this.app.vault.modify(file, newContent);
                }
            } catch (error) {
                console.error(`处理文件 ${file.path} 时出错:`, error);
            }
        }

        // 关闭进度 Notice
        if (progressNotice) {
            progressNotice.hide();
        }

        // 显示失败详情
        if (failedImages.length > 0) {
            console.log('=== 下载失败的图片 ===');
            failedImages.forEach((item, index) => {
                console.log(`${index + 1}. URL: ${item.url}`);
                console.log(`   文件: ${item.file}`);
                console.log(`   错误: ${item.error}`);
            });
            
            // 创建失败日志文件
            const logContent = failedImages.map((item, index) => 
                `${index + 1}. URL: ${item.url}\n   文件: ${item.file}\n   错误: ${item.error}`
            ).join('\n\n');
            
            try {
                await this.app.vault.create('图片下载失败日志.md', `# 图片下载失败日志\n\n${logContent}`);
            } catch (e) {
                // 文件可能已存在，尝试修改
                const existingFile = this.app.vault.getAbstractFileByPath('图片下载失败日志.md');
                if (existingFile instanceof TFile) {
                    await this.app.vault.modify(existingFile, `# 图片下载失败日志\n\n${logContent}`);
                }
            }
        }

        new Notice(`📥 下载完成！成功: ${downloadedCount}, 跳过: ${skippedCount}, 失败: ${errorCount}`);
    }

    // 检测重复图片（相同内容不同文件名）
    async detectDuplicateImages() {
        const imageFolderPath = this.settings.imageFolder;
        const imageFolder = this.app.vault.getAbstractFileByPath(imageFolderPath);
        
        if (!imageFolder || !(imageFolder instanceof TFolder)) {
            new Notice('图片目录不存在！');
            return;
        }
        
        new Notice('正在扫描重复图片...');
        
        // 收集所有图片文件（包括子文件夹）
        const allImageFiles = this.getAllImageFiles(imageFolder);
        
        if (allImageFiles.length === 0) {
            new Notice('没有找到图片文件！');
            return;
        }
        
        // 计算每个图片的哈希值
        const hashMap = new Map();
        const vaultPath = (this.app.vault.adapter as any).basePath as string;
        
        for (const imgFile of allImageFiles) {
            try {
                const fullPath = `${vaultPath}/${imgFile.path}`;
                const hash = await this.computeFileHash(fullPath);
                
                if (!hashMap.has(hash)) {
                    hashMap.set(hash, []);
                }
                hashMap.get(hash).push(imgFile);
            } catch (error) {
                console.error(`计算哈希失败 ${imgFile.path}:`, error);
            }
        }
        
        // 找出重复的图片组
        const duplicateGroups = [];
        for (const [hash, files] of hashMap.entries()) {
            if (files.length > 1) {
                duplicateGroups.push(files);
            }
        }
        
        if (duplicateGroups.length === 0) {
            new Notice('没有发现重复图片！');
            return;
        }
        
        // 显示重复图片对话框
        await this.showDuplicateImagesModal(duplicateGroups);
    }
    
    // 递归获取所有图片文件
    getAllImageFiles(folder) {
        const files = [];
        for (const child of folder.children) {
            if (child instanceof TFile && this.isImageFile(child.name)) {
                files.push(child);
            } else if (child instanceof TFolder) {
                files.push(...this.getAllImageFiles(child));
            }
        }
        return files;
    }
    
    // 计算文件哈希
    async computeFileHash(filePath) {
        return new Promise((resolve, reject) => {
            const hash = crypto.createHash('md5');
            const stream = fs.createReadStream(filePath);
            
            stream.on('error', reject);
            stream.on('data', chunk => hash.update(chunk));
            stream.on('end', () => resolve(hash.digest('hex')));
        });
    }
    
    // 显示重复图片对话框
    async showDuplicateImagesModal(duplicateGroups: DuplicateGroup[]) {
        const modal = new Modal(this.app);
        modal.titleEl.setText('检测到重复图片');
        
        const { contentEl } = modal;
        contentEl.createEl('p', { 
            text: `发现 ${duplicateGroups.length} 组重复图片，每组保留一个，删除其余未引用的图片。`,
            cls: 'setting-item-description'
        });
        
        // 获取所有被引用的图片名
        const referencedImages = await this.getAllReferencedImageNames();
        
        const groupsContainer = contentEl.createDiv('duplicate-groups');
        groupsContainer.style.maxHeight = '400px';
        groupsContainer.style.overflow = 'auto';
        
        const filesToDelete = [];
        
        duplicateGroups.forEach((group, groupIndex) => {
            const groupDiv = groupsContainer.createDiv('duplicate-group');
            groupDiv.style.marginBottom = '16px';
            groupDiv.style.padding = '12px';
            groupDiv.style.border = '1px solid var(--background-modifier-border)';
            groupDiv.style.borderRadius = '4px';
            
            groupDiv.createEl('h4', { text: `重复组 ${groupIndex + 1} (${group.length} 个文件)` });
            
            // 找出被引用的文件和未被引用的文件
            const referencedFiles = group.filter(f => referencedImages.has(f.name));
            const unreferencedFiles = group.filter(f => !referencedImages.has(f.name));
            
            // 优先保留被引用的文件，如果没有被引用的则保留第一个
            const keepFile = referencedFiles.length > 0 ? referencedFiles[0] : group[0];
            
            const listEl = groupDiv.createEl('ul');
            group.forEach(file => {
                const li = listEl.createEl('li');
                li.style.display = 'flex';
                li.style.alignItems = 'center';
                li.style.gap = '8px';
                li.style.marginBottom = '4px';
                
                const isKeep = file === keepFile;
                const isReferenced = referencedImages.has(file.name);
                
                if (isKeep) {
                    li.createEl('span', { text: '✅ 保留', cls: 'setting-item-description' });
                } else if (isReferenced) {
                    // 被引用但不是保留的文件：需要更新引用
                    li.createEl('span', { text: '⚠️ 保留(被引用)', cls: 'setting-item-description' });
                    li.style.color = 'var(--text-accent)';
                } else {
                    li.createEl('span', { text: '❌ 删除', cls: 'setting-item-description' });
                    filesToDelete.push(file);
                }
                
                li.createEl('span', { text: file.name });
                
                if (isReferenced) {
                    const badge = li.createEl('span', { text: '已引用', cls: 'setting-item-description' });
                    badge.style.color = 'var(--text-accent)';
                    badge.style.fontSize = '11px';
                }
            });
            
            // 如果有多个被引用的文件，显示警告
            if (referencedFiles.length > 1) {
                const warningEl = groupDiv.createEl('p', { 
                    text: `⚠️ 注意：该组有 ${referencedFiles.length} 个文件被引用，将保留所有被引用的文件，只删除未被引用的文件。`,
                    cls: 'setting-item-description'
                });
                warningEl.style.color = 'var(--text-accent)';
                warningEl.style.marginTop = '8px';
            }
        });
        
        const btnContainer = contentEl.createDiv('button-container');
        btnContainer.style.marginTop = '16px';
        
        const cancelBtn = btnContainer.createEl('button', { text: '取消' });
        cancelBtn.addEventListener('click', () => {
            modal.close();
        });
        
        if (filesToDelete.length > 0) {
            const confirmBtn = btnContainer.createEl('button', { 
                text: `删除 ${filesToDelete.length} 个未引用重复图片`,
                cls: 'mod-warning'
            });
            confirmBtn.style.marginLeft = '10px';
            confirmBtn.addEventListener('click', async () => {
                modal.close();
                await this.deleteUnusedImages(filesToDelete);
            });
        }
        
        modal.open();
    }
    
    // 获取所有被引用的图片名
    async getAllReferencedImageNames() {
        const referencedImages = new Set();
        const markdownFiles = this.app.vault.getMarkdownFiles();
        
        for (const mdFile of markdownFiles) {
            try {
                const content = await this.app.vault.cachedRead(mdFile);
                
                // 匹配标准 Markdown 图片链接
                const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
                let match;
                while ((match = imgRegex.exec(content)) !== null) {
                    const imgPath = match[2];
                    if (imgPath.startsWith('http')) continue;
                    let imgName = imgPath.split('/').pop();
                    try { imgName = decodeURIComponent(imgName); } catch (e) {}
                    referencedImages.add(imgName);
                }
                
                // 匹配 Wiki 链接格式
                const wikiRegex = /!\[\[([^\]|\]]+)(?:\|[^\]]*)?\]\]/g;
                let wikiMatch;
                while ((wikiMatch = wikiRegex.exec(content)) !== null) {
                    let imgName = wikiMatch[1].split('/').pop();
                    try { imgName = decodeURIComponent(imgName); } catch (e) {}
                    referencedImages.add(imgName);
                }
                
                // 匹配 HTML img 标签
                const htmlImgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
                let htmlMatch;
                while ((htmlMatch = htmlImgRegex.exec(content)) !== null) {
                    let imgName = htmlMatch[1].split('/').pop();
                    try { imgName = decodeURIComponent(imgName); } catch (e) {}
                    referencedImages.add(imgName);
                }
            } catch (error) {
                console.error(`读取文件 ${mdFile.path} 时出错:`, error);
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

        new Notice('开始转换Markdown内部链接为Wiki链接...');

        for (const file of files) {
            try {
                const content = await this.app.vault.read(file);
                let newContent = content;
                let fileModified = false;

                // 保护代码块和行内代码，避免误转换
                const codeBlocks = [];
                const inlineCodes = [];

                // 保护围栏代码块
                newContent = newContent.replace(/```[\s\S]*?```/g, (match) => {
                    codeBlocks.push(match);
                    return `%%CODE_BLOCK_${codeBlocks.length - 1}%%`;
                });

                // 保护行内代码
                newContent = newContent.replace(/`[^`]+`/g, (match) => {
                    inlineCodes.push(match);
                    return `%%INLINE_CODE_${inlineCodes.length - 1}%%`;
                });

                // 转换图片链接: ![alt](local path) → ![[path|alt]] 或 ![[path]]
                const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
                newContent = newContent.replace(imgRegex, (match, alt, path) => {
                    // 跳过外部URL
                    if (/^(https?:\/\/|ftp:\/\/)/.test(path)) return match;
                    // 跳过锚点链接和邮件链接
                    if (path.startsWith('#') || path.startsWith('mailto:')) return match;

                    fileModified = true;
                    convertedLinks++;

                    let decodedPath = path;
                    try { decodedPath = decodeURIComponent(path); } catch(e) {}

                    if (alt) {
                        return `![[${decodedPath}|${alt}]]`;
                    }
                    return `![[${decodedPath}]]`;
                });

                // 转换文本链接: [display](local path) → [[path|display]] 或 [[path]]
                // 使用负向后瞻跳过图片链接（前面有!的情况）
                const linkRegex = /(?<!!)\[([^\]]*)\]\(([^)]+)\)/g;
                newContent = newContent.replace(linkRegex, (match, display, path) => {
                    // 跳过外部URL
                    if (/^(https?:\/\/|ftp:\/\/)/.test(path)) return match;
                    // 跳过锚点链接和邮件链接
                    if (path.startsWith('#') || path.startsWith('mailto:')) return path.startsWith('#') && !display ? match : match;

                    fileModified = true;
                    convertedLinks++;

                    let decodedPath = path;
                    try { decodedPath = decodeURIComponent(path); } catch(e) {}

                    // 移除.md扩展名，使Wiki链接更简洁
                    const pathWithoutExt = decodedPath.replace(/\.md$/i, '');
                    const basename = pathWithoutExt.split('/').pop();

                    if (display && display !== basename) {
                        return `[[${pathWithoutExt}|${display}]]`;
                    }
                    return `[[${pathWithoutExt}]]`;
                });

                // 恢复代码块和行内代码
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
                console.error(`转换文件 ${file.path} 时出错:`, error);
                errorCount++;
            }
        }

        new Notice(`转换完成！转换了 ${convertedLinks} 个链接，涉及 ${convertedFiles} 个文件，失败 ${errorCount} 个`);
    }

    // 智能重命名：根据图片在笔记中的位置命名
    async smartRenameImages() {
        let targetFolders = [];
        
        // 获取配置的文件夹列表
        const renameFolders = this.settings.renameFolders || [];
        
        if (renameFolders.length === 0) {
            // 默认使用附件文件夹
            const imageFolderPath = this.settings.imageFolder;
            const imageFolder = this.app.vault.getAbstractFileByPath(imageFolderPath);
            if (!imageFolder || !(imageFolder instanceof TFolder)) {
                new Notice('图片目录不存在！');
                return;
            }
            targetFolders.push(imageFolder);
        } else {
            // 使用配置的文件夹列表
            for (const config of renameFolders) {
                if (!config.path) continue;
                
                const folder = this.app.vault.getAbstractFileByPath(config.path);
                if (!folder || !(folder instanceof TFolder)) {
                    console.warn(`文件夹不存在: ${config.path}`);
                    continue;
                }
                
                targetFolders.push(folder);
                
                // 如果包含子文件夹，递归添加
                if (config.includeSubfolders !== false) {
                    const subfolders = this.getAllSubfolders(folder);
                    // 排除已添加的（第一个是folder本身）
                    targetFolders.push(...subfolders.slice(1));
                }
            }
        }
        
        if (targetFolders.length === 0) {
            new Notice('没有有效的目标文件夹！');
            return;
        }
        
        let renamedCount = 0;
        let skippedCount = 0;
        let errorCount = 0;
        
        new Notice('开始智能重命名图片...');
        
        // 获取所有Markdown文件
        const markdownFiles = this.app.vault.getMarkdownFiles();
        
        // 建立图片引用映射：文件名 -> { 文件路径, 上下文信息 }
        const imageContextMap = new Map();
        
        // 调试：记录扫描到的目标文件夹
        console.log('目标文件夹:', targetFolders.map(f => f.path));
        
        for (const mdFile of markdownFiles) {
            try {
                const content = await this.app.vault.read(mdFile);
                const lines = content.split('\n');
                
                // 按文件记录图片序号
                let fileImageIndex = 0;
                
                // 查找图片引用 - 使用正则匹配一行中的所有图片
                for (let i = 0; i < lines.length; i++) {
                    const line = lines[i];
                    
                    // 匹配标准 Markdown 图片链接: ![alt](path)
                    const imgRegexGlobal = /!\[([^\]]*)\]\(([^)]+)\)/g;
                    let imgMatch;
                    
                    while ((imgMatch = imgRegexGlobal.exec(line)) !== null) {
                        const imgPath = imgMatch[2];
                        // 统一使用正斜杠处理路径
                        const normalizedPath = imgPath.replace(/\\/g, '/');
                        let imgName = normalizedPath.split('/').pop();
                        
                        // 解码URL编码的文件名（如 %20 -> 空格）
                        try {
                            imgName = decodeURIComponent(imgName);
                        } catch (e) {
                            // 解码失败则保持原样
                        }
                        
                        // 只处理本地图片
                        if (imgPath.startsWith('http')) continue;
                        
                        // 增加该文件的图片序号
                        fileImageIndex++;
                        
                        // 调试：记录找到的图片引用
                        if (imgName.length > 20) {
                            console.log(`笔记 ${mdFile.path} 引用图片: ${imgName} (序号: ${fileImageIndex})`);
                        }
                        
                        // 获取上下文信息（包含序号和引用文件）
                        const context = this.getImageContext(null, i, mdFile, fileImageIndex);
                        
                        if (!imageContextMap.has(imgName)) {
                            imageContextMap.set(imgName, []);
                        }
                        imageContextMap.get(imgName).push(context);
                    }
                    
                    // 匹配 Obsidian Wiki 链接格式: ![[图片名]] 或 ![[路径/图片名|显示文本]]
                    const wikiRegexGlobal = /!\[\[([^\]|\]]+)(?:\|[^\]]*)?\]\]/g;
                    let wikiMatch;
                    
                    while ((wikiMatch = wikiRegexGlobal.exec(line)) !== null) {
                        const wikiPath = wikiMatch[1];
                        // 统一使用正斜杠处理路径
                        const normalizedPath = wikiPath.replace(/\\/g, '/');
                        let imgName = normalizedPath.split('/').pop();
                        
                        // 解码URL编码的文件名
                        try {
                            imgName = decodeURIComponent(imgName);
                        } catch (e) {
                            // 解码失败则保持原样
                        }
                        
                        // 增加该文件的图片序号
                        fileImageIndex++;
                        
                        // 调试：记录找到的 wiki 链接图片引用
                        if (imgName.length > 20) {
                            console.log(`笔记 ${mdFile.path} 引用图片(Wiki): ${imgName} (序号: ${fileImageIndex})`);
                        }
                        
                        // 获取上下文信息（包含序号和引用文件）
                        const context = this.getImageContext(null, i, mdFile, fileImageIndex);
                        
                        if (!imageContextMap.has(imgName)) {
                            imageContextMap.set(imgName, []);
                        }
                        imageContextMap.get(imgName).push(context);
                    }
                }
            } catch (error) {
                console.error(`读取文件 ${mdFile.path} 时出错:`, error);
            }
        }
        
        // 收集所有目标文件夹中的图片文件
        let allImageFiles = [];
        for (const folder of targetFolders) {
            const imageFiles = folder.children.filter(f => f instanceof TFile && this.isImageFile(f.name));
            allImageFiles = allImageFiles.concat(imageFiles);
        }
        
        // 调试：记录找到的图片文件和引用映射
        console.log('找到的图片文件:', allImageFiles.map(f => f.name));
        console.log('引用映射的keys:', Array.from(imageContextMap.keys()));
        
        for (const imgFile of allImageFiles) {
            const oldName = imgFile.name;
            const ext = oldName.split('.').pop();
            const baseName = oldName.slice(0, -(ext.length + 1));
            
            // 获取上下文信息 - 尝试精确匹配，如果不成功则尝试大小写不敏感匹配
            let contexts = imageContextMap.get(oldName);
            
            // 如果精确匹配失败，尝试大小写不敏感匹配（Windows文件系统不区分大小写）
            if (!contexts || contexts.length === 0) {
                for (const [key, value] of imageContextMap.entries()) {
                    if (key.toLowerCase() === oldName.toLowerCase()) {
                        contexts = value;
                        console.log(`大小写不敏感匹配: ${oldName} -> ${key}`);
                        break;
                    }
                }
            }
            
            if (!contexts || contexts.length === 0) {
                console.log(`跳过: ${oldName} - 未在笔记中找到引用`);
                skippedCount++;
                continue;
            }
            
            // 使用第一个上下文生成新名字
            const context = contexts[0];
            
            // 计算共享数：统计有多少个不同的文件引用了该图片
            const referencingFiles = new Set(contexts.map(c => c.fileName));
            const shareCount = referencingFiles.size;
            
            let newName = this.generateNameFromContext(context, ext, shareCount);
            
            // 如果新名字和旧名字相同，跳过
            if (newName === oldName) {
                console.log(`跳过: ${oldName} - 新名字与旧名字相同: ${newName}`);
                skippedCount++;
                continue;
            }
            
            // 确保文件名唯一
            let uniqueName = newName;
            let counter = 1;
            const imgFolderPath = imgFile.parent ? imgFile.parent.path : this.settings.imageFolder;
            while (this.app.vault.getAbstractFileByPath(`${imgFolderPath}/${uniqueName}`) && uniqueName !== oldName) {
                // 检查新名字是否已包含 _数字 后缀，避免重复添加
                const nameWithoutExt = newName.slice(0, -(ext.length + 1));
                // 移除末尾可能存在的 _数字 后缀，然后重新添加
                const baseName = nameWithoutExt.replace(/_\d{2,}$/, '');
                uniqueName = `${baseName}_${String(counter).padStart(2, '0')}.${ext}`;
                counter++;
            }
            
            // 如果最终名字和旧名字相同，跳过
            if (uniqueName === oldName) {
                console.log(`跳过: ${oldName} - 唯一性检查后与旧名字相同`);
                skippedCount++;
                continue;
            }
            
            try {
                // 重命名文件
                await this.app.vault.rename(imgFile, `${imgFolderPath}/${uniqueName}`);
                
                // 更新所有引用
                await this.updateImageReferences(oldName, uniqueName);
                
                renamedCount++;
                console.log(`重命名: ${oldName} -> ${uniqueName}`);
            } catch (error) {
                console.error(`重命名失败 ${oldName}:`, error);
                errorCount++;
            }
        }
        
        new Notice(`智能重命名完成！成功: ${renamedCount}, 跳过: ${skippedCount}, 失败: ${errorCount}`);
    }
    
    // 判断是否为图片文件
    isImageFile(filename) {
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'ico'];
        const ext = filename.split('.').pop().toLowerCase();
        return imageExtensions.includes(ext);
    }
    
    // 递归获取文件夹及其所有子文件夹
    getAllSubfolders(folder) {
        const folders = [folder];
        for (const child of folder.children) {
            if (child instanceof TFolder) {
                folders.push(...this.getAllSubfolders(child));
            }
        }
        return folders;
    }
    
    // 判断是否需要重命名的文件名
    shouldRename(name) {
        // 如果包含中文，不需要重命名
        if (/[\u4e00-\u9fa5]/.test(name)) {
            return false;
        }
        
        // 纯数字（如 20200806194529815）
        if (/^\d+$/.test(name)) {
            return true;
        }
        
        // 日期格式（如 2026-03-02_19-14-37）
        if (/^\d{4}[-_]\d{2}[-_]\d{2}[-_]\d{2}[-_]\d{2}[-_]\d{2}$/.test(name)) {
            return true;
        }
        
        // Pasted image + 数字（如 Pasted image 20260427223021）
        if (/^Pasted\s+image\s+\d+$/i.test(name)) {
            return true;
        }
        
        // 纯哈希值（32位或64位十六进制）
        if (/^[a-f0-9]{32,64}$/i.test(name)) {
            return true;
        }
        
        // 数字+英文混合的长串（如 20200806194513431-20230310121503147）
        if (/^\d[\d\-]{10,}$/.test(name)) {
            return true;
        }
        
        return false;
    }
    
    // 获取图片的上下文信息
    getImageContext(headings, lineIndex, mdFile, imageIndex) {
        const context = {
            fileName: mdFile.basename,
            folderPath: mdFile.parent ? mdFile.parent.path : '',
            imageIndex: imageIndex || 1  // 图片在文件中的序号
        };
        
        return context;
    }
    
    // 根据上下文生成文件名：文件名_序号.扩展名 或 文件名_序号_s共享数.扩展名
    generateNameFromContext(context, ext, shareCount) {
        // 添加文件名
        const fileName = this.sanitizeFileName(context.fileName);
        
        // 添加序号（两位数，如 01, 02）
        const indexStr = String(context.imageIndex || 1).padStart(2, '0');
        
        // 如果被多个文件共享，添加 s 后缀
        if (shareCount > 1) {
            return `${fileName}_${indexStr}_s${shareCount}.${ext}`;
        }
        
        return `${fileName}_${indexStr}.${ext}`;
    }
    
    // 清理文件名中的非法字符
    sanitizeFileName(name) {
        return name
            .replace(/[<>:"\/\\|?*]/g, '_')   // Windows非法字符
            .replace(/[()]/g, '')               // 移除英文括号
            .replace(/[（）]/g, '')              // 移除中文括号
            .replace(/\s+/g, '_')               // 空格转下划线
            .replace(/_+/g, '_')                // 多个下划线合并
            .replace(/^[_.]+/g, '')             // 移除首部下划线
            .substring(0, 50);
    }
    
    async updateImageReferences(oldName, newName) {
        const markdownFiles = this.app.vault.getMarkdownFiles();
        
        // 生成URL编码版本的旧文件名（用于匹配编码后的链接）
        const encodedOldName = encodeURIComponent(oldName).replace(/%2F/g, '/');
        const encodedNewName = encodeURIComponent(newName).replace(/%2F/g, '/');
        
        // 生成大小写变体（用于处理扩展名大小写不一致的情况，如 .jpg vs .JPG）
        const lowerOldName = oldName.toLowerCase();
        const upperOldName = oldName.toUpperCase();
        const lowerNewName = newName.toLowerCase();
        const upperNewName = newName.toUpperCase();
        
        for (const mdFile of markdownFiles) {
            try {
                const content = await this.app.vault.read(mdFile);
                let newContent = content;
                let modified = false;
                
                // 替换未编码的文件名（精确匹配）
                if (newContent.includes(oldName)) {
                    newContent = newContent.split(oldName).join(newName);
                    modified = true;
                }
                
                // 替换URL编码的文件名（如 %20）
                if (newContent.includes(encodedOldName)) {
                    newContent = newContent.split(encodedOldName).join(encodedNewName);
                    modified = true;
                }
                
                // 替换部分编码的文件名（只编码空格）
                const spaceEncodedOldName = oldName.replace(/ /g, '%20');
                const spaceEncodedNewName = newName.replace(/ /g, '%20');
                if (spaceEncodedOldName !== oldName && newContent.includes(spaceEncodedOldName)) {
                    newContent = newContent.split(spaceEncodedOldName).join(spaceEncodedNewName);
                    modified = true;
                }
                
                if (modified) {
                    await this.app.vault.modify(mdFile, newContent);
                    console.log(`更新引用: ${mdFile.path}`);
                }
            } catch (error) {
                console.error(`更新引用失败 ${mdFile.path}:`, error);
            }
        }
    }

    // 清理未使用图片
    async clearUnusedImages() {
        const imageFolderPath = this.settings.imageFolder;
        const imageFolder = this.app.vault.getAbstractFileByPath(imageFolderPath);
        
        if (!imageFolder || !(imageFolder instanceof TFolder)) {
            new Notice('图片目录不存在！');
            return;
        }

        new Notice('正在扫描未使用的图片...');

        // 获取所有被引用的图片
        const referencedImages = new Set();
        const markdownFiles = this.app.vault.getMarkdownFiles();
        
        for (const mdFile of markdownFiles) {
            try {
                const content = await this.app.vault.read(mdFile);
                
                // 匹配所有图片链接
                const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
                let match;
                while ((match = imgRegex.exec(content)) !== null) {
                    const imgPath = match[2];
                    let imgName = imgPath.split('/').pop();
                    
                    // 解码URL编码的文件名（如 %20 -> 空格）
                    try {
                        imgName = decodeURIComponent(imgName);
                    } catch (e) {
                        // 解码失败则保持原样
                    }
                    
                    referencedImages.add(imgName);
                }
                
                // 匹配 Wiki 链接格式
                const wikiRegex = /!\[\[([^\]|\]]+)(?:\|[^\]]*)?\]\]/g;
                let wikiMatch;
                while ((wikiMatch = wikiRegex.exec(content)) !== null) {
                    let imgName = wikiMatch[1].split('/').pop();
                    try { imgName = decodeURIComponent(imgName); } catch (e) {}
                    referencedImages.add(imgName);
                }
                
                // 匹配HTML img标签
                const htmlImgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
                let htmlMatch;
                while ((htmlMatch = htmlImgRegex.exec(content)) !== null) {
                    const imgPath = htmlMatch[1];
                    let imgName = imgPath.split('/').pop();
                    
                    // 解码URL编码的文件名
                    try {
                        imgName = decodeURIComponent(imgName);
                    } catch (e) {
                        // 解码失败则保持原样
                    }
                    
                    referencedImages.add(imgName);
                }
            } catch (error) {
                console.error(`读取文件 ${mdFile.path} 时出错:`, error);
            }
        }

        // 获取排除的文件夹列表
        const excludedFolders = this.settings.excludedFolders
            .split(',')
            .map(f => f.trim())
            .filter(f => f.length > 0);

        // 找出未使用的图片 - 递归扫描所有子文件夹
        const unusedImages = [];
        const allImageFiles = this.getAllImageFiles(imageFolder);
        
        for (const imgFile of allImageFiles) {
            // 检查是否在排除的文件夹中
            const imgPath = imgFile.path;
            let isExcluded = false;
            
            for (const excludedFolder of excludedFolders) {
                if (imgPath.startsWith(excludedFolder) || imgPath.includes('/' + excludedFolder + '/')) {
                    isExcluded = true;
                    break;
                }
            }
            
            if (isExcluded) continue;
            
            // 检查是否被引用
            if (!referencedImages.has(imgFile.name)) {
                unusedImages.push(imgFile);
            }
        }

        if (unusedImages.length === 0) {
            new Notice('没有发现未使用的图片！');
            return;
        }

        // 显示确认对话框
        const confirmModal = new Modal(this.app);
        confirmModal.titleEl.setText('确认清理未使用图片');
        
        const { contentEl } = confirmModal;
        contentEl.createEl('p', { 
            text: `发现 ${unusedImages.length} 张未使用的图片，是否清理？` 
        });
        
        // 显示要删除的文件列表
        const listEl = contentEl.createEl('ul');
        listEl.style.maxHeight = '200px';
        listEl.style.overflow = 'auto';
        unusedImages.slice(0, 10).forEach(img => {
            listEl.createEl('li', { text: img.path });
        });
        if (unusedImages.length > 10) {
            listEl.createEl('li', { text: `... 还有 ${unusedImages.length - 10} 张` });
        }

        const btnContainer = contentEl.createDiv('button-container');
        
        const cancelBtn = btnContainer.createEl('button', { text: '取消' });
        cancelBtn.addEventListener('click', () => {
            confirmModal.close();
        });
        
        const confirmBtn = btnContainer.createEl('button', { 
            text: '确认清理',
            cls: 'mod-warning'
        });
        confirmBtn.style.marginLeft = '10px';
        confirmBtn.addEventListener('click', async () => {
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
                    case 'permanent':
                        await this.app.vault.delete(imgFile, true);
                        break;
                    case 'system-trash':
                        await this.app.vault.trash(imgFile, true);
                        break;
                    case '.trash':
                    default:
                        await this.app.vault.trash(imgFile, false);
                        break;
                }
                
                deletedCount++;
                deletedFiles.push(imgFile.name);
                console.log(`删除: ${imgFile.path}`);
            } catch (error) {
                console.error(`删除失败 ${imgFile.path}:`, error);
                errorCount++;
            }
        }

        // 显示删除日志
        if (this.settings.showDeleteLogs && deletedFiles.length > 0) {
            const logModal = new Modal(this.app);
            logModal.titleEl.setText('清理完成');
            
            const { contentEl } = logModal;
            contentEl.createEl('p', { 
                text: `成功删除 ${deletedCount} 张图片，失败 ${errorCount} 张` 
            });
            
            const listEl = contentEl.createEl('ul');
            listEl.style.maxHeight = '300px';
            listEl.style.overflow = 'auto';
            deletedFiles.forEach(name => {
                listEl.createEl('li', { text: name });
            });
            
            const closeBtn = contentEl.createEl('button', { text: '关闭', cls: 'mod-cta' });
            closeBtn.addEventListener('click', () => {
                logModal.close();
            });
            
            logModal.open();
        } else {
            new Notice(`清理完成！删除: ${deletedCount}, 失败: ${errorCount}`);
        }
    }

    getFilenameFromUrl(url) {
        try {
            const urlObj = new URL(url);
            const pathname = urlObj.pathname;
            let filename = pathname.split('/').pop();
            
            // 解码URL编码的文件名（如 %E4%B8%AD%E6%96%87 -> 中文）
            try {
                filename = decodeURIComponent(filename);
            } catch (e) {
                // 解码失败则保持原样
            }
            
            // 清理文件名中的非法字符
            const cleanFilename = filename.replace(/[<>:"\/\\|?*]/g, '_');
            return cleanFilename || `image_${Date.now()}.jpg`;
        } catch {
            return `image_${Date.now()}.jpg`;
        }
    }

    getRelativePath(fromFile, toFile) {
        const fromParts = fromFile.split('/');
        const toParts = toFile.split('/');
        
        fromParts.pop(); // 移除文件名
        
        let commonLength = 0;
        while (commonLength < fromParts.length && 
               commonLength < toParts.length && 
               fromParts[commonLength] === toParts[commonLength]) {
            commonLength++;
        }
        
        const upCount = fromParts.length - commonLength;
        const downParts = toParts.slice(commonLength);
        
        const result = [];
        for (let i = 0; i < upCount; i++) {
            result.push('..');
        }
        result.push(...downParts);
        
        return result.join('/');
    }

    onunload() {
        this.hideActionPanel();
        console.log('正在卸载图片本地化插件');
    }
}
