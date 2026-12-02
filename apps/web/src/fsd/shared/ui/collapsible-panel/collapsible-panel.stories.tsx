import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useId, useState } from 'react';
import { CollapsiblePanel } from './collapsible-panel';
import { Button } from '../button/button';

function Example() {
    const [open, setOpen] = useState(false);
    const id = useId();

    return (
        <>
            <Button
                aria-expanded={open}
                aria-controls={id}
                onClick={() => setOpen((previous) => !previous)}
            >
                Examples
            </Button>
            <CollapsiblePanel open={open} id={id}>
                <p>Le débat commence.</p>
            </CollapsiblePanel>
        </>
    );
}

const meta = {
    title: 'Shared/Collapsible panel',
    component: CollapsiblePanel,
    render: Example,
} satisfies Meta<typeof CollapsiblePanel>;

export default meta;
export const Disclosure: StoryObj<typeof meta> = {
    args: { id: 'example', open: false, children: null },
};
