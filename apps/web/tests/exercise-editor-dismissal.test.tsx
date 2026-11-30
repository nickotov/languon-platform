import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ExerciseLearningBlock } from '@languon/contracts';
import { localizedBlockLabels } from '../src/fsd/features/knowledge-notes/ui/learning-block-authoring/block-locales';
import { BlockFormDialog } from '../src/fsd/features/knowledge-notes/ui/learning-block-authoring/ui/block-form-dialog/block-form-dialog';
import { ExerciseSetDialog } from '../src/fsd/features/knowledge-notes/ui/learning-block-authoring/ui/exercise-set-dialog/exercise-set-dialog';
import { render } from './render';

const labels = localizedBlockLabels('en');
const question: ExerciseLearningBlock = {
    id: '22332d93-69cb-42a6-9630-d95e7bd107b5',
    type: 'exercise',
    format: 'free-text',
    question: 'Où est la gare ?',
    referenceAnswer: 'En face du parc.',
    explanation: 'Le texte situe la gare en face du parc.',
};

afterEach(cleanup);

describe('exercise editor dismissal', () => {
    it.each([false, true])(
        'closes an untouched set immediately (existing=%s)',
        (existing) => {
            const close = vi.fn();
            render(
                <ExerciseSetDialog
                    exercises={existing ? [question] : []}
                    sources={[]}
                    labels={labels}
                    onApply={vi.fn()}
                    onClose={close}
                />,
            );

            fireEvent.click(
                screen.getByRole('button', { name: 'Add a title' }),
            );

            expect(
                screen.getByRole('button', {
                    name: existing ? 'Apply to sheet' : 'Add to sheet',
                }),
            ).toBeDisabled();

            fireEvent.click(screen.getByRole('button', { name: 'Close' }));
            expect(close).toHaveBeenCalledOnce();
        },
    );

    it.each(['set', 'single', 'audio'] as const)(
        'protects an invalid edit and closes quietly after restoring it in %s',
        (kind) => {
            const close = vi.fn();
            const props = {
                labels,
                sources: [],
                onClose: close,
                onApply: vi.fn(),
            };

            if (kind === 'set') {
                render(<ExerciseSetDialog {...props} exercises={[question]} />);
            } else if (kind === 'single') {
                render(
                    <BlockFormDialog
                        {...props}
                        kind='exercise'
                        block={question}
                    />,
                );
            } else {
                render(
                    <BlockFormDialog
                        {...props}
                        kind='audio'
                        block={{
                            id: 'f4037027-6cdf-40af-af71-8d78e38fa69b',
                            type: 'audio',
                            language: 'fr',
                        }}
                        relatedExercises={[question]}
                        onApplyAudio={vi.fn()}
                    />,
                );
            }

            const prompt = screen.getByRole('textbox', {
                name: 'Question',
                exact: true,
            });

            fireEvent.change(prompt, { target: { value: '' } });
            fireEvent.click(
                screen.getByRole('button', { name: 'Close editor' }),
            );

            expect(screen.getByRole('alertdialog')).toBeVisible();
            expect(close).not.toHaveBeenCalled();
            fireEvent.click(
                screen.getByRole('button', { name: 'Keep editing' }),
            );

            expect(prompt).toHaveValue('');
            fireEvent.change(prompt, { target: { value: question.question } });
            expect(
                screen.getByRole('button', { name: 'Apply to sheet' }),
            ).toBeDisabled();

            fireEvent.click(screen.getByRole('button', { name: 'Close' }));
            expect(close).toHaveBeenCalledOnce();
        },
    );

    it('returns to a changed draft on Escape and discards only on explicit confirmation', () => {
        const close = vi.fn();
        render(
            <ExerciseSetDialog
                exercises={[]}
                sources={[]}
                labels={labels}
                onClose={close}
                onApply={vi.fn()}
            />,
        );

        const dialog = screen.getByRole('dialog');
        const prompt = screen.getByRole('textbox', {
            name: 'Question',
            exact: true,
        });

        fireEvent.change(prompt, { target: { value: 'Où habites-tu ?' } });
        fireEvent.click(dialog);
        expect(screen.getByRole('alertdialog')).toBeVisible();
        fireEvent(dialog, new Event('cancel', { cancelable: true }));
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
        expect(prompt).toHaveValue('Où habites-tu ?');
        expect(close).not.toHaveBeenCalled();
        fireEvent(dialog, new Event('cancel', { cancelable: true }));
        fireEvent.click(
            screen.getByRole('button', { name: 'Discard changes' }),
        );

        expect(close).toHaveBeenCalledOnce();
    });

    it('keeps the last standalone question and allows removing the last audio question', () => {
        const callbacks = {
            onClose: vi.fn(),
            onApply: vi.fn(),
            labels,
            sources: [],
        };
        const standalone = render(
            <ExerciseSetDialog {...callbacks} exercises={[question]} />,
        );

        expect(
            screen.getByRole('button', {
                name: /Delete: Question 1.*at least one question/,
            }),
        ).toBeDisabled();

        standalone.unmount();

        const onApplyAudio = vi.fn(() => true);
        render(
            <BlockFormDialog
                {...callbacks}
                kind='audio'
                block={{
                    id: 'f4037027-6cdf-40af-af71-8d78e38fa69b',
                    type: 'audio',
                    language: 'fr',
                }}
                relatedExercises={[question]}
                onApplyAudio={onApplyAudio}
            />,
        );

        fireEvent.click(
            screen.getByRole('button', { name: 'Delete: Question 1' }),
        );

        expect(
            screen.getByRole('button', { name: 'Add question' }),
        ).toHaveFocus();

        fireEvent.click(screen.getByRole('button', { name: 'Apply to sheet' }));
        expect(onApplyAudio).toHaveBeenCalledWith(
            expect.objectContaining({ type: 'audio' }),
            [],
        );
    });

    it('removes the discard warning after adding and removing a question', () => {
        const close = vi.fn();
        render(
            <ExerciseSetDialog
                exercises={[question]}
                labels={labels}
                sources={[]}
                onClose={close}
                onApply={vi.fn()}
            />,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Add question' }));
        fireEvent.click(
            screen.getByRole('button', { name: 'Delete: Question 2' }),
        );

        fireEvent.click(screen.getByRole('button', { name: 'Close' }));
        expect(close).toHaveBeenCalledOnce();
    });
});

it('reopens and focuses invalid accepted answers on each standalone Apply, then accepts a corrected retry', () => {
    const apply = vi.fn(() => true);
    render(
        <BlockFormDialog
            kind='exercise'
            block={question}
            sources={[]}
            labels={labels}
            onApply={apply}
            onClose={vi.fn()}
        />,
    );

    const alternatives = screen.getByLabelText(
        'Other accepted answers (one per line)',
    );
    const section = alternatives.closest('details')!;
    const button = screen.getByRole('button', { name: 'Apply to sheet' });
    const answers = Array.from(
        { length: 21 },
        (_, index) => 'Réponse ' + (index + 1),
    );

    section.open = true;
    fireEvent.change(alternatives, { target: { value: answers.join('\n') } });
    for (let attempt = 0; attempt < 2; attempt++) {
        section.open = false;
        button.focus();
        fireEvent.click(button);
        expect(section.open).toBe(true);
        expect(alternatives).toHaveFocus();
        expect(alternatives).toHaveAccessibleDescription(/up to 20 answers/i);
        expect(apply).not.toHaveBeenCalled();
    }

    fireEvent.change(alternatives, {
        target: { value: answers.slice(0, 20).join('\n') },
    });

    fireEvent.click(button);
    expect(apply).toHaveBeenCalledWith(
        expect.objectContaining({ acceptedAnswers: answers.slice(0, 20) }),
    );
});
