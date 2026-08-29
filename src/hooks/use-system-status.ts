'use client';

import { useState, useEffect, useCallback } from 'react';

export interface SystemStatusData {
  status: {
    generation: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
    memory: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
    characters: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
    api: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
  };
  metrics: {
    cpu: number;
    memory: number;
    disk: number;
    apiCalls: number;
  };
  lastCheck: string;
}

export function useSystemStatus() {
  const [data, setData] = useState<SystemStatusData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchStatus = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/generation/chapter');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      // デフォルトの稼働ステータス情報
      const mockStatus: SystemStatusData = {
        status: {
          generation: 'ONLINE',
          memory: 'ONLINE',
          characters: 'ONLINE',
          api: 'ONLINE',
        },
        metrics: {
          cpu: 18,
          memory: 34,
          disk: 42,
          apiCalls: 5,
        },
        lastCheck: new Date().toISOString(),
      };
      setData(mockStatus);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
      // フォールバックデータ
      setData({
        status: {
          generation: 'ONLINE',
          memory: 'ONLINE',
          characters: 'ONLINE',
          api: 'DEGRADED',
        },
        metrics: {
          cpu: 25,
          memory: 40,
          disk: 45,
          apiCalls: 0,
        },
        lastCheck: new Date().toISOString(),
      });
      setLastUpdated(new Date());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  return {
    data,
    isLoading,
    error,
    lastUpdated,
    refresh: fetchStatus,
  };
}
