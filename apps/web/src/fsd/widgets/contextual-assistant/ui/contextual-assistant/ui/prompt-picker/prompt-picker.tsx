import { cloneElement, isValidElement, type ReactElement } from 'react';
import { BookOpen, ChevronRight, Layers, ListChecks } from 'lucide-react';
import { exerciseActivityCatalog } from '@languon/contracts';
import { ExerciseActivityBrowser } from '@/fsd/entities/learning-blocks';
import { CommandMenu, CommandMenuItem } from '@/fsd/shared/ui';
import { useGeneratedBlockHistory } from '@/fsd/features/knowledge-notes';
import type { PromptPickerProps } from './types';
import { BlockRow } from './ui/block-row/block-row';
import { promptCopy } from '../../../../lib/prompt-copy';
import { usePromptPickerNavigation } from '../../../../hooks/use-prompt-picker-navigation';
import { WorkspaceReferencePicker } from '../workspace-reference-picker/workspace-reference-picker';
import type { WorkspaceReferencePickerProps } from '../workspace-reference-picker/types';
import styles from '../../../styles/contextual-assistant-prompt-common.module.css';

export function PromptPicker({
    locale,
    blocks,
    generated = [],
    texts,
    keepSourceFocus = false,
    onResumeTyping,
    onExercise,
    onBlock,
    onPreview,
    onClose,
}: PromptPickerProps) {
    const copy = promptCopy(locale);
    const history = useGeneratedBlockHistory();
    function review(id: string) {
        onClose();
        history?.openReview(id);
    }

    const { rootRef, group, query, changeGroup, search, rememberScroll } =
        usePromptPickerNavigation();
    let title = copy.title;
    let searchLabel = copy.searchAll;
    if (group === 'exercises') {
        title = copy.exercises;
        searchLabel = copy.searchExercises;
    } else if (group === 'generated') {
        title = copy.generated;
    } else if (group === 'blocks') {
        title = copy.blocks;
        searchLabel = copy.search;
    }

    function root() {
        changeGroup('root');
    }

    function exercises() {
        changeGroup('exercises');
    }

    function generatedBlocks() {
        changeGroup('generated');
    }

    function documentBlocks() {
        changeGroup('blocks');
    }

    function textReferences() {
        changeGroup('texts');
    }

    const normalized = query.trim().toLocaleLowerCase(locale);
    const matches = blocks.filter((block) =>
        `${block.type} ${block.title}`
            .toLocaleLowerCase(locale)
            .includes(normalized),
    );
    const generatedMatches = generated.filter((block) =>
        (block.type + ' ' + block.title)
            .toLocaleLowerCase(locale)
            .includes(normalized),
    );
    const textsMatch = copy.texts
        .toLocaleLowerCase(locale)
        .includes(normalized);
    let embeddedTexts = texts;
    if (isValidElement(texts) && texts.type === WorkspaceReferencePicker) {
        embeddedTexts = cloneElement(
            texts as ReactElement<WorkspaceReferencePickerProps>,
            {
                active: group === 'texts',
                onBack: root,
                onClose,
                onResumeTyping,
            },
        );
    }

    const activitiesMatch = exerciseActivityCatalog.some((activity) => {
        const display = activity.locales[locale];

        return `${activity.id} ${display.name} ${display.description}`
            .toLocaleLowerCase(locale)
            .includes(normalized);
    });
    const hasGlobalQuery = group === 'root' && Boolean(query.trim());

    return (
        <div ref={rootRef} onScrollCapture={rememberScroll}>
            <div hidden={group === 'texts'}>
                <CommandMenu
                    title={title}
                    closeLabel={copy.close}
                    onClose={onClose}
                    backLabel={copy.back}
                    onBack={group === 'root' ? undefined : root}
                    searchLabel={searchLabel}
                    query={query}
                    onQueryChange={search}
                    autoFocusSearch={!keepSourceFocus || group !== 'root'}
                    onResumeTyping={onResumeTyping}
                >
                    {group === 'root' && !hasGlobalQuery && (
                        <>
                            <CommandMenuItem
                                icon={<ListChecks size={18} />}
                                label={copy.exercises}
                                trailing={
                                    <>
                                        <span className={styles.count}>
                                            {exerciseActivityCatalog.length}
                                        </span>
                                        <ChevronRight size={14} />
                                    </>
                                }
                                onSelect={exercises}
                            />
                            <CommandMenuItem
                                icon={<Layers size={18} />}
                                label={copy.blocks}
                                trailing={
                                    <>
                                        <span className={styles.count}>
                                            {blocks.length}
                                        </span>
                                        <ChevronRight size={14} />
                                    </>
                                }
                                onSelect={documentBlocks}
                            />
                            {(generated.length > 0 || history?.loadEarlier) && (
                                <CommandMenuItem
                                    icon={<Layers size={18} />}
                                    label={copy.generated}
                                    trailing={<ChevronRight size={14} />}
                                    onSelect={generatedBlocks}
                                />
                            )}
                            <CommandMenuItem
                                icon={<BookOpen size={18} />}
                                label={copy.texts}
                                trailing={<ChevronRight size={14} />}
                                onSelect={textReferences}
                            />
                        </>
                    )}
                    {(group === 'exercises' || hasGlobalQuery) && (
                        <ExerciseActivityBrowser
                            compact
                            hideSearch
                            hideEmpty={hasGlobalQuery}
                            locale={locale}
                            query={query}
                            onChoose={onExercise}
                            onPreview={onPreview}
                        />
                    )}
                    {(group === 'blocks' || hasGlobalQuery) && (
                        <>
                            {hasGlobalQuery && matches.length > 0 && (
                                <p className={styles.caption}>{copy.blocks}</p>
                            )}
                            {matches.map((block) => (
                                <BlockRow
                                    key={block.id}
                                    block={block}
                                    onChoose={onBlock}
                                />
                            ))}
                            {group === 'blocks' && matches.length === 0 && (
                                <p className={styles.empty}>{copy.empty}</p>
                            )}
                        </>
                    )}
                    {(group === 'generated' || hasGlobalQuery) && (
                        <>
                            {hasGlobalQuery && generatedMatches.length > 0 && (
                                <p className={styles.caption}>
                                    {copy.generated}
                                </p>
                            )}
                            {generatedMatches.map((block) => (
                                <BlockRow
                                    key={block.proposalId + '/' + block.id}
                                    block={block}
                                    source={block}
                                    onChoose={onBlock}
                                    onReview={history && review}
                                    reviewLabel={copy.review}
                                />
                            ))}
                            {history?.loadEarlier && (
                                <CommandMenuItem
                                    label={copy.earlier}
                                    onSelect={history.loadEarlier}
                                    disabled={history.loading}
                                />
                            )}
                            {group === 'generated' &&
                                !history?.loadEarlier &&
                                !generatedMatches.length && (
                                    <p className={styles.empty}>
                                        {copy.noResults}
                                    </p>
                                )}
                        </>
                    )}
                    {hasGlobalQuery &&
                        !generatedMatches.length &&
                        !activitiesMatch &&
                        !matches.length &&
                        !textsMatch && (
                            <p className={styles.empty} role='status'>
                                {copy.noResults}
                            </p>
                        )}
                    {hasGlobalQuery && textsMatch && (
                        <CommandMenuItem
                            icon={<BookOpen size={18} />}
                            label={copy.texts}
                            trailing={<ChevronRight size={14} />}
                            onSelect={textReferences}
                        />
                    )}
                </CommandMenu>
            </div>
            <div hidden={group !== 'texts'}>{embeddedTexts}</div>
        </div>
    );
}
