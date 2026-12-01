import { FileText, ListChecks, Layers } from 'lucide-react';
import type {
    KnowledgeBlockReference,
    GeneratedBlockReference,
} from '@/fsd/features/knowledge-notes';
import { Button, CommandMenuItem } from '@/fsd/shared/ui';
import styles from './block-row.module.css';
export function BlockRow({
    block,
    onChoose,
    source,
    onReview,
    reviewLabel,
}: {
    block: KnowledgeBlockReference;
    source?: GeneratedBlockReference;
    onReview?: ((id: string) => void) | undefined;
    reviewLabel?: string;
    onChoose(id: string, source?: GeneratedBlockReference): void;
}) {
    function choose() {
        if (source) {
            onChoose(block.id, source);
        } else {
            onChoose(block.id);
        }
    }

    function review() {
        if (source) {
            onReview?.(source.proposalId);
        }
    }

    let Icon = FileText;
    if (block.type === 'exercise') {
        Icon = ListChecks;
    } else if (block.type === 'vocabulary') {
        Icon = Layers;
    }

    const row = (
        <CommandMenuItem
            icon={<Icon size={18} />}
            label={
                source ? block.title + ' · ' + source.versionLabel : block.title
            }
            onSelect={choose}
        />
    );

    return source && onReview ? (
        <div className={styles.row}>
            {row}
            <Button
                type='button'
                size='compact'
                variant='ghost'
                onClick={review}
                aria-label={reviewLabel + ' · ' + source.title}
            >
                {reviewLabel}
            </Button>
        </div>
    ) : (
        row
    );
}
