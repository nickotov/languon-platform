import { fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { ExerciseLearningBlock } from '@languon/contracts';
import { localizedBlockLabels } from '../src/fsd/features/knowledge-notes/ui/learning-block-authoring/block-locales';
import { ExerciseSetDialog } from '../src/fsd/features/knowledge-notes/ui/learning-block-authoring/ui/exercise-set-dialog/exercise-set-dialog';
import { exerciseActivityExamples } from '../src/fsd/entities/learning-blocks';
import { render } from './render';

const choice = (text: string) => ({ id: crypto.randomUUID(), text });

const options = [choice('Paris'), choice('Lyon'), choice('Nice')];

const exercise = {
    id: crypto.randomUUID(),
    type: 'exercise',
    format: 'multiple-choice',
    question: 'Quelle ville ?',
    referenceAnswer: 'Lyon',
    explanation: 'La deuxième ville.',
    choices: options,
    correctChoiceId: options[1]!.id,
} satisfies ExerciseLearningBlock;

it('keeps each choice, its edits and its answer key together across removal and format switches', () => {
    const onApply = vi.fn((_blocks: ExerciseLearningBlock[]) => true);
    render(
        <ExerciseSetDialog
            exercises={[exercise]}
            sources={[]}
            labels={localizedBlockLabels('en')}
            onClose={vi.fn()}
            onApply={onApply}
        />,
    );

    fireEvent.change(screen.getByLabelText('Choice 2'), {
        target: { value: 'Lyon, en France' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Delete · Choice 1' }));
    expect(
        screen.getByRole('radio', { name: 'Correct answer · Choice 1' }),
    ).toBeChecked();

    fireEvent.change(screen.getByLabelText('Answer format'), {
        target: { value: 'free-text' },
    });

    fireEvent.change(screen.getByLabelText('Answer format'), {
        target: { value: 'multiple-choice' },
    });

    expect(screen.getByLabelText('Choice 1')).toHaveValue('Lyon, en France');
    fireEvent.click(screen.getByRole('button', { name: 'Apply to sheet' }));
    expect(onApply).toHaveBeenCalledWith([
        expect.objectContaining({
            choices: [
                { id: options[1]!.id, text: 'Lyon, en France' },
                options[2],
            ],
            correctChoiceId: options[1]!.id,
        }),
    ]);
});

it('requires a new correct answer when the selected option is deleted', () => {
    const onApply = vi.fn((_blocks: ExerciseLearningBlock[]) => true);
    render(
        <ExerciseSetDialog
            exercises={[exercise]}
            sources={[]}
            labels={localizedBlockLabels('en')}
            onClose={vi.fn()}
            onApply={onApply}
        />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete · Choice 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Apply to sheet' }));
    expect(onApply).not.toHaveBeenCalled();
    expect(screen.getByText('Choose the correct option.')).toBeVisible();
    fireEvent.click(
        screen.getByRole('radio', { name: 'Correct answer · Choice 2' }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Apply to sheet' }));
    expect(onApply).toHaveBeenCalledWith([
        expect.objectContaining({ correctChoiceId: options[2]!.id }),
    ]);
});

it('protects a named question until the author explicitly converts it', () => {
    const named = exerciseActivityExamples('en').find(
        ({ activity }) => activity.id === 'V02',
    )!;
    const onApply = vi.fn((_blocks: ExerciseLearningBlock[]) => true);
    render(
        <ExerciseSetDialog
            exercises={[named.block]}
            sources={named.sources}
            labels={localizedBlockLabels('en')}
            onClose={vi.fn()}
            onApply={onApply}
        />,
    );

    expect(
        screen.queryByRole('textbox', { name: 'Question', exact: true }),
    ).toBeNull();

    fireEvent.change(screen.getByLabelText('Why the answer is correct'), {
        target: { value: 'Revised explanation.' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Apply to sheet' }));
    expect(onApply).toHaveBeenLastCalledWith([
        expect.objectContaining({
            semantics: named.block.semantics,
            explanation: 'Revised explanation.',
            question: named.block.question,
        }),
    ]);

    const disclosure = screen.getByText('Convert to custom exercise', {
        selector: 'summary',
    });

    fireEvent.click(disclosure);
    fireEvent.click(
        screen.getByRole('button', { name: 'Convert to custom exercise' }),
    );

    fireEvent.change(
        screen.getByLabelText('Question', { selector: 'textarea' }),
        { target: { value: 'A different question?' } },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Apply to sheet' }));
    expect(onApply).toHaveBeenLastCalledWith([
        expect.objectContaining({
            question: 'A different question?',
            explanation: 'Revised explanation.',
        }),
    ]);

    expect(onApply.mock.lastCall?.[0]?.[0]).not.toHaveProperty('semantics');
});
