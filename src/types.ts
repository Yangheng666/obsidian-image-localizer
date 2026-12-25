import type { TFile } from 'obsidian'

export type DeleteOption = '.trash' | 'system-trash' | 'permanent'

export interface RenameFolder {
    path: string
    includeSubfolders: boolean
}

export interface ImageLocalizerSettings {
    imageFolder: string
    skipExisting: boolean
    includeFolderPath: boolean
    deleteOption: DeleteOption
    excludedFolders: string
    showDeleteLogs: boolean
    renameFolders: RenameFolder[]
}

export const DEFAULT_SETTINGS: ImageLocalizerSettings = {
    imageFolder: 'assets/images',
    skipExisting: true,
    includeFolderPath: false,
    deleteOption: '.trash',
    excludedFolders: '',
    showDeleteLogs: true,
    renameFolders: []
}

export interface RemoteImage {
    alt: string
    url: string
    fullMatch: string
}

export type DuplicateGroup = TFile[]
