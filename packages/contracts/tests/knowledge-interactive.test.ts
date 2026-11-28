import { describe, expect, it } from 'vitest';
import {
    InteractiveKnowledgeBodySchema,
    KnowledgeBodySchema,
    KnowledgeContentFragmentSchema,
    ProseKnowledgeBodySchema,
    ProseKnowledgeNoteContentSchema,
} from '../src/contextual-assistant';

const audioId = '00000000-0000-4000-8000-000000000001';
const segmentId = '00000000-0000-4000-8000-000000000002';
const exerciseId = '00000000-0000-4000-8000-000000000003';
const audio = {
    type: 'audio',
    id: audioId,
    assetId: '00000000-0000-4000-8000-000000000004',
    transcript: {
        language: 'en',
        segments: [{ id: segmentId, text: 'A cat is sleeping.' }],
    },
};
const exercise = {
    type: 'exercise',
    id: exerciseId,
    format: 'free-text',
    question: 'What is sleeping?',
    referenceAnswer: 'A cat',
    explanation: 'The transcript names a cat.',
    source: { blockId: audioId, segmentIds: [segmentId] },
};
const node = (block: unknown) => ({ type: 'learningBlock', attrs: { block } });
const body = (content: unknown[]) => ({
    schemaVersion: 2,
    document: { type: 'doc', content },
});
const paragraph = {
    type: 'paragraph',
    content: [{ type: 'text', text: 'Hello' }],
};

