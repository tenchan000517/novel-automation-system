import { z } from 'zod';

const normalizedTension = z
    .number()
    .finite()
    .min(0)
    .max(1);

const normalizedPacing = normalizedTension;

const modelNameSchema = z
    .string()
    .min(1)
    .max(128)
    .regex(/^[A-Za-z0-9._\-\/:]+$/, {
        message: 'model name contains invalid characters',
    });

const overridesSchema = z
    .object({
        tension: normalizedTension.optional(),
        pacing: normalizedPacing.optional(),
        topK: z.number().int().nonnegative().optional(),
        topP: z.number().min(0).max(1).optional(),
        frequencyPenalty: z.number().min(-2).max(2).optional(),
        presencePenalty: z.number().min(-2).max(2).optional(),
        model: modelNameSchema.optional(),
    })
    .strict();

export const generateChapterRequestSchema = z
    .object({
        targetLength: z.number().int().positive().max(1_000_000).optional(),
        forcedGeneration: z.boolean().optional(),
        overrides: overridesSchema.optional(),
        previousAnalysis: z.unknown().optional(),
        improvementSuggestions: z.array(z.string().max(2_000)).max(100).optional(),
        themeEnhancements: z.array(z.unknown()).max(100).optional(),
        learningJourneyPrompt: z.string().max(50_000).nullable().optional(),
        learningJourneySystem: z.unknown().optional(),
    })
    .strict();

export type GenerateChapterRequestInput = z.infer<typeof generateChapterRequestSchema>;

export function parseGenerateChapterRequest(payload: unknown):
    | { ok: true; data: GenerateChapterRequestInput }
    | { ok: false; errors: { path: string; message: string }[] } {
    const result = generateChapterRequestSchema.safeParse(payload);
    if (result.success) {
        return { ok: true, data: result.data };
    }
    return {
        ok: false,
        errors: result.error.issues.map((issue) => ({
            path: issue.path.join('.') || '(root)',
            message: issue.message,
        })),
    };
}
