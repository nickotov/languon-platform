import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import type { LearningBlock } from '@languon/contracts';
import { localizedBlockLabels } from '../../block-locales';
import { ExerciseSourcePicker } from './exercise-source-picker';

const reading = {
    id: '00000000-0000-4000-8000-000000000001',
    type: 'bilingual-text',
    title: 'La démocratie française aujourd’hui',
    language: 'fr',
    segments: [
        {
            id: '00000000-0000-4000-8000-000000000002',
            text: 'La démocratie française repose sur des élections libres, des institutions représentatives et la participation des citoyens.',
        },
        {
            id: '00000000-0000-4000-8000-000000000003',
            text: 'Au-delà du vote, les citoyens peuvent prendre la parole dans une réunion publique, rejoindre une association ou interpeller leurs représentants. Ces manières de participer sont complémentaires et offrent à chacun une occasion de contribuer aux décisions qui concernent sa commune.',
        },
    ],
    translations: [],
} satisfies LearningBlock;

const meta = {
    title: 'Knowledge/Exercise hint source',
    component: ExerciseSourcePicker,
    args: {
        sources: [reading],
        labels: localizedBlockLabels('ru'),
        initial: {
            blockId: reading.id,
            segmentIds: reading.segments.map((segment) => segment.id),
        },
    },
} satisfies Meta<typeof ExerciseSourcePicker>;

export default meta;
type Story = StoryObj<typeof meta>;
export const LinkedSource: Story = {};
export const LongPassages: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByText('Источник подсказки'));
        const first = canvas.getByRole('checkbox', {
            name: reading.segments[0]!.text,
        });

        await expect(first).toBeChecked();
        await userEvent.click(
            canvas.getByRole('button', { name: 'Показать фрагмент полностью' }),
        );

        await expect(
            canvas.getByRole('checkbox', { name: reading.segments[1]!.text }),
        ).toBeChecked();

        await userEvent.click(first);
        await expect(canvas.getByText(/Выбрано фрагментов: 1/)).toBeVisible();
    },
};

export const ProtectedPassages: Story = {
    args: { readOnly: true },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByText('Источник подсказки'));
        await expect(canvas.getByText(reading.segments[0]!.text)).toBeVisible();
        await expect(canvas.queryByRole('checkbox')).toBeNull();
    },
};
