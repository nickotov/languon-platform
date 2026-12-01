import { AtSign } from 'lucide-react';
import type { GeneratedBlockReference } from '../../../lib/generated-block-references';
import { IconButton, Menu } from '@/fsd/shared/ui';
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
            <IconButton
                variant='ghost'
                size='compact'
                label={label}
                onClick={mentionSingle}
            >
                <AtSign size={16} aria-hidden />
            </IconButton>
        );
    }

    return (
        <Menu
            label={label}
            heading={label}
            trigger={<AtSign size={16} aria-hidden />}
            iconOnly
            showTooltip
            items={sources.map((source) => ({
                label: source.title,
                onSelect() {
                    onMention(source);
                },
            }))}
        />
    );
}
