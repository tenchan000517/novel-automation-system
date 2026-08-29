'use client';

import { useState, useCallback } from 'react';

export interface ActiveEditor {
  id: string;
  name: string;
  status: 'ACTIVE' | 'IDLE' | 'OFFLINE';
  lastActivity: string;
}

export function useCollaboration(editorId?: string) {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [activeEditors, setActiveEditors] = useState<ActiveEditor[]>([]);

  const startCollaboration = useCallback(async () => {
    setIsConnected(true);
    setActiveEditors([
      {
        id: editorId || 'editor-current',
        name: '自分 (編集者)',
        status: 'ACTIVE',
        lastActivity: new Date().toLocaleTimeString(),
      },
      {
        id: 'ai-assistant',
        name: 'AI アシスタント (Gemini)',
        status: 'ACTIVE',
        lastActivity: new Date().toLocaleTimeString(),
      },
    ]);
  }, [editorId]);

  const endCollaboration = useCallback(async () => {
    setIsConnected(false);
    setActiveEditors([]);
  }, []);

  return {
    activeEditors,
    startCollaboration,
    endCollaboration,
    isConnected,
  };
}
