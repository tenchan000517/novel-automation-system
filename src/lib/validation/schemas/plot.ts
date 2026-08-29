import { z } from 'zod';

export const plotSchema = z.object({
  phase: z.string().optional(),
  title: z.string().optional(),
  summary: z.string().optional(),
  storyArc: z.string().optional(),
  storyGoal: z.string().optional(),
  keyEvents: z.array(z.string()).optional(),
  characterFocus: z.array(z.string()).optional(),
  requiredElements: z.array(z.string()).optional(),
  foreshadowing: z.array(z.string()).optional(),
  mustHaveOutcome: z.string().optional(),
  chapterRange: z.tuple([z.number(), z.number()]).optional(),
});