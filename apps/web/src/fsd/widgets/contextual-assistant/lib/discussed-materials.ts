import { LearningBlockSchema, type CopiedAttachment } from '@languon/contracts';
import { learningBlockPlainText } from '@/fsd/features/knowledge-notes';
import { z } from 'zod';

const identity = '[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}';
const blockLabel = new RegExp(
    `^Learning block (${identity}) \\([\\w-]+\\)$`,
    'iu',
);
const segmentLabel = new RegExp(
    `^Block (${identity}); segment ${identity}$`,
    'iu',
);
const chunkLabel = / — excerpt (\d+)\/(\d+)$/u;
// Generated proposal excerpts can carry a material title instead of a structural
// label. Mid-object JSON fields and delimiters must not be shown as prose.
const serializedField = /"\s*:\s*|[}\]]\s*,\s*[{["]|[}\]]\s*[}\]]/u;
const block = z.object({
    id: z.uuid(),
    type: z.string(),
    title: z.string().optional(),
    language: z.string().optional(),
});
const segment = z.object({
    segment: z.object({ text: z.string() }),
    translations: z
        .array(z.object({ language: z.string(), text: z.string().optional() }))
        .optional(),
});

type Source = {
    kind: 'source';
    id: string;
    title?: string | undefined;
    language?: string | undefined;
    passages: {
        text: string;
        translations?:
            { language: string; text?: string | undefined }[] | undefined;
    }[];
};
type Material =
    Source | { kind: 'copy'; id: string; attachment: CopiedAttachment };

function parseSnapshot(content: string): unknown {
    if (!content.startsWith('{')) {
        return undefined;
    }

    try {
        return JSON.parse(content);
    } catch {
        return undefined;
    }
}

function joinCompleteExcerpts(attachments: readonly CopiedAttachment[]) {
    const excerpts = new Map<
        string,
        { first: string; total: number; parts: Map<number, string> }
    >();

    for (const attachment of attachments) {
        const match = chunkLabel.exec(attachment.label);
        if (!match || (attachment.kind && attachment.kind !== 'text')) {
            continue;
        }

        const label = attachment.label.slice(0, match.index);
        let group = excerpts.get(label);
        if (!group) {
            group = {
                first: attachment.id,
                total: Number(match[2]),
                parts: new Map(),
            };

            excerpts.set(label, group);
        }

        group.parts.set(Number(match[1]), attachment.content);
    }

    return attachments.flatMap((attachment): CopiedAttachment[] => {
        const label = attachment.label.replace(chunkLabel, '');
        const group = excerpts.get(label);
        if (
            label === attachment.label ||
            !group ||
            group.total !== group.parts.size
        ) {
            return [attachment];
        }

        if (group.first !== attachment.id) {
            return [];
        }

        const content = [...group.parts]
            .sort(([a], [b]) => a - b)
            .map(([, part]) => part)
            .join('');

        return [{ ...attachment, label, content }];
    });
}

/** Structural labels are transport metadata on tutor reads. User attachments
 * follow a separate path so even JSON pasted by a learner remains verbatim. */
export function discussedMaterials(attachments: readonly CopiedAttachment[]) {
    const groups = new Map<string, Source>();
    const result: Material[] = [];
    for (const attachment of joinCompleteExcerpts(attachments)) {
        const label = attachment.label.replace(chunkLabel, '');
        const header = blockLabel.exec(label);
        const passage = segmentLabel.exec(label);
        const snapshot =
            attachment.kind === 'text' || !attachment.kind
                ? parseSnapshot(attachment.content)
                : undefined;
        const metadata = block.safeParse(snapshot);
        const validBlock = LearningBlockSchema.safeParse(snapshot);
        const id =
            header?.[1] ??
            passage?.[1] ??
            (validBlock.success ? validBlock.data.id : undefined);

        if (!id && label === attachment.label) {
            result.push({ kind: 'copy', id: attachment.id, attachment });
            continue;
        }

        const key = id ?? label;
        let source = groups.get(key);
        if (!source) {
            source = { kind: 'source', id: key, passages: [] };
            groups.set(key, source);
            result.push(source);
        }

        if (metadata.success) {
            source.title = metadata.data.title;
            source.language = metadata.data.language;
        }

        if (!header && !passage && !source.title) {
            source.title = label;
        }

        if (
            !id &&
            label !== attachment.label &&
            !serializedField.test(attachment.content)
        ) {
            source.passages.push({ text: attachment.content });
        }

        if (validBlock.success) {
            const text = learningBlockPlainText(validBlock.data);
            if (text && text !== source.title) {
                source.passages.push({ text });
            }
        }

        if (passage) {
            const parsed = segment.safeParse(snapshot);
            if (parsed.success) {
                source.passages.push({
                    text: parsed.data.segment.text,
                    translations: parsed.data.translations,
                });
            }
        }
    }

    return result;
}
