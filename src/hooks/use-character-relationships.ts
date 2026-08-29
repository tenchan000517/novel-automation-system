'use client';

import { useState } from 'react';
import { RelationshipType } from '@/types/characters';

export interface RelationshipNode {
  id: string;
  name: string;
  size?: number;
}

export interface RelationshipLink {
  source: string;
  target: string;
  type: RelationshipType;
  strength?: number;
}

export function useCharacterRelationships() {
  const [data] = useState<{ nodes: RelationshipNode[]; links: RelationshipLink[] }>({
    nodes: [
      { id: 'char-1', name: 'アルス', size: 5 },
      { id: 'char-2', name: 'エリス', size: 4 },
      { id: 'char-3', name: 'ゼノン', size: 3 },
    ],
    links: [
      { source: 'char-1', target: 'char-2', type: RelationshipType.FRIEND, strength: 0.8 },
      { source: 'char-1', target: 'char-3', type: RelationshipType.RIVAL, strength: 0.6 },
      { source: 'char-2', target: 'char-3', type: RelationshipType.NEUTRAL, strength: 0.3 },
    ],
  });

  const [isLoading] = useState<boolean>(false);

  const getRelationshipColor = (type: RelationshipType): string => {
    switch (type) {
      case RelationshipType.FRIEND:
      case RelationshipType.ALLY:
      case RelationshipType.FAMILY:
        return '#3B82F6';
      case RelationshipType.LOVE:
        return '#EC4899';
      case RelationshipType.RIVAL:
        return '#F59E0B';
      case RelationshipType.ENEMY:
      case RelationshipType.HOSTILE:
        return '#EF4444';
      case RelationshipType.MASTER_DISCIPLE:
        return '#8B5CF6';
      default:
        return '#9CA3AF';
    }
  };

  const getRelationshipLabel = (type: RelationshipType): string => {
    switch (type) {
      case RelationshipType.FRIEND: return '友人';
      case RelationshipType.ALLY: return '味方';
      case RelationshipType.FAMILY: return '家族';
      case RelationshipType.LOVE: return '恋愛';
      case RelationshipType.RIVAL: return 'ライバル';
      case RelationshipType.ENEMY: return '敵対';
      case RelationshipType.HOSTILE: return '敵意';
      case RelationshipType.MASTER_DISCIPLE: return '師弟';
      default: return '中立';
    }
  };

  return {
    data,
    isLoading,
    getRelationshipColor,
    getRelationshipLabel,
  };
}
