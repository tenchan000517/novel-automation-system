import {
    parseGenerateChapterRequest,
    generateChapterRequestSchema,
} from '@/lib/validation/schemas/chapter-request';

describe('chapter-request schema', () => {
    test('accepts a minimal valid payload', () => {
        const r = parseGenerateChapterRequest({});
        expect(r.ok).toBe(true);
    });

    test('accepts a full valid payload', () => {
        const r = parseGenerateChapterRequest({
            targetLength: 8000,
            forcedGeneration: true,
            overrides: {
                tension: 0.4,
                pacing: 0.6,
                topK: 50,
                topP: 0.9,
                frequencyPenalty: 0.5,
                presencePenalty: 0.2,
                model: 'gemini-2.0-flash-lite',
            },
            improvementSuggestions: ['shorten sentence 3'],
            learningJourneyPrompt: null,
        });
        expect(r.ok).toBe(true);
    });

    test('rejects non-object payloads', () => {
        const r = parseGenerateChapterRequest('not-an-object');
        expect(r.ok).toBe(false);
    });

    test('rejects unknown fields (.strict)', () => {
        const r = parseGenerateChapterRequest({
            targetLength: 8000,
            evil: 'prompt-injection',
        });
        expect(r.ok).toBe(false);
        if (!r.ok) {
            const hasUnrecognizedKeysError = r.errors.some(
                (e) => e.message.toLowerCase().includes('unrecognized')
            );
            expect(hasUnrecognizedKeysError).toBe(true);
        }
    });

    test('rejects out-of-range targetLength', () => {
        const r = parseGenerateChapterRequest({ targetLength: -1 });
        expect(r.ok).toBe(false);
    });

    test('rejects non-finite targetLength', () => {
        const r = parseGenerateChapterRequest({ targetLength: Number.POSITIVE_INFINITY });
        expect(r.ok).toBe(false);
    });

    test('rejects tension outside 0..1', () => {
        const r = parseGenerateChapterRequest({ overrides: { tension: 1.5 } });
        expect(r.ok).toBe(false);
    });

    test('rejects pacing outside 0..1', () => {
        const r = parseGenerateChapterRequest({ overrides: { pacing: -0.1 } });
        expect(r.ok).toBe(false);
    });

    test('rejects model names with shell metacharacters', () => {
        const r = parseGenerateChapterRequest({
            overrides: { model: 'foo;rm -rf /' },
        });
        expect(r.ok).toBe(false);
    });

    test('rejects empty model strings', () => {
        const r = parseGenerateChapterRequest({
            overrides: { model: '' },
        });
        expect(r.ok).toBe(false);
    });

    test('rejects oversized learningJourneyPrompt', () => {
        const r = parseGenerateChapterRequest({
            learningJourneyPrompt: 'x'.repeat(50_001),
        });
        expect(r.ok).toBe(false);
    });

    test('rejects too many improvementSuggestions', () => {
        const r = parseGenerateChapterRequest({
            improvementSuggestions: Array.from({ length: 101 }, (_, i) => `s${i}`),
        });
        expect(r.ok).toBe(false);
    });

    test('exposes the raw zod schema for advanced usage', () => {
        expect(generateChapterRequestSchema).toBeDefined();
    });
});
