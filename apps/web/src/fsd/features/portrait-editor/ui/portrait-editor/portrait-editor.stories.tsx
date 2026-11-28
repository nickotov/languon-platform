import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { useState, type ComponentProps } from 'react';
import type { PortraitItems } from '@languon/contracts';
import { PortraitEditor } from './portrait-editor';
import { PortraitDetailsList } from '../portrait-details-list/portrait-details-list';
import { PortraitSummaryPanel } from '../portrait-summary-panel/portrait-summary-panel';
import { PortraitUpdateDiff } from '../portrait-update-diff/portrait-update-diff';
import { emptyPortraitItems } from '../../lib/items';

const initial: PortraitItems = {
    ...emptyPortraitItems(),
    languages: [{ language: 'fr', learning: true }],
    explanationLanguages: ['en'],
    goals: ['travel'],
    mixedLanguageFrequency: 'sometimes',
    mixedLanguage: true,
    mixingNote: 'English notes alongside French examples',
    notes: [
        {
            id: '22222222-2222-4222-8222-222222222222',
            topic: 'goals',
            text: 'Ask for travel information at the station.',
        },
    ],
};

function EditablePortrait({
    items: original,
    onChange,
    locale = 'en',
    ...rest
}: ComponentProps<typeof PortraitEditor>) {
    const [items, setItems] = useState(original);
    function update(value: PortraitItems) {
        setItems(value);
        onChange(value);
    }

    return (
        <>
            <PortraitEditor
                {...rest}
                items={items}
                onChange={update}
                locale={locale}
            />
            <PortraitSummaryPanel items={items} locale={locale} />
            <PortraitUpdateDiff
                before={original}
                after={items}
                locale={locale}
            />
            <PortraitDetailsList items={items} locale={locale} />
        </>
    );
}

const meta = {
    title: 'Features/Learner portrait/Preferences',
    component: PortraitEditor,
    args: { items: initial, onChange: fn(), locale: 'en' },
    render: (args) => <EditablePortrait {...args} />,
} satisfies Meta<typeof PortraitEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LearningFrench: Story = {};
export const EmptyPortrait: Story = { args: { items: emptyPortraitItems() } };
export const ReadOnly: Story = { args: { disabled: true } };
