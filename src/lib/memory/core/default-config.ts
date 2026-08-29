import { MemoryManagerConfig } from './memory-manager';

/**
 * デフォルトの MemoryManager 設定（ServiceContainer 用）
 * 設定項目が多数あるため別ファイルに切り出し、可読性と保守性を向上させます。
 */
export const defaultMemoryManagerConfig: MemoryManagerConfig = {
  shortTermConfig: {
    maxChapters: 10,
    cacheEnabled: true,
    autoCleanupEnabled: true,
    cleanupIntervalMinutes: 30,
    maxRetentionHours: 72,
  },
  midTermConfig: {
    maxAnalysisResults: 100,
    enableEvolutionTracking: true,
    enableProgressionAnalysis: true,
    qualityThreshold: 0.8,
    enableCrossComponentAnalysis: true,
    enableRealTimeQualityMonitoring: true,
    enablePerformanceOptimization: true,
  },
  longTermConfig: {
    enableAutoLearning: true,
    consolidationInterval: 30,
    archiveOldData: true,
    enablePredictiveAnalysis: true,
    qualityThreshold: 0.8,
  },
  integrationEnabled: true,
  enableQualityAssurance: true,
  enableAutoBackup: true,
  enablePerformanceOptimization: true,
  enableDataMigration: false,
  cacheSettings: {
    sizeLimit: 100,
    entryLimit: 1000,
    cleanupInterval: 300000,
  },
  optimizationSettings: {
    enablePredictiveAccess: true,
    enableConsistencyValidation: true,
    enablePerformanceMonitoring: true,
  },
  qualityAssurance: {
    enableRealTimeMonitoring: true,
    enablePredictiveAnalysis: true,
    enableAutomaticRecovery: true,
    checkInterval: 60000,
    alertThresholds: {
      dataIntegrity: 0.9,
      systemStability: 0.7,
      performance: 0.8,
      operationalEfficiency: 0.75,
    },
  },
  backup: {
    enabled: true,
    schedule: {
      fullBackupInterval: 24,
      incrementalInterval: 4,
      maxBackupCount: 10,
      retentionDays: 7,
    },
    compression: {
      enabled: true,
      level: 6,
    },
  },
};
