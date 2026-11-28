import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TextReading } from './text-reading';
import {
    storyApi,
    withStorySession,
    storyRequest,
    storyId,
} from '../../../../../../.storybook/session-fixture';
import type { TextDocument } from '@languon/contracts';
const document = {
    id: storyId,
    title: 'At the market',
    sourceLanguage: 'fr',
    targetLanguage: 'en',
    sourceText: 'Bonjour, combien coûtent les pommes ?',
    folderId: null,
    alignment: null,
    status: 'draft',
    lifecycle: 'active',
    version: 1,
    createdAt: '2026-05-01T00:00:00Z',
    updatedAt: '2026-05-01T00:00:00Z',
} satisfies TextDocument;
const meta = {
    component: TextReading,
    title: 'Features/Texts/Reading',
    args: {
        document,
        collectionActorKey: storyId,
        matchMode: false,
        requestWithSession: storyRequest,
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof TextReading>;

export default meta;
type Story = StoryObj<typeof meta>;
export const SourceText: Story = {};
export const ExpiredPreview: Story = { args: { previewExpired: true } };
