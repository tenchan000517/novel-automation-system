'use client';

import { useState, useCallback } from 'react';
import { InterventionRequest, InterventionResponse } from '@/types/editor';

export function useEditorIntervention() {
  const [history, setHistory] = useState<InterventionResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const submitIntervention = useCallback(async (request: InterventionRequest): Promise<InterventionResponse> => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const response: InterventionResponse = {
        id: `interv-${Date.now()}`,
        status: 'APPLIED',
        appliedAt: new Date().toISOString(),
        request,
        changes: ['プロットのテンションを調整しました', 'キャラクターのセリフのトーンを変更しました'],
      };
      setHistory((prev) => [response, ...prev]);
      return response;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    submitIntervention,
    history,
    isLoading,
  };
}
