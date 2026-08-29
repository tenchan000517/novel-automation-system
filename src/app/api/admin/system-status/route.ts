/**
 * @fileoverview 管理者専用：システム状態取得 API
 * @description
 * ServiceContainer の各サービス状態・統合記憶階層システムのヘルスチェック・
 * パラメータ情報・章一覧を返す。ADMIN_API_TOKEN による Bearer 認証必須。
 *
 * セキュリティ:
 * - 認証なしは 401
 * - トークン不一致は 403
 * - ADMIN_API_TOKEN 未設定は 401（fail-closed）
 */

import { NextRequest, NextResponse } from 'next/server';

import { requireAdminAuth } from '@/lib/utils/admin-auth';
import { formatErrorResponse } from '@/lib/utils/error-handler';
import { logger } from '@/lib/utils/logger';
import {
    applicationLifecycleManager,
    LifecycleStage,
} from '@/lib/lifecycle/application-lifecycle-manager';
import {
    MemoryLevel,
    MemorySystemStatus,
    SystemDiagnostics,
    SystemHealth,
} from '@/lib/memory/core/types';
import { chapterStorage } from '@/lib/storage';

import type { MemoryManager } from '@/lib/memory/core/memory-manager';
import type { NovelGenerationEngine } from '@/lib/generation/engine';
import type { ValidationSystem } from '@/lib/validation/system';

export const dynamic = 'force-dynamic';

async function ensureSystemInitialized(): Promise<void> {
    const status = applicationLifecycleManager.getStatus();
    if (status.currentStage !== LifecycleStage.READY) {
        await applicationLifecycleManager.initialize();
    }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
    try {
        requireAdminAuth(request);

        await ensureSystemInitialized();

        const serviceContainer = applicationLifecycleManager.getServiceContainer();
        const lifecycleStatus = applicationLifecycleManager.getStatus();

        const [memoryManager, generationEngine, validationSystem, parameterManager] = await Promise.allSettled([
            serviceContainer.resolve<MemoryManager>('memoryManager'),
            serviceContainer.resolve<NovelGenerationEngine>('novelGenerationEngine'),
            serviceContainer.resolve<ValidationSystem>('validationSystem'),
            serviceContainer.resolve('parameterManager'),
        ]);

        let memoryStatus: MemorySystemStatus | null = null;
        let systemDiagnostics: SystemDiagnostics | null = null;
        if (memoryManager.status === 'fulfilled') {
            const [s, d] = await Promise.allSettled([
                memoryManager.value.getSystemStatus(),
                memoryManager.value.performSystemDiagnostics(),
            ]);
            memoryStatus = s.status === 'fulfilled' ? s.value : null;
            systemDiagnostics = d.status === 'fulfilled' ? d.value : null;
        }

        let genStatus: { apiKeyValid: boolean; model: string; maxRetries: number; error?: string } | null = null;
        if (generationEngine.status === 'fulfilled') {
            try {
                const s = await generationEngine.value.checkStatus();
                genStatus = {
                    apiKeyValid: s.apiKeyValid,
                    model: s.modelInfo?.defaultModel || s.modelInfo?.model || 'gemini-2.0-flash-lite',
                    maxRetries: s.modelInfo?.maxRetries ?? 3,
                    ...(('error' in s) && s.error ? { error: String(s.error) } : {}),
                };
            } catch (e) {
                genStatus = { apiKeyValid: false, model: 'unknown', maxRetries: 0, error: String(e) };
            }
        }

        let parameters: unknown = null;
        let presets: { name: string; isDefault?: boolean }[] = [];
        if (parameterManager.status === 'fulfilled') {
            try {
                parameters = parameterManager.value.getParameters();
                presets = parameterManager.value.getPresetDetails ? parameterManager.value.getPresetDetails() : [];
            } catch (e) {
                logger.warn('Failed to get parameters in admin system-status', { error: e });
            }
        }

        const [latestChapterResult, chaptersListResult] = await Promise.allSettled([
            chapterStorage.getLatestChapterNumber(),
            chapterStorage.listAllChapters(),
        ]);

        const latestChapter = latestChapterResult.status === 'fulfilled' ? latestChapterResult.value : 0;
        const chapters = chaptersListResult.status === 'fulfilled' ? chaptersListResult.value : [];

        return NextResponse.json({
            success: true,
            data: {
                lifecycle: {
                    stage: lifecycleStatus.currentStage,
                    isReady: lifecycleStatus.isReady,
                },
                serviceContainer: {
                    registeredServices: serviceContainer.getRegisteredServices(),
                },
                generation: genStatus,
                parameters: {
                    initialized: !!parameters,
                    currentPreset: presets.find((p) => p.isDefault)?.name || 'default',
                    availablePresets: presets.map((p) => p.name),
                },
                unifiedMemorySystem: memoryStatus
                    ? {
                        initialized: memoryStatus.initialized,
                        systemHealth: systemDiagnostics?.systemHealth ?? SystemHealth.CRITICAL,
                        lastUpdateTime: memoryStatus.lastUpdateTime,
                        memoryLayers: memoryStatus.memoryLayers,
                        performanceMetrics: memoryStatus.performanceMetrics,
                        cacheStatistics: memoryStatus.cacheStatistics,
                        issues: systemDiagnostics?.issues ?? [],
                        recommendations: systemDiagnostics?.recommendations ?? [],
                    }
                    : null,
                chapters: {
                    latestChapterNumber: latestChapter,
                    totalChapters: chapters.length,
                    chaptersList: chapters.map((c) => ({
                        number: c.number,
                        title: c.title,
                        createdAt: c.createdAt,
                    })),
                },
            },
        });
    } catch (error) {
        logger.error('Admin system-status failed', {
            error: error instanceof Error ? error.message : String(error),
        });
        const err = error instanceof Error ? error : new Error(String(error));
        const errorResponse = formatErrorResponse(err);
        const statusCode = (err as unknown as { statusCode?: number }).statusCode ?? 500;
        return NextResponse.json(errorResponse, { status: statusCode });
    }
}
