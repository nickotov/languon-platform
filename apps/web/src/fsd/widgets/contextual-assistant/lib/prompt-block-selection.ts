import type { ConversationPromptMention } from '@languon/contracts';
import type { GeneratedBlockReference } from '@/fsd/features/knowledge-notes';
import type { PromptValue } from './prompt-document';

export function promptBlockKeys(
    mentions: ConversationPromptMention[],
): Set<string> {
    return new Set(
        mentions.flatMap((mention) => {
            if (mention.kind === 'exercise') {
                return [];
            }

            return [
                mention.kind === 'proposal-block'
                    ? mention.proposalId + '/' + mention.blockId
                    : mention.blockId,
            ];
        }),
    );
}

export function generatedMentionLabel(source: GeneratedBlockReference): string {
    return source.hasVersions
        ? source.title + ' · ' + source.versionLabel
        : source.title;
}

export function appendGeneratedMention(
    value: PromptValue,
    source: GeneratedBlockReference,
): PromptValue | 'limit' | 'full' {
    const keys = promptBlockKeys(value.promptMentions);
    if (keys.has(source.proposalId + '/' + source.id)) {
        return value;
    }

    if (keys.size >= 8) {
        return 'limit';
    }

    const prefix = value.content.trimEnd();
    const start = prefix ? prefix.length + 1 : 0;
    const label = generatedMentionLabel(source);
    const content = prefix ? prefix + ' ' + label : label;
    if (value.promptMentions.length >= 64 || content.length > 20000) {
        return 'full';
    }

    return {
        content,
        promptMentions: [
            ...value.promptMentions,
            {
                kind: 'proposal-block',
                proposalId: source.proposalId,
                blockId: source.id,
                start,
                end: content.length,
            },
        ],
    };
}
