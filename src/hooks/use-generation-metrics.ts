'use client';

import { useState } from 'react';

export function useGenerationMetrics() {
  const [data] = useState({
    metrics: {
      averageTime: 8.5,
      qualityScore: 91,
      successRate: 98.5,
      todayCount: 4,
    },
    trend: {
      performance: [
        { date: '8/25', value: 9.2 },
        { date: '8/26', value: 8.8 },
        { date: '8/27', value: 8.4 },
        { date: '8/28', value: 7.9 },
        { date: '8/29', value: 8.5 },
      ],
      quality: [
        { category: '構成', value: 92 },
        { category: '文体', value: 88 },
        { category: '心理', value: 90 },
        { category: '世界観', value: 95 },
      ],
    },
  });

  const [isLoading] = useState<boolean>(false);
  const [error] = useState<string | null>(null);

  return {
    data,
    isLoading,
    error,
  };
}
