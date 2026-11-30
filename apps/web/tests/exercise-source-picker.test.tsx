import type { LearningBlock } from '@languon/contracts';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { defaultAuthoringLabels } from '../src/fsd/features/knowledge-notes/ui/learning-block-authoring/block-labels';
import { ExerciseSourcePicker } from '../src/fsd/features/knowledge-notes/ui/learning-block-authoring/ui/exercise-source-picker/exercise-source-picker';
import { render } from './render';

const source: LearningBlock = {
    id: '00000000-0000-4000-8000-000000000001',
    type: 'bilingual-text',
    language: 'fr',
    title: 'Texte',
    translations: [],
    segments: [
        {
            id: '00000000-0000-4000-8000-000000000002',
            text: 'Une phrase. '.repeat(24) + 'Fin.',
        },
        {
            id: '00000000-0000-4000-8000-000000000003',
            text: 'Une autre phrase.',
        },
    ],
};

it('can reveal a complete passage without selecting it and posts collapsed selections', async () => {
    const user = userEvent.setup();
    const { container } = render(
        <form>
            <ExerciseSourcePicker
                sources={[source]}
                labels={defaultAuthoringLabels}
                initial={undefined}
            />
        </form>,
    );
    const summary = screen.getByText('Hint source');
    await user.click(summary);
    await user.selectOptions(
        screen.getByRole('combobox', { name: 'Hint source' }),
        source.id,
    );

    await user.click(screen.getByRole('button', { name: 'Show full passage' }));
    const first = screen.getByRole('checkbox', { name: /Fin\.$/u });
    expect(first).not.toBeChecked();
    await user.click(first);
    await user.click(summary);
    expect(container.querySelector('details')).not.toHaveAttribute('open');
    const values = new FormData(container.querySelector('form')!);
    expect(values.getAll('sourceSegmentIds')).toEqual([source.segments[0]!.id]);
    expect(values.get('sourceBlockId')).toBe(source.id);
});

it.each([false, true])(
    'retains a missing source and its complete ordered selection when readOnly=%s',
    (readOnly) => {
        const initial = {
            blockId: source.id,
            segmentIds: source.segments.map((segment) => segment.id).reverse(),
        };
        const { container } = render(
            <form>
                <ExerciseSourcePicker
                    sources={[]}
                    labels={defaultAuthoringLabels}
                    initial={initial}
                    readOnly={readOnly}
                />
            </form>,
        );
        const values = new FormData(container.querySelector('form')!);
        expect(values.get('sourceBlockId')).toBe(initial.blockId);
        expect(values.getAll('sourceSegmentIds')).toEqual(initial.segmentIds);
    },
);

it('reveals source validation and associates recovery instructions with the control', async () => {
    const props = {
        sources: [source],
        labels: defaultAuthoringLabels,
        initial: { blockId: source.id, segmentIds: [] },
    };
    const { rerender } = render(<ExerciseSourcePicker {...props} />);
    rerender(<ExerciseSourcePicker {...props} invalid />);
    const select = screen.getByRole('combobox', { name: 'Hint source' });
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAccessibleDescription(
        'Select at least one passage or unlink the source.',
    );

    await userEvent
        .setup()
        .click(screen.getByRole('checkbox', { name: 'Une autre phrase.' }));

    expect(select).not.toHaveAttribute('aria-invalid', 'true');
});