describe('interactive knowledge document contract and safety', () => {
    it.each(['websiteEmbed', 'imageEmbed'])(
        'accepts %s only as an author-supplied top-level HTTPS leaf',
        (type) => {
            const attrs = { src: 'https://example.org/material?id=3#figure' };
            const embed = { type, attrs };
            const input = body([paragraph, embed, node(audio)]);
            expect(KnowledgeBodySchema.parse(input)).toEqual(input);
            expect(
                KnowledgeContentFragmentSchema.safeParse(input).success,
            ).toBe(false);

            for (const invalid of [
                { type },
                { ...embed, content: [] },
                { ...embed, marks: [] },
                { ...embed, text: 'hidden' },
                { type, attrs: { ...attrs, sandbox: 'allow-scripts' } },
                { type: 'blockquote', content: [embed] },
                { type: 'paragraph', content: [embed] },
            ]) {
                expect(
                    KnowledgeBodySchema.safeParse(body([invalid])).success,
                ).toBe(false);
            }

            for (const src of [
                'http://example.org',
                '//example.org',
                'data:image/png;base64,AA',
                'https://user@example.org',
                'https://@example.org',
                'https://*.example.org',
                'https://%65xample.org',
                'https://a;b.example.org',
                'https://a,b.example.org',
                'https:///example.org',
                ' https://example.org',
                'https://example.org/\n',
                'https://example.org/' + 'a'.repeat(2048),
            ]) {
                expect(
                    KnowledgeBodySchema.safeParse(
                        body([{ type, attrs: { src } }]),
                    ).success,
                ).toBe(false);
            }
        },
    );

    it.each([2])(
        'round trips H1/H2/H3 and leaf rules in body version %i',
        (schemaVersion) => {
            const value = {
                schemaVersion,
                document: {
                    type: 'doc',
                    content: [
                        ...[1, 2, 3].map((level) => ({
                            type: 'heading',
                            attrs: { level },
                            content: [
                                {
                                    type: 'text',
                                    text: `Heading ${level}`,
                                    marks: [{ type: 'bold' }],
                                },
                            ],
                        })),
                        { type: 'horizontalRule' },
                        paragraph,
                    ],
                },
            };

            expect(KnowledgeBodySchema.parse(value)).toEqual(value);
        },
    );

    it.each([2])(
        'keeps rule leaves, placement, heading attributes and limits strict in body version %i',
        (schemaVersion) => {
            const parse = (content: unknown[]) =>
                KnowledgeBodySchema.safeParse({
                    schemaVersion,
                    document: { type: 'doc', content },
                }).success;

            for (const invalid of [
                { type: 'horizontalRule', attrs: {} },
                { type: 'horizontalRule', attrs: { style: 'color:red' } },
                { type: 'horizontalRule', content: [] },
                {
                    type: 'horizontalRule',
                    content: [{ type: 'text', text: 'Hidden' }],
                },
                { type: 'horizontalRule', text: 'Hidden' },
                { type: 'horizontalRule', marks: [] },
                { type: 'horizontalRule', marks: [{ type: 'bold' }] },
                { type: 'heading', attrs: { level: 0 } },
                { type: 'heading', attrs: { level: 4 } },
                { type: 'heading', attrs: { level: '1' } },
                { type: 'heading', attrs: { level: 1, id: 'untrusted' } },
                { type: 'paragraph', content: [{ type: 'horizontalRule' }] },
                {
                    type: 'heading',
                    attrs: { level: 1 },
                    content: [{ type: 'horizontalRule' }],
                },
                { type: 'bulletList', content: [{ type: 'horizontalRule' }] },
            ]) {
                expect(parse([invalid])).toBe(false);
            }

            expect(
                parse(
                    Array.from({ length: 5_001 }, () => ({
                        type: 'horizontalRule',
                    })),
                ),
            ).toBe(false);

            expect(
                parse([
                    {
                        type: 'heading',
                        attrs: { level: 1 },
                        content: [{ type: 'text', text: 'x'.repeat(80_001) }],
                    },
                ]),
            ).toBe(false);
        },
    );

    it('rejects retired body versions without coercing their content', () => {
        const legacy = {
            schemaVersion: 1,
            document: { type: 'doc', content: [paragraph] },
        };

        expect(KnowledgeBodySchema.safeParse(legacy).success).toBe(false);
        expect(ProseKnowledgeBodySchema.safeParse(legacy).success).toBe(false);
    });

    it('round trips mixed prose and typed learning blocks', () => {
        const input = body([paragraph, node(audio), node(exercise)]);
        expect(KnowledgeBodySchema.parse(input)).toEqual(input);
    });

    it('allows a source block later in the document', () => {
        expect(
            InteractiveKnowledgeBodySchema.safeParse(
                body([node(exercise), node(audio)]),
            ).success,
        ).toBe(true);
    });

    it('keeps prose proposal authority restricted within the current body format', () => {
        expect(
            ProseKnowledgeBodySchema.safeParse(body([paragraph])).success,
        ).toBe(true);

        expect(
            ProseKnowledgeBodySchema.safeParse(body([node(audio)])).success,
        ).toBe(false);

        expect(
            ProseKnowledgeNoteContentSchema.safeParse({
                title: 'Test',
                summary: '',
                categories: [],
                studiedLanguage: null,
                explanationLanguage: null,
                body: body([node(audio)]),
            }).success,
        ).toBe(false);

        expect(
            KnowledgeBodySchema.safeParse({
                schemaVersion: 1,
                document: { type: 'doc', content: [node(audio)] },
            }).success,
        ).toBe(false);
    });

    it('requires consistent titles for one exercise group without replacing question identities', () => {
        const first = {
            ...exercise,
            group: { id: audioId, title: 'Listening practice' },
        };
        const second = { ...first, id: segmentId };
        expect(
            KnowledgeBodySchema.safeParse(
                body([node(audio), node(first), node(second)]),
            ).success,
        ).toBe(true);

        expect(
            KnowledgeBodySchema.safeParse(
                body([
                    node(audio),
                    node(first),
                    node({
                        ...second,
                        group: { id: audioId, title: 'Different title' },
                    }),
                ]),
            ).success,
        ).toBe(false);
    });

    it('rejects duplicate block identities', () => {
        expect(
            KnowledgeBodySchema.safeParse(body([node(audio), node(audio)]))
                .success,
        ).toBe(false);
    });

    it('rejects missing and wrong-type exercise source references', () => {
        expect(
            KnowledgeBodySchema.safeParse(body([node(exercise)])).success,
        ).toBe(false);

        const wrong = {
            type: 'grammar',
            id: audioId,
            language: 'en',
            rule: 'A rule',
        };

        expect(
            KnowledgeBodySchema.safeParse(body([node(wrong), node(exercise)]))
                .success,
        ).toBe(false);
    });

    it('rejects nonexistent source segments', () => {
        const invalid = {
            ...exercise,
            source: { blockId: audioId, segmentIds: [exerciseId] },
        };

        expect(
            KnowledgeBodySchema.safeParse(body([node(audio), node(invalid)]))
                .success,
        ).toBe(false);
    });

    it('rejects blocks nested in prose containers', () => {
        for (const container of [
            'paragraph',
            'blockquote',
            'listItem',
            'tableCell',
        ]) {
            expect(
                KnowledgeBodySchema.safeParse(
                    body([{ type: container, content: [node(audio)] }]),
                ).success,
            ).toBe(false);
        }
    });

    it('rejects arbitrary attrs and child content on atomic blocks', () => {
        expect(
            KnowledgeBodySchema.safeParse(
                body([{ ...node(audio), content: [paragraph] }]),
            ).success,
        ).toBe(false);

        expect(
            KnowledgeBodySchema.safeParse(
                body([
                    {
                        type: 'learningBlock',
                        attrs: { block: audio, onclick: 'alert(1)' },
                    },
                ]),
            ).success,
        ).toBe(false);

        expect(
            KnowledgeBodySchema.safeParse(
                body([node({ ...audio, html: '<script>alert(1)</script>' })]),
            ).success,
        ).toBe(false);
    });

    it('preserves literal markup as text while rejecting executable media URLs', () => {
        const literal = body([
            {
                type: 'paragraph',
                content: [{ type: 'text', text: '<script>alert(1)</script>' }],
            },
        ]);

        expect(KnowledgeBodySchema.parse(literal)).toEqual(literal);
        expect(
            KnowledgeBodySchema.safeParse(
                body([
                    node({
                        id: audioId,
                        type: 'video',
                        source: { kind: 'url', url: 'javascript:alert(1)' },
                    }),
                ]),
            ).success,
        ).toBe(false);
    });

    it('bounds cumulative block payload before recursive parsing', () => {
        const grammar = (id: string) =>
            node({
                type: 'grammar',
                id,
                language: 'en',
                rule: 'x'.repeat(8_000),
            });
        const blocks = Array.from({ length: 21 }, (_, index) =>
            grammar(
                `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
            ),
        );

        expect(KnowledgeBodySchema.safeParse(body(blocks)).success).toBe(false);
    });

    it('rejects cyclic inputs and invalid prose topology without stack overflow', () => {
        const cyclic: { type: string; content: unknown[] } = {
            type: 'doc',
            content: [],
        };

        cyclic.content.push(cyclic);
        expect(
            InteractiveKnowledgeBodySchema.safeParse({
                schemaVersion: 2,
                document: cyclic,
            }).success,
        ).toBe(false);

        expect(
            KnowledgeBodySchema.safeParse(
                body([{ type: 'heading', attrs: { level: 9 }, content: [] }]),
            ).success,
        ).toBe(false);
    });
});
