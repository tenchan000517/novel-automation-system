/**
 * @fileoverview 管理者専用：パラメータ管理 API
 * @description
 * ServiceContainer 経由で ParameterManager を操作する。
 * 認証必須（ADMIN_API_TOKEN）。
 */

import { NextRequest, NextResponse } from 'next/server';

import { requireAdminAuth } from '@/lib/utils/admin-auth';
import { ValidationError, formatErrorResponse } from '@/lib/utils/error-handler';
import { logger } from '@/lib/utils/logger';
import {
    applicationLifecycleManager,
    LifecycleStage,
} from '@/lib/lifecycle/application-lifecycle-manager';
import type { MemoryManager } from '@/lib/memory/core/memory-manager';

export const dynamic = 'force-dynamic';

async function ensureSystemInitialized(): Promise<void> {
    const status = applicationLifecycleManager.getStatus();
    if (status.currentStage !== LifecycleStage.READY) {
        await applicationLifecycleManager.initialize();
    }
}

interface ParameterActionRequest {
    action: string;
    path?: string;
    value?: unknown;
    presetName?: string;
    description?: string;
}

export async function PUT(request: NextRequest): Promise<NextResponse> {
    try {
        requireAdminAuth(request);
        await ensureSystemInitialized();

        const serviceContainer = applicationLifecycleManager.getServiceContainer();
        const parameterManager = await serviceContainer.resolve('parameterManager');
        const memoryManager = await serviceContainer.resolve<MemoryManager>('memoryManager');

        let body: ParameterActionRequest;
        try {
            body = (await request.json()) as ParameterActionRequest;
        } catch {
            throw new ValidationError('Request body must be valid JSON');
        }

        if (!body.action) {
            throw new ValidationError('action is required');
        }

        switch (body.action) {
            case 'updateParameter': {
                if (!body.path) throw new ValidationError('path is required');
                if (body.value === undefined) throw new ValidationError('value is required');
                parameterManager.updateParameter(body.path, body.value);
                const updated = parameterManager.getParameters();
                if (body.path.startsWith('memory.') || body.path.startsWith('cache.')) {
                    try {
                        await memoryManager.updateConfiguration({} as never);
                    } catch (e) {
                        logger.warn('Memory configuration update failed', { error: e });
                    }
                }
                return NextResponse.json({ success: true, data: { updatedParameters: updated } });
            }
            case 'applyPreset': {
                if (!body.presetName) throw new ValidationError('presetName is required');
                const ok = parameterManager.applyPreset(body.presetName);
                if (!ok) throw new ValidationError(`Preset '${body.presetName}' not found`);
                try { await memoryManager.optimizeSystem(); } catch (e) { logger.warn('optimize failed', { error: e }); }
                return NextResponse.json({ success: true, data: { parameters: parameterManager.getParameters() } });
            }
            case 'savePreset': {
                if (!body.presetName) throw new ValidationError('presetName is required');
                const ok = await parameterManager.saveAsPreset(body.presetName, body.description ?? '');
                if (!ok) throw new ValidationError(`Failed to save preset`);
                return NextResponse.json({ success: true });
            }
            case 'resetToDefaults': {
                parameterManager.resetToDefaults();
                try { await memoryManager.performSystemDiagnostics(); } catch (e) { logger.warn('diagnostics failed', { error: e }); }
                return NextResponse.json({ success: true, data: { parameters: parameterManager.getParameters() } });
            }
            case 'optimizeMemorySystem': {
                const r = await memoryManager.optimizeSystem();
                return NextResponse.json({ success: true, data: r });
            }
            case 'performSystemDiagnostics': {
                const d = await memoryManager.performSystemDiagnostics();
                return NextResponse.json({ success: true, data: d });
            }
            default:
                throw new ValidationError(`Unknown action: ${body.action}`);
        }
    } catch (error) {
        logger.error('Admin parameters PUT failed', { error: error instanceof Error ? error.message : String(error) });
        const err = error instanceof Error ? error : new Error(String(error));
        const statusCode = (err as unknown as { statusCode?: number }).statusCode ?? 500;
        return NextResponse.json(formatErrorResponse(err), { status: statusCode });
    }
}
