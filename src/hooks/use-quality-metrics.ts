'use client';

import { useState } from 'react';

export interface QualityMetricsOptions {
  chapterIds?: string[];
  fromChapter?: number;
  toChapter?: number;
}

export function useQualityMetrics(_options?: QualityMetricsOptions) {
  const [metrics] = useState({
    overallScore: 0.88,
    averageScore: 0.86,
    bestChapter: 3,
    highestScore: 0.94,
    improvementArea: '伏線の回収速度',
    categoryScores: [
      { category: '一貫性', score: 92 },
      { category: 'キャラクター心理', score: 88 },
      { category: 'テンポ・構成', score: 84 },
      { category: '語彙・表現', score: 90 },
      { category: '伏線管理', score: 78 },
    ],
    categories: [
      { category: '一貫性', score: 92 },
      { category: 'キャラクター心理', score: 88 },
      { category: 'テンポ・構成', score: 84 },
      { category: '語彙・表現', score: 90 },
      { category: '伏線管理', score: 78 },
    ],
  });

  const [trend] = useState({
    timeline: [
      { chapter: '第1章', score: 82 },
      { chapter: '第2章', score: 85 },
      { chapter: '第3章', score: 94 },
      { chapter: '第4章', score: 89 },
    ],
  });

  const [isLoading] = useState<boolean>(false);
  const [error] = useState<Error | null>(null);

  return {
    metrics,
    trend,
    isLoading,
    error,
  };
}
