'use client';

import { useState } from 'react';

export interface ForeshadowingItem {
  id: string;
  description: string;
  context: string;
  chapterIntroduced: number;
  isResolved: boolean;
  plannedResolution?: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  relatedCharacters?: string[];
  relatedElements?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export function useForeshadowing() {
  const [foreshadowingElements] = useState<ForeshadowingItem[]>([
    {
      id: 'fs-1',
      description: 'エリスが持つ光るペンダントの紋章',
      context: '第1章でペンダントが古代文字に反応した',
      chapterIntroduced: 1,
      isResolved: false,
      plannedResolution: 10,
      priority: 'HIGH',
      relatedCharacters: ['エリス', 'アルス'],
    },
    {
      id: 'fs-2',
      description: '魔導書庫の立ち入り禁止区域にあった欠損記録',
      context: '500年前の王都封鎖に関する記述が消去されている',
      chapterIntroduced: 2,
      isResolved: false,
      plannedResolution: 8,
      priority: 'MEDIUM',
      relatedCharacters: ['アルス'],
    },
    {
      id: 'fs-3',
      description: 'ゼノンが密かに受信していた暗号通信',
      context: '宮廷上層部からの特命任務',
      chapterIntroduced: 3,
      isResolved: true,
      plannedResolution: 4,
      priority: 'HIGH',
      relatedCharacters: ['ゼノン'],
    },
  ]);

  const [statistics] = useState({
    totalCount: 3,
    resolvedCount: 1,
    pendingCount: 2,
  });

  const [isLoading] = useState<boolean>(false);

  return {
    foreshadowingElements,
    statistics,
    isLoading,
  };
}
