'use client';

import { useState, useCallback } from 'react';

export interface RealtimeStatus {
  currentState: 'IDLE' | 'GENERATING' | 'ERROR';
  currentChapter?: number;
  progress?: number;
  estimatedTimeRemaining?: number;
}

export interface RealtimeMetrics {
  generationSpeed?: number;
  tokensPerSecond?: number;
  memoryUsage?: number;
}

export function useRealtime() {
  const [status, setStatus] = useState<RealtimeStatus | null>({
    currentState: 'IDLE',
    currentChapter: 1,
    progress: 100,
  });

  const [metrics, setMetrics] = useState<RealtimeMetrics | null>({
    generationSpeed: 42,
    tokensPerSecond: 65,
    memoryUsage: 128,
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(new Date());

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 200));
      setStatus({
        currentState: 'IDLE',
        currentChapter: 1,
        progress: 100,
      });
      setMetrics({
        generationSpeed: 45,
        tokensPerSecond: 70,
        memoryUsage: 130,
      });
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    status,
    metrics,
    isLoading,
    error,
    lastUpdated,
    refresh,
  };
}
