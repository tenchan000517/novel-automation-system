'use client';

import { useState } from 'react';

export function useCharacterAnalytics() {
  const [data] = useState({
    appearances: [
      { name: 'アルス', count: 12, color: '#3B82F6' },
      { name: 'エリス', count: 9, color: '#EC4899' },
      { name: 'ゼノン', count: 5, color: '#F59E0B' },
    ],
  });

  const [characterData] = useState([
    { id: 'char-1', name: 'アルス', role: '主人公', appearances: 12 },
    { id: 'char-2', name: 'エリス', role: 'ヒロイン', appearances: 9 },
    { id: 'char-3', name: 'ゼノン', role: 'ライバル', appearances: 5 },
  ]);

  const [isLoading] = useState<boolean>(false);

  return {
    data,
    characterData,
    isLoading,
  };
}
