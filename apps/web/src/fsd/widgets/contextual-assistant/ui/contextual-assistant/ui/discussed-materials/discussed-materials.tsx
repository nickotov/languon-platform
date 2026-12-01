import type { CopiedAttachment } from '@languon/contracts';
import { BookOpen, ChevronDown } from 'lucide-react';
import { CopiedMaterial, conversationCopy } from '@/fsd/entities/conversation';
import type { KnowledgeBlockReference } from '@/fsd/features/knowledge-notes';
import { useI18n } from '@/fsd/shared/i18n';
import { discussedMaterials } from '../../../../lib/discussed-materials';
import styles from './discussed-materials.module.css';

export function DiscussedMaterials({
    attachments,
    blocks,
}: {
    attachments: CopiedAttachment[];
    blocks: KnowledgeBlockReference[];
}) {
    const { locale } = useI18n();
    const copy = conversationCopy(locale);

    return (
        <div className={styles.sources}>
            {discussedMaterials(attachments).map((source) => {
                if (source.kind === 'copy') {
                    return (
                        <CopiedMaterial
                            key={source.id}
                            attachment={source.attachment}
                        />
                    );
                }

                const title =
                    source.title ||
                    blocks.find((block) => block.id === source.id)?.title ||
                    copy.material;
                const label = (
                    <>
                        <BookOpen size={14} aria-hidden />
                        <span dir='auto'>{title}</span>
                    </>
                );

                if (!source.passages.length) {
                    return (
                        <span key={source.id} className={styles.label}>
                            {label}
                        </span>
                    );
                }

                return (
                    <details key={source.id} className={styles.source}>
                        <summary className={styles.label}>
                            {label}
                            <ChevronDown
                                size={14}
                                aria-hidden
                                className={styles.chevron}
                            />
                        </summary>
                        <div className={styles.excerpts}>
                            {source.passages.map((passage, index) => (
                                <blockquote
                                    key={index}
                                    className={styles.passage}
                                >
                                    <p dir='auto' lang={source.language}>
                                        {passage.text}
                                    </p>
                                    {passage.translations?.map(
                                        (translation) =>
                                            translation.text && (
                                                <p
                                                    className={
                                                        styles.translation
                                                    }
                                                    dir='auto'
                                                    key={translation.language}
                                                    lang={translation.language}
                                                >
                                                    {translation.text}
                                                </p>
                                            ),
                                    )}
                                </blockquote>
                            ))}
                        </div>
                    </details>
                );
            })}
        </div>
    );
}
