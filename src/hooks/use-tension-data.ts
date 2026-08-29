'use client';

import { useState, useCallback } from 'react';

export interface TensionPoint {
  chapter: number;
  tension: number;
}

export interface KeyEvent {
  chapter: number;
  title: string;
  description: string;
}

export function useTensionData() {
  const [data] = useState<TensionPoint[]>([
    { chapter: 1, tension: 0.35 },
    { chapter: 2, tension: 0.45 },
    { chapter: 3, tension: 0.75 },
    { chapter: 4, tension: 0.60 },
    { chapter: 5, tension: 0.85 },
    { chapter: 6, tension: 0.50 },
    { chapter: 7, tension: 0.90 },
  ]);

  const [keyEvents] = useState<KeyEvent[]>([
    { chapter: 1, title: '旅立ち', description: '未知への旅の始まり' },
    { chapter: 3, title: '最初の試練', description: '魔導師団の追手との遭遇' },
    { chapter: 5, title: '遺跡の覚醒', description: '古代ゴーレムとの死闘' },
    { chapter: 7, title: '第1幕クライマックス', description: '真実の開示と誓い' },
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
    data,
    keyEvents,
    isLoading,
    error,
    lastUpdated,
    refresh,
  };
}
