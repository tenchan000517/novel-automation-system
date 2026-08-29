import { z } from 'zod';

export const systemParametersSchema = z.object({
  generation: z.object({
    targetLength: z.number().int().positive(),
    minLength: z.number().int().positive(),
    maxLength: z.number().int().positive(),
    model: z.string(),
    temperature: z.number().nonnegative(),
    topP: z.number().nonnegative().max(1),
    topK: z.number().int().nonnegative(),
    frequencyPenalty: z.number().nonnegative(),
    presencePenalty: z.number().nonnegative(),
  }),
  memory: z.object({
    shortTermChapters: z.number().int().positive(),
    midTermArcSize: z.number().int().positive(),
    summaryDetailLevel: z.number().int().nonnegative().max(10),
    consistencyThreshold: z.number().nonnegative().max(1),
  }),
  characters: z.object({
    maxMainCharacters: z.number().int().positive(),
    maxSubCharacters: z.number().int().positive(),
    characterBleedTolerance: z.number().nonnegative().max(1),
    newCharacterIntroRate: z.number().nonnegative().max(1),
  }),
  plot: z.object({
    foreshadowingDensity: z.number().nonnegative().max(1),
    resolutionDistance: z.number().int().positive(),
    abstractConcreteBalance: z.number().nonnegative().max(1),
    coherenceCheckFrequency: z.number().int().positive(),
  }),
  progression: z.object({
    maxSameStateChapters: z.number().int().positive(),
    stagnationThreshold: z.number().nonnegative().max(1),
    tensionMinVariance: z.number().nonnegative(),
    dialogActionRatio: z.number().nonnegative().max(1),
  }),
  system: z.object({
    autoSaveInterval: z.number().int().positive(),
    maxHistoryItems: z.number().int().positive(),
    logLevel: z.enum(['debug', 'info', 'warn', 'error']),
    workingDirectory: z.string(),
    backupEnabled: z.boolean(),
    backupCount: z.number().int().positive(),
  }),
});