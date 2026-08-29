// src/lib/storage/index.ts
/**
 * @fileoverview ストレージプロバイダーのファクトリーとデフォルトインスタンスを提供
 * @description
 * このファイルは、環境設定に基づいて適切なストレージプロバイダーを作成し、
 * アプリケーション全体で使用する単一のストレージプロバイダーインスタンスを提供します。
 * また、ストレージ関連の型とクラスの再エクスポートも行います。
 * 標準および拡張ストレージプロバイダーをサポートしています。
 * 
 * @role
 * - ストレージ抽象化レイヤーのエントリーポイントとして機能
 * - 環境設定に基づく適切なストレージプロバイダーの作成
 * - アプリケーション全体で使用するストレージインスタンスの提供
 * - ストレージ関連の型と実装クラスの集約的なエクスポート
 */

import {
    StorageProvider,
    GitHubStorageOptions,
    LocalStorageOptions,
    FileMetadata
} from './types';
import { GitHubStorageProvider } from './github-storage';
import { LocalStorageProvider } from './local-storage';
import { EnhancedLocalStorageProvider } from './enhanced-storage';
import { logger } from '../utils/logger';
import { ChapterStorageService } from './chapter-storage';

// 型とクラスのエクスポート
export type {
    StorageProvider,
    GitHubStorageOptions,
    LocalStorageOptions,
    FileMetadata
};
export {
    GitHubStorageProvider,
    LocalStorageProvider,
    EnhancedLocalStorageProvider,
    ChapterStorageService
};

/**
 * 環境に応じたストレージプロバイダーを作成します
 * 
 * @returns {StorageProvider} 設定済みのストレージプロバイダー
 */
export function createStorageProvider(): StorageProvider {
    const useLocalStorage = process.env.ENABLE_LOCAL_STORAGE !== 'false';
    const useEnhancedStorage = process.env.USE_ENHANCED_STORAGE === 'true';
    const enableBackup = process.env.ENABLE_BACKUP === 'true';

    if (useLocalStorage) {
        const baseDir = process.env.LOCAL_STORAGE_DIR || 'data';

        if (useEnhancedStorage) {
            logger.info('Using enhanced local storage provider with advanced features', { baseDir });

            const options: LocalStorageOptions = {
                baseDir,
                createBaseDir: true,
                backupEnabled: enableBackup,
                backupRetentionDays: parseInt(process.env.BACKUP_RETENTION_DAYS || '7'),
                logLevel: (process.env.STORAGE_LOG_LEVEL as any) || 'info'
            };

            const provider = new EnhancedLocalStorageProvider(options);

            if (typeof provider.fileExists !== 'function' ||
                typeof provider.directoryExists !== 'function') {
                logger.error('EnhancedLocalStorageProvider does not implement required methods');
                throw new Error('EnhancedLocalStorageProvider is missing required methods');
            }

            return provider;
        } else {
            logger.info('Using standard local storage provider', { baseDir });

            const options: LocalStorageOptions = { baseDir };
            const provider = new LocalStorageProvider(options);

            if (typeof provider.fileExists !== 'function' ||
                typeof provider.directoryExists !== 'function') {
                logger.error('LocalStorageProvider does not implement required methods');
                throw new Error('LocalStorageProvider is missing required methods');
            }

            return provider;
        }
    } else {
        logger.info('Using GitHub storage provider');
        const token = process.env.GITHUB_TOKEN;
        const repo = process.env.GITHUB_REPO;

        if (!token) throw new Error('GITHUB_TOKEN environment variable is required');
        if (!repo) throw new Error('GITHUB_REPO environment variable is required');

        const options: GitHubStorageOptions = {
            token,
            repo,
            branch: process.env.GITHUB_BRANCH || 'main',
            baseDir: process.env.GITHUB_BASE_DIR,
        };

        return new GitHubStorageProvider(options);
    }
}

// ストレージプロバイダーをエクスポート（名前付きエクスポート）
export const storageProvider: StorageProvider = (() => {
    try {
        logger.debug('Initializing storage provider');
        return createStorageProvider();
    } catch (error) {
        logger.error('Failed to initialize storage provider', {
            error: error instanceof Error ? error.message : String(error)
        });
        throw new Error('Failed to initialize storage provider: ' + error);
    }
})();

// チャプターストレージサービスのシングルトンインスタンス
export const chapterStorage = new ChapterStorageService(storageProvider);