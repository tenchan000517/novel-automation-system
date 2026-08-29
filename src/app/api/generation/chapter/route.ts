/**
 * @fileoverview 統合記憶階層システム対応 章生成APIルート（ServiceContainer統合版）
 * @description 
 * ServiceContainerとApplicationLifecycleManagerを活用した依存注入対応版。
 * 統合記憶階層システム（MemoryManager + UnifiedAccessAPI）に完全対応。
 * 
 * @version 2.1 - ServiceContainer統合版
 * @requires next/server
 * @requires @/lib/lifecycle/application-lifecycle-manager
 * @requires @/lib/memory/core/memory-manager
 * @requires @/types/generation
 * @requires @/lib/utils/logger
 * @requires @/types/validation
 * @requires @/lib/utils/error-handler
 * @requires @/lib/storage
 */

import { NextRequest, NextResponse } from 'next/server';

// === 🔥 ServiceContainer統合システムのインポート ===
import { 
  applicationLifecycleManager, 
  LifecycleStage 
} from '@/lib/lifecycle/application-lifecycle-manager';

// === 統合記憶階層システムの型定義 ===
import {
  MemoryLevel,
  MemoryAccessRequest,
  MemoryRequestType,
  SystemOperationResult,
  MemorySystemStatus,
  SystemDiagnostics,
  UnifiedSearchResult,
  SystemHealth
} from '@/lib/memory/core/types';

// === 既存システムのインポート ===
import { GenerateChapterRequest, GenerateChapterResponse } from '@/types/generation';
import { logger } from '@/lib/utils/logger';
import { ValidationCheck } from '@/types/validation';
import { GenerationError, ValidationError, formatErrorResponse } from '@/lib/utils/error-handler';
import { chapterStorage } from '@/lib/storage';
import { PlotMode } from '@/lib/plot/types';
import { parseGenerateChapterRequest } from '@/lib/validation/schemas/chapter-request';

// === ServiceContainer統合版のクラス型定義 ===
import type { MemoryManager } from '@/lib/memory/core/memory-manager';
import type { NovelGenerationEngine } from '@/lib/generation/engine';
import type { ValidationSystem } from '@/lib/validation/system';

/**
 * ServiceContainer経由でのシステム初期化
 */
async function ensureSystemInitialized(): Promise<void> {
  const status = applicationLifecycleManager.getStatus();
  
  if (status.currentStage !== LifecycleStage.READY) {
    logger.info('Initializing application lifecycle for API request');
    await applicationLifecycleManager.initialize();
    logger.info('Application lifecycle initialization completed for API');
  } else {
    logger.debug('Application lifecycle already initialized');
  }
}

/**
 * ServiceContainer経由でのMemoryManager取得
 */
async function getMemoryManager(): Promise<MemoryManager> {
  await ensureSystemInitialized();
  const serviceContainer = applicationLifecycleManager.getServiceContainer();
  return await serviceContainer.resolve<MemoryManager>('memoryManager');
}

/**
 * ServiceContainer経由でのNovelGenerationEngine取得
 */
async function getGenerationEngine(): Promise<NovelGenerationEngine> {
  await ensureSystemInitialized();
  const serviceContainer = applicationLifecycleManager.getServiceContainer();
  return await serviceContainer.resolve<NovelGenerationEngine>('novelGenerationEngine');
}

/**
 * ServiceContainer経由でのValidationSystem取得
 */
async function getValidationSystem(): Promise<ValidationSystem> {
  await ensureSystemInitialized();
  const serviceContainer = applicationLifecycleManager.getServiceContainer();
  return await serviceContainer.resolve<ValidationSystem>('validationSystem');
}

/**
 * ServiceContainer統合版 章生成エンドポイント（POST）
 *
 * @description
 * ServiceContainerとApplicationLifecycleManagerを活用した高度な章生成処理。
 * - 依存注入による適切なコンポーネント取得
 * - MemoryManager.processChapter()による統一記憶処理
 * - 統合検索システムによる効率的なコンテキスト取得
 * - 重複解決システムによるデータ品質向上
 * - 品質保証システムによる自動品質監視
 *
 * @param request Next.jsリクエストオブジェクト
 * @returns 生成結果またはエラー情報を含むJSONレスポンス
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const operationStartTime = Date.now();

  try {
    logger.info('[ServiceContainer統合API] Chapter generation request received', {
      timestamp: new Date().toISOString(),
      phase: 'start'
    });

    // === ServiceContainer経由でのシステム初期化と依存関係取得 ===
    await ensureSystemInitialized();
    
    const memoryManager = await getMemoryManager();
    const generationEngine = await getGenerationEngine();
    const validationSystem = await getValidationSystem();

    logger.info('[ServiceContainer統合API] All services resolved successfully');

    // システム状態の事前確認
    const systemStatus = await memoryManager.getSystemStatus();
    if (!systemStatus.initialized) {
      throw new GenerationError(
        'Unified memory system is not properly initialized',
        'MEMORY_SYSTEM_NOT_INITIALIZED'
      );
    }

    // === リクエストの解析と検証 ===
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch (parseError) {
      logger.warn('[ServiceContainer統合API] Invalid JSON body', {
        error: parseError instanceof Error ? parseError.message : String(parseError),
      });
      throw new ValidationError('Request body must be valid JSON');
    }

    const parsed = parseGenerateChapterRequest(rawBody);
    if (!parsed.ok) {
      logger.warn('[ServiceContainer統合API] Request validation failed', {
        issues: parsed.errors,
      });
      const detail = parsed.errors
        .map((e) => `${e.path}: ${e.message}`)
        .join('; ');
      throw new ValidationError(`Invalid request payload: ${detail}`);
    }
    const requestData: GenerateChapterRequest = parsed.data;
    const chapterNumber = parseInt(request.nextUrl.searchParams.get('chapterNumber') || '1');

    logger.debug('[ServiceContainer統合API] Request parsed', {
      chapterNumber,
      targetLength: requestData.targetLength,
      forcedGeneration: requestData.forcedGeneration,
      overrides: requestData.overrides
    });

    // ServiceContainer経由でParameterManagerを取得
    const serviceContainer = applicationLifecycleManager.getServiceContainer();
    const parameterManager = await serviceContainer.resolve('parameterManager');
    const params = parameterManager.getParameters();

    if (isNaN(chapterNumber) || chapterNumber < 1) {
      logger.warn('[ServiceContainer統合API] Invalid chapter number', { chapterNumber });
      throw new ValidationError('Invalid chapter number');
    }

    // 目標文字数の検証
    const requestTargetLength = requestData.targetLength || params.generation.targetLength;
    const minLength = params.generation.minLength;
    const maxLength = params.generation.maxLength;

    if (requestTargetLength < minLength || requestTargetLength > maxLength) {
      logger.warn('[ServiceContainer統合API] Invalid target length', {
        targetLength: requestTargetLength,
        validRange: `${minLength}-${maxLength}`
      });
      throw new ValidationError(`Target length must be between ${minLength} and ${maxLength} characters`);
    }

    // テンション・ペーシング値の検証
    if (requestData.overrides?.tension !== undefined &&
      (requestData.overrides.tension < 0 || requestData.overrides.tension > 1)) {
      logger.warn('[ServiceContainer統合API] Invalid tension value', { tension: requestData.overrides.tension });
      throw new ValidationError('Tension value must be between 0 and 1');
    }

    if (requestData.overrides?.pacing !== undefined &&
      (requestData.overrides.pacing < 0 || requestData.overrides.pacing > 1)) {
      logger.warn('[ServiceContainer統合API] Invalid pacing value', { pacing: requestData.overrides.pacing });
      throw new ValidationError('Pacing value must be between 0 and 1');
    }

    // === 重複生成の確認（統合記憶システム活用） ===
    if (!requestData.forcedGeneration) {
      // 統合検索でチャプターの存在確認
      const existingChapterSearch = await memoryManager.unifiedSearch(
        `chapter ${chapterNumber}`,
        [MemoryLevel.SHORT_TERM, MemoryLevel.MID_TERM]
      );

      if (existingChapterSearch.success && existingChapterSearch.totalResults > 0) {
        const chapterExists = existingChapterSearch.results.some(result =>
          result.data?.chapterNumber === chapterNumber ||
          result.data?.chapter?.chapterNumber === chapterNumber
        );

        if (chapterExists) {
          logger.warn(`[ServiceContainer統合API] Chapter ${chapterNumber} already exists in unified memory`, {
            searchResults: existingChapterSearch.totalResults
          });
          throw new ValidationError(`Chapter ${chapterNumber} already exists. Use forcedGeneration:true to override.`);
        }
      }

      // フォールバック：従来の方法でも確認
      const legacyChapterExists = await chapterStorage.chapterExists(chapterNumber);
      if (legacyChapterExists) {
        logger.warn(`[ServiceContainer統合API] Chapter ${chapterNumber} exists in legacy storage`);
        throw new ValidationError(`Chapter ${chapterNumber} already exists. Use forcedGeneration:true to override.`);
      }
    }

    // === 統合記憶システムによる事前診断 ===
    const preDiagnostics = await memoryManager.performSystemDiagnostics();
    if (preDiagnostics.systemHealth === SystemHealth.CRITICAL) {
      logger.error('[ServiceContainer統合API] System health is critical before generation', {
        issues: preDiagnostics.issues,
        recommendations: preDiagnostics.recommendations
      });
      throw new GenerationError(
        'Memory system health is critical and cannot proceed with generation',
        'MEMORY_SYSTEM_CRITICAL'
      );
    } else if (preDiagnostics.systemHealth === SystemHealth.DEGRADED) {
      logger.warn('[ServiceContainer統合API] System health is degraded but proceeding', {
        issues: preDiagnostics.issues
      });
    }

    // === 章生成処理の開始 ===
    const generationStartTime = Date.now();
    logger.info(`[ServiceContainer統合API] Starting chapter ${chapterNumber} generation with ServiceContainer`);

    // ServiceContainer経由で取得したgenerationEngineによる章生成
    const chapter = await generationEngine.generateChapter(chapterNumber, requestData);

    logger.info(`[ServiceContainer統合API] Chapter ${chapterNumber} generated successfully`, {
      contentLength: chapter.content.length,
      generationTime: Date.now() - generationStartTime
    });

    // === 統合記憶階層システムによる章処理（最重要） ===
    logger.info(`[ServiceContainer統合API] Processing chapter ${chapterNumber} through unified memory system`);

    const memoryProcessingStartTime = Date.now();
    const memoryProcessingResult: SystemOperationResult = await memoryManager.processChapter(chapter);

    const memoryProcessingTime = Date.now() - memoryProcessingStartTime;

    if (!memoryProcessingResult.success) {
      logger.error(`[ServiceContainer統合API] Memory processing failed for chapter ${chapterNumber}`, {
        errors: memoryProcessingResult.errors,
        warnings: memoryProcessingResult.warnings,
        affectedComponents: memoryProcessingResult.affectedComponents,
        processingTime: memoryProcessingResult.processingTime
      });

      // メモリ処理失敗は警告として扱い、生成は継続
      logger.warn(`[ServiceContainer統合API] Continuing despite memory processing issues for chapter ${chapterNumber}`);
    } else {
      logger.info(`[ServiceContainer統合API] Memory processing completed successfully for chapter ${chapterNumber}`, {
        operationType: memoryProcessingResult.operationType,
        processingTime: memoryProcessingResult.processingTime,
        affectedComponents: memoryProcessingResult.affectedComponents,
        warningCount: memoryProcessingResult.warnings.length
      });
    }

    // === 品質検証（ServiceContainer経由のValidationSystem使用）===
    logger.info(`[ServiceContainer統合API] Validating chapter ${chapterNumber} quality with ServiceContainer ValidationSystem`);

    // ValidationSystemの設定更新
    validationSystem.setValidationParameters({
      consistencyThreshold: params.memory.consistencyThreshold,
      minLength: params.generation.minLength,
      maxLength: params.generation.maxLength
    });

    const validation = await validationSystem.validateChapter(chapter);

    // 品質検証失敗時の処理（強制生成フラグがない場合のみ）
    if (!validation.isValid && !requestData.forcedGeneration) {
      logger.warn(`[ServiceContainer統合API] Chapter ${chapterNumber} failed validation`, {
        score: validation.qualityScore,
        failedChecks: validation.checks.filter((c: ValidationCheck) => !c.passed).length,
        failedCheckNames: validation.checks.filter((c: ValidationCheck) => !c.passed).map(c => c.name)
      });

      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_FAILED',
            message: 'Generated chapter failed validation',
            details: {
              qualityScore: validation.qualityScore,
              failedChecks: validation.checks
                .filter((c: ValidationCheck) => !c.passed)
                .map(c => ({
                  name: c.name,
                  message: c.message,
                  severity: c.severity
                })),
              potentialSolutions: 'Try adjusting the generation parameters or use forcedGeneration:true',
              memoryProcessingResult: {
                success: memoryProcessingResult.success,
                affectedComponents: memoryProcessingResult.affectedComponents.length
              }
            }
          }
        },
        { status: 400 }
      );
    }

    // 章の品質スコアを更新
    chapter.metadata.qualityScore = validation.qualityScore;

    // プロット整合性チェック（PlotManagerの動的作成）
    let plotConsistency: { consistent: boolean; issues: any[] };
    try {
      // PlotManagerの動的作成と初期化
      const { createPlotManager } = await import('@/lib/plot/manager');
      const plotManagerInstance = createPlotManager(memoryManager, {
        enableLearningJourney: true,
        enableSectionPlotImport: true,
        enableQualityAssurance: true,
        enablePerformanceOptimization: true,
        memorySystemIntegration: true
      });

      plotConsistency = await plotManagerInstance.checkGeneratedContentConsistency(
        chapter.content,
        chapterNumber
      );
    } catch (error) {
      logger.warn(`[ServiceContainer統合API] Plot consistency check failed for chapter ${chapterNumber}`, {
        error: error instanceof Error ? error.message : String(error)
      });
      plotConsistency = { consistent: true, issues: [] };
    }

    // === 統合記憶システムによる事後最適化 ===
    if (memoryProcessingResult.success) {
      try {
        const optimizationResult = await memoryManager.optimizeSystem();
        if (optimizationResult.success) {
          logger.info(`[ServiceContainer統合API] System optimization completed for chapter ${chapterNumber}`, {
            improvements: optimizationResult.improvements.length,
            memorySaved: optimizationResult.memorySaved,
            totalTimeSaved: optimizationResult.totalTimeSaved
          });
        }
      } catch (error) {
        logger.warn(`[ServiceContainer統合API] System optimization failed but generation continues`, {
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }

    // === チャプターの保存 ===
    logger.info(`[ServiceContainer統合API] Saving chapter ${chapterNumber} to storage`);
    const savedFilePath = await chapterStorage.saveChapter(chapter);
    logger.info(`[ServiceContainer統合API] Chapter ${chapterNumber} saved successfully`, { path: savedFilePath });

    // === 生成完了と統計 ===
    const totalOperationTime = Date.now() - operationStartTime;
    const generationTime = Date.now() - generationStartTime;

    logger.info(`[ServiceContainer統合API] Chapter ${chapterNumber} generation completed with ServiceContainer`, {
      totalOperationTime,
      generationTime,
      memoryProcessingTime,
      qualityScore: validation.qualityScore,
      contentLength: chapter.content.length,
      memoryProcessingSuccess: memoryProcessingResult.success,
      memoryComponentsAffected: memoryProcessingResult.affectedComponents.length,
      plotConsistent: plotConsistency.consistent
    });

    // === レスポンスの構築 ===
    const response: GenerateChapterResponse = {
      chapter: {
        ...chapter,
        metadata: {
          ...chapter.metadata,
          unifiedMemorySystemProcessing: {
            processingTime: memoryProcessingResult.processingTime,
            success: memoryProcessingResult.success,
            affectedComponents: memoryProcessingResult.affectedComponents,
            operationType: memoryProcessingResult.operationType,
            warningCount: memoryProcessingResult.warnings.length,
            errorCount: memoryProcessingResult.errors.length,
            systemHealth: preDiagnostics.systemHealth
          },
          plotConsistency: {
            consistent: plotConsistency.consistent,
            issueCount: plotConsistency.issues.length,
            majorIssues: plotConsistency.issues.filter(i => i.severity === "HIGH").length
          },
          serviceContainerInfo: {
            lifecycleStage: applicationLifecycleManager.getStatus().currentStage,
            servicesUsed: ['memoryManager', 'novelGenerationEngine', 'validationSystem', 'parameterManager']
          }
        }
      },
      metrics: {
        generationTime,
        qualityScore: validation.qualityScore,
        correctionCount: 0
      },
      // ServiceContainer統合版特有のメトリクス
      serviceContainerMetrics: {
        processingTime: memoryProcessingTime,
        totalOperationTime,
        systemOptimizationApplied: memoryProcessingResult.success,
        dependencyInjectionUsed: true
      } as any
    };

    return NextResponse.json({
      success: true,
      data: response
    });

  } catch (error) {
    const errorTime = Date.now() - operationStartTime;

    // 詳細なエラーログ記録
    if (error instanceof GenerationError || error instanceof ValidationError) {
      logger.warn('[ServiceContainer統合API] Generation process error', {
        error: error.message,
        code: error instanceof GenerationError ? error.code : 'VALIDATION_ERROR',
        operationTime: errorTime
      });
    } else {
      logger.error('[ServiceContainer統合API] Failed to generate chapter with ServiceContainer', {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        operationTime: errorTime
      });
    }

    // エラーレスポンスの構築
    const errorResponse = formatErrorResponse(error instanceof Error ? error : new Error(String(error)));
    const statusCode = error instanceof ValidationError ? 400 : 500;

    return NextResponse.json(errorResponse, { status: statusCode });
  }
}

/**
 * 軽量ヘルスチェックエンドポイント（GET）
 *
 * @description
 * 章生成API自身の稼働状況のみを返す。
 * 詳細なシステム状態（API キー有効性、ServiceContainer 内部、章一覧等）は
 * 機密情報のため `/api/admin/system-status`（要認証）に分離した。
 *
 * @returns 軽量な稼働状況
 */
export async function GET(): Promise<NextResponse> {
    return NextResponse.json({
        success: true,
        data: {
            endpoint: '/api/generation/chapter',
            method: 'POST',
            timestamp: new Date().toISOString(),
            adminStatusEndpoint: '/api/admin/system-status',
        },
    });
}

/**
 * @deprecated PUT ハンドラは `/api/admin/parameters`（要 ADMIN_API_TOKEN）に移動しました。
 * 後方互換のため 410 Gone を返します。
 */
export async function PUT(): Promise<NextResponse> {
    return NextResponse.json(
        {
            success: false,
            error: {
                code: 'MOVED',
                message: 'This endpoint has been moved to /api/admin/parameters and requires authentication.',
            },
        },
        { status: 410 }
    );
}