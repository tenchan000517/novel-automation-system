'use client';

import { useState, useCallback } from 'react';

export interface EditorDocument {
  id: string;
  title: string;
  content: string;
  version: number;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

export function useEditor() {
  const [currentDocument, setCurrentDocument] = useState<EditorDocument | null>({
    id: 'chapter-1',
    title: '第1章: 旅立ちの朝',
    content: '朝霧が立ち込める王都の門前に、アルスは立っていた。\n古びた革表紙の魔導書を胸に抱き、彼は背後の街を一度だけ振り返る。\n「ここから、すべてが始まるんだ」\n静かな決意を胸に、彼は未踏の大地へと歩みを進めた。',
    version: 1,
    updatedAt: new Date().toISOString(),
    metadata: {
      chapterId: 'chapter-1',
      chapterNumber: 1,
      wordCount: 120,
    },
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [editorId] = useState<string>('editor-user-1');

  const saveDocument = useCallback(async (content: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      setCurrentDocument((prev) =>
        prev
          ? {
              ...prev,
              content,
              version: prev.version + 1,
              updatedAt: new Date().toISOString(),
            }
          : null
      );
      return true;
    } catch {
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    currentDocument,
    saveDocument,
    isLoading,
    editorId,
    setCurrentDocument,
  };
}
