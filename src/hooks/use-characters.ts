'use client';

import { useState } from 'react';
import { Character, CharacterType, CharacterRole } from '@/types/characters';

export function useCharacters() {
  const [characters] = useState<Character[]>([
    {
      id: 'char-1',
      name: 'アルス・ヴァルナー',
      type: CharacterType.MAIN,
      role: CharacterRole.PROTAGONIST,
      description: '王都の魔導書庫に勤める青年司書。古代魔法の解読を得意とする。',
      personality: {
        traits: ['好奇心旺盛', '沈着冷静', '正義感が強い'],
        mbti: 'INTJ',
        strengths: ['論理的思考', '古代語の知識'],
        weaknesses: ['体力が低い', '頑固'],
      },
      status: {
        level: 1,
        activeGrowthPlan: 'arc-1',
        isAlive: true,
      },
    } as unknown as Character,
    {
      id: 'char-2',
      name: 'エリス・シルフィード',
      type: CharacterType.MAIN,
      role: CharacterRole.ALLY,
      description: '風を操る精霊術士の少女。失われた記憶の手がかりを探している。',
      personality: {
        traits: ['明るい', '直感型', '仲間思い'],
        mbti: 'INFJ',
        strengths: ['精霊魔法', '危険察知'],
        weaknesses: ['方向音痴', '秘密主義'],
      },
      status: {
        level: 1,
        activeGrowthPlan: 'arc-1',
        isAlive: true,
      },
    } as unknown as Character,
    {
      id: 'char-3',
      name: 'ゼノン・クロムウェル',
      type: CharacterType.SUB,
      role: CharacterRole.RIVAL,
      description: '宮廷魔導師団の若きエリート。アルスの才能をライバル視している。',
      personality: {
        traits: ['プライドが高い', '努力家'],
        mbti: 'ENTJ',
        strengths: ['高速詠唱', '戦術眼'],
        weaknesses: ['傲慢', '他者不信'],
      },
      status: {
        level: 2,
        activeGrowthPlan: 'arc-1',
        isAlive: true,
      },
    } as unknown as Character,
  ]);

  const [isLoading] = useState<boolean>(false);
  const [error] = useState<Error | null>(null);

  return {
    characters,
    isLoading,
    error,
  };
}
