import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { localizedBlockLabels } from '../../block-locales';
import { BlockFormDialog } from './block-form-dialog';

const audioId = '45d761ec-bcdb-44ca-a2f4-c16ff8d34209';
const segmentId = '51c86b73-d9bf-4123-9d2b-8a6c0ad7b29f';
const meta = {
    title: 'Knowledge/Audio block editor',
    component: BlockFormDialog,
    args: {
        kind: 'audio',
        labels: localizedBlockLabels('ru'),
        sources: [],
        block: {
            id: audioId,
            type: 'audio',
            title: 'Une annonce à la gare',
            language: 'fr',
            transcript: {
                language: 'fr',
                segments: [
                    {
                        id: segmentId,
                        text: 'Le train pour Paris partira du quai numéro quatre.',
                    },
                ],
            },
        },
        relatedExercises: [
            {
                type: 'exercise',
                id: 'e0e6e773-b959-41a9-a85a-282080d8871d',
                format: 'free-text',
                question: 'De quel quai part le train pour Paris ?',
                referenceAnswer: 'Du quai numéro quatre.',
                explanation: 'L’annonce précise le numéro du quai de départ.',
                source: { blockId: audioId, segmentIds: [segmentId] },
            },
        ],
        onApply: fn(() => true),
        onApplyAudio: fn(() => true),
        onClose: fn(),
    },
} satisfies Meta<typeof BlockFormDialog>;

export default meta;
export const AttachedQuestion: StoryObj<typeof meta> = {};
