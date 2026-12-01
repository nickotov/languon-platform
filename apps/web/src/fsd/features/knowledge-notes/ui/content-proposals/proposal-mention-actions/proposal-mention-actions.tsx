import { AtSign } from 'lucide-react';
import type { GeneratedBlockReference } from '../../../lib/generated-block-references';
import { Button } from '@/fsd/shared/ui';
import { useI18n } from '@/fsd/shared/i18n';
import { contentProposalLabels } from '../../../lib/content-proposal-labels';

export function ProposalMentionActions({
    sources,
    onMention,
}: {
    sources: GeneratedBlockReference[];
    onMention?: ((source: GeneratedBlockReference) => void) | undefined;
}) {
    const { locale } = useI18n();
    if (!sources.length || !onMention) {
        return null;
    }

    const label = contentProposalLabels(locale).useInMessage;
    if (sources.length === 1) {
        const source = sources[0]!;

        function mentionSingle() {
            onMention?.(source);
        }

        return (
            <Button
                type='button'
                variant='ghost'
                size='compact'
                leadingIcon={<AtSign size={14} aria-hidden />}
                onClick={mentionSingle}
            >
                {label}
            </Button>
        );
    }

    return (
        <details>
            <summary>{label}</summary>
            {sources.map((source) => {
                function mentionSource() {
                    onMention?.(source);
                }

                return (
                    <Button
                        key={source.id}
                        type='button'
                        variant='ghost'
                        size='compact'
                        onClick={mentionSource}
                    >
                        {source.title}
                    </Button>
                );
            })}
        </details>
    );
}
