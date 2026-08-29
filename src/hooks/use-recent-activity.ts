'use client';

import { useState, useCallback } from 'react';

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'GENERATION' | 'CORRECTION' | 'EDITING' | 'SYSTEM';
}

export function useRecentActivity() {
  const [activities, setActivities] = useState<ActivityItem[]>([
    {
      id: 'act-1',
      title: '第3章 自動生成完了',
      description: '品質スコア 94% で正常に保存されました',
      timestamp: '10分前',
      type: 'GENERATION',
    },
    {
      id: 'act-2',
      title: 'エリスの心理パラメータ更新',
      description: '信頼度が +15 上昇しました',
      timestamp: '15分前',
      type: 'EDITING',
    },
    {
      id: 'act-3',
      title: '記憶層の自動最適化実行',
      description: '短期キャッシュをクリーンアップし24MB解放',
      timestamp: '1時間前',
      type: 'SYSTEM',
    },
    {
      id: 'act-4',
      title: '文体補正適用',
      description: '語彙の重複表現を3箇所修正しました',
      timestamp: '2時間前',
      type: 'CORRECTION',
    },
  ]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(new Date());

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 200));
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    activities,
    isLoading,
    error,
    lastUpdated,
    refresh,
  };
}
