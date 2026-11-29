import {
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import {
    ExerciseReset,
    ExerciseResetError,
    LearningBlockView,
} from '@/fsd/entities/learning-blocks';
import { defaultBlockLabels } from '@/fsd/features/knowledge-notes/ui/learning-block-authoring/block-labels';

it('requires confirmation before erasing personal attempts from the exercise menu', async () => {
    const erase = vi.fn(async () => {});
    render(
        <LearningBlockView
            block={{
                id: '11111111-1111-4111-8111-111111111111',
                type: 'exercise',
                format: 'free-text',
                question: 'Où va le voyageur ?',
                explanation: 'Il va à Lyon.',
                referenceAnswer: 'À Lyon.',
            }}
            labels={{ ...defaultBlockLabels, locale: 'fr' }}
            onResetExercise={erase}
        />,
    );

    const actions = screen.getByRole('button', {
        name: 'Autres actions pour cet exercice',
    });

    fireEvent.click(actions);
    fireEvent.click(
        await screen.findByRole('menuitem', {
            name: 'Réinitialiser l’exercice',
        }),
    );

    const dialog = await screen.findByRole('alertdialog', {
        name: 'Réinitialiser l’exercice ?',
    });

    expect(erase).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Annuler' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(erase).not.toHaveBeenCalled();
    fireEvent.click(actions);
    fireEvent.click(
        await screen.findByRole('menuitem', {
            name: 'Réinitialiser l’exercice',
        }),
    );

    fireEvent.click(
        screen.getByRole('button', { name: 'Effacer les tentatives' }),
    );

    await waitFor(() =>
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );

    expect(erase).toHaveBeenCalledTimes(1);
});

it('keeps the document confirmation open after a busy response and allows retry', async () => {
    const erase = vi
        .fn()
        .mockRejectedValueOnce(new ExerciseResetError('busy'))
        .mockResolvedValue(undefined);

    render(<ExerciseReset scope='document' onReset={erase} />);
    fireEvent.click(
        screen.getByRole('button', { name: 'Reset all exercises' }),
    );

    const dialog = await screen.findByRole('alertdialog', {
        name: 'Reset all exercises?',
    });
    const confirm = within(dialog).getByRole('button', {
        name: 'Erase attempts',
    });

    fireEvent.click(confirm);
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
        'An exercise check is still running.',
    );

    fireEvent.click(confirm);
    await waitFor(() =>
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );

    expect(erase).toHaveBeenCalledTimes(2);
    expect(erase.mock.calls[0]?.[0]).toEqual(expect.any(String));
    expect(erase.mock.calls[0]?.[0]).toBe(erase.mock.calls[1]?.[0]);
});
