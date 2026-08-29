'use client';

import { useState, useCallback } from 'react';

export interface MemoryNode {
  id: string;
  name: string;
  description?: string;
  chapter?: number;
  expanded?: boolean;
  children?: MemoryNode[];
}

export interface MemoryTimelineEvent {
  id: string;
  title: string;
  timestamp: string;
  description: string;
  chapter?: number;
  type: 'CHAPTER' | 'CHARACTER' | 'PLOT' | 'WORLD';
}

export interface SelectedMemoryDetail {
  id: string;
  title: string;
  type: string;
  chapter?: number;
  content: string;
  connections?: Array<{ id: string; title: string; type: string }>;
  metadata?: Record<string, unknown>;
}

export function useMemory() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [selectedMemory, setSelectedMemory] = useState<SelectedMemoryDetail | null>({
    id: 'mem-1',
    title: '主人公とヒロインの出会い',
    type: 'SHORT_TERM',
    chapter: 1,
    content: '王都の図書館で古代魔導書を探索中、謎の少女エリスと遭遇。彼女が持っていたペンダントが共鳴した。',
    connections: [
      { id: 'mem-2', title: '古代魔法文明の遺跡', type: 'LONG_TERM' },
      { id: 'mem-3', title: 'エリスの正体に関する手がかり', type: 'MID_TERM' },
    ],
    metadata: {
      importance: 0.95,
      emotionalTension: 0.8,
      location: '王都大図書館',
    },
  });

  const [hierarchy, setHierarchy] = useState<{ root: MemoryNode }>({
    root: {
      id: 'root',
      name: '統合記憶階層',
      expanded: true,
      children: [
        {
          id: 'short-term',
          name: '短期記憶 (Short-term)',
          description: '直近チャプターと作業コンテキスト',
          expanded: true,
          children: [
            { id: 'ch-1', name: '第1章: 旅立ちの朝', chapter: 1, description: '基本設定と導入' },
            { id: 'ch-2', name: '第2章: 森の影', chapter: 2, description: '最初の試練' },
          ],
        },
        {
          id: 'mid-term',
          name: '中期記憶 (Mid-term)',
          description: 'キャラクター心理・プロット進捗・品質メトリクス',
          expanded: false,
          children: [
            { id: 'mid-1', name: '主人公の成長計画 (Phase 1)', description: '基礎魔法の習得' },
            { id: 'mid-2', name: '関係性の変化', description: '信頼度の上昇' },
          ],
        },
        {
          id: 'long-term',
          name: '長期記憶 (Long-term)',
          description: '世界設定・キャラクター恒久DB・伏線追跡',
          expanded: false,
          children: [
            { id: 'long-1', name: '世界観: ルミナス大陸史', description: '神話と地理' },
            { id: 'long-2', name: 'キャラクター辞書', description: '全登場人物データ' },
          ],
        },
      ],
    },
  });

  const [timeline, setTimeline] = useState<MemoryTimelineEvent[]>([
    {
      id: 'evt-1',
      title: '第1章 生成完了',
      timestamp: '2026-08-29 10:00',
      description: 'プロット導入部の一貫性を検証し記憶層に格納',
      chapter: 1,
      type: 'CHAPTER',
    },
    {
      id: 'evt-2',
      title: '新キャラクター登録: エリス',
      timestamp: '2026-08-29 10:05',
      description: 'MBTI (INFJ) および初期関係性パラメータを長期記憶へ反映',
      type: 'CHARACTER',
    },
    {
      id: 'evt-3',
      title: '第2章 伏線設置',
      timestamp: '2026-08-29 11:30',
      description: '「光るペンダント」の伏線フラグを記録',
      chapter: 2,
      type: 'PLOT',
    },
  ]);

  const searchMemory = useCallback(async (query: string, memoryType: string) => {
    setIsSearching(true);
    try {
      // 検索モック
      await new Promise((resolve) => setTimeout(resolve, 300));
      // 検索結果で選択記憶を更新
      setSelectedMemory({
        id: `search-${Date.now()}`,
        title: `検索結果: ${query}`,
        type: memoryType,
        content: `「${query}」に関連する記憶情報を取得しました。整合性チェック済みです。`,
        connections: [{ id: 'rel-1', title: '関連プロット要素', type: memoryType }],
        metadata: { query, matchedAt: new Date().toISOString() },
      });
    } finally {
      setIsSearching(false);
    }
  }, []);

  const expandNode = useCallback((nodeId: string) => {
    setHierarchy((prev) => {
      const toggle = (node: MemoryNode): MemoryNode => {
        if (node.id === nodeId) {
          return { ...node, expanded: true };
        }
        if (node.children) {
          return { ...node, children: node.children.map(toggle) };
        }
        return node;
      };
      return { root: toggle(prev.root) };
    });
  }, []);

  const collapseNode = useCallback((nodeId: string) => {
    setHierarchy((prev) => {
      const toggle = (node: MemoryNode): MemoryNode => {
        if (node.id === nodeId) {
          return { ...node, expanded: false };
        }
        if (node.children) {
          return { ...node, children: node.children.map(toggle) };
        }
        return node;
      };
      return { root: toggle(prev.root) };
    });
  }, []);

  return {
    isLoading,
    isSearching,
    hierarchy,
    timeline,
    selectedMemory,
    searchMemory,
    expandNode,
    collapseNode,
    setSelectedMemory,
  };
}
