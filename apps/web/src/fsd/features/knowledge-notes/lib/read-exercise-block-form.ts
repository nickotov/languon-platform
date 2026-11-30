import type { BlockFormReadContext } from './block-form-read-context';

function meaningFields(value: Record<string, unknown>) {
    return Object.fromEntries(
        [
            'format',
            'question',
            'referenceAnswer',
            'evaluationCriteria',
            'source',
            'choices',
            'correctChoiceId',
            'parts',
            'acceptedAnswers',
        ].map((field) => [field, value[field]]),
    );
}

export function readExerciseBlock(context: BlockFormReadContext): unknown {
    const { data, value, optional, rows, common, previous } = context;
    const kind = 'exercise';
    let candidate: unknown;

    const old = previous?.type === kind ? previous : undefined;
    const semantics =
        value('exerciseKind') === 'custom' ? undefined : old?.semantics;

    if (old && semantics && value('exerciseKind') === 'named') {
        // The protected values are only a presentation. Preserve their exact
        // structure (including adjacent text parts) on cosmetic edits.
        return {
            ...old,
            title: optional('title'),
            hint: optional('hint') ? value('hint') : undefined,
            explanation: value('explanation'),
        };
    }

    let source = old?.source;
    if (data.has('sourceBlockId')) {
        source = undefined;
        const blockId = value('sourceBlockId');
        if (blockId) {
            const segmentIds = data.getAll('sourceSegmentIds').map(String);
            const selected = new Set(segmentIds);
            const prior = old?.source;
            const unchanged =
                prior?.blockId === blockId &&
                prior.segmentIds.length === segmentIds.length &&
                prior.segmentIds.every((id) => selected.has(id));

            source = unchanged ? prior : { blockId, segmentIds };
        }
    }

    const base = {
        ...common,
        type: kind,
        question: value('question'),
        ...(old?.group ? { group: old.group } : {}),
        ...(optional('hint') ? { hint: value('hint') } : {}),
        referenceAnswer: value('referenceAnswer'),
        explanation: value('explanation'),
        ...(optional('evaluationCriteria')
            ? { evaluationCriteria: value('evaluationCriteria') }
            : {}),
        ...(source ? { source } : {}),
        ...(semantics ? { semantics } : {}),
    };
    const format = value('format');
    if (format === 'multiple-choice') {
        const choices = rows('choices', ['id', 'text']);
        candidate = {
            ...base,
            format,
            choices,
            correctChoiceId: value('correctChoiceId'),
        };
    } else if (format === 'fill-in-the-blank') {
        const oldGaps =
            old?.format === format
                ? old.parts.filter((part) => part.kind === 'gap')
                : [];
        let gapIndex = 0;
        const parts = value('gapText')
            .split(/(\[\[[^\]]+\]\])/u)
            .filter(Boolean)
            .map((part) =>
                part.startsWith('[[')
                    ? {
                          kind: 'gap',
                          id: oldGaps[gapIndex++]?.id ?? crypto.randomUUID(),
                          acceptedAnswers: part.slice(2, -2).split('|'),
                      }
                    : { kind: 'text', text: part },
            );

        candidate = { ...base, format, parts };
    } else {
        candidate = {
            ...base,
            format,
            ...(optional('acceptedAnswers')
                ? {
                      acceptedAnswers: value('acceptedAnswers')
                          .split('\n')
                          .filter((answer) => answer.trim()),
                  }
                : {}),
        };
    }

    // Generic manual fields cannot revalidate an activity's pedagogical rules.
    // Cosmetic edits retain the name; substantive edits require explicit Custom.
    if (
        semantics &&
        old &&
        JSON.stringify(meaningFields(old)) !==
            JSON.stringify(meaningFields(candidate as Record<string, unknown>))
    ) {
        throw new Error(
            'Switch this exercise to Custom before changing its question, answer or interaction.',
        );
    }

    return candidate;
}
