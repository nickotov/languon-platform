import { fireEvent, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { DiscussedMaterials } from '../src/fsd/widgets/contextual-assistant/ui/contextual-assistant/ui/discussed-materials/discussed-materials';
import { render } from './render';

const blockId = 'c94a9088-485b-4ce0-83ec-573e2f10c963';
const passageId = '1c64794c-ced7-4461-a773-985b70bf1d5e';
const label = `Block ${blockId}; segment ${passageId}`;
const contents = JSON.stringify({
    blockId,
    segment: { text: 'Les citoyens votent.' },
    translations: [{ language: 'ru', text: 'Граждане голосуют.' }],
});

it('groups saved excerpts under their original material title and preserves both languages', () => {
    const { container } = render(
        <DiscussedMaterials
            blocks={[]}
            attachments={[
                {
                    id: blockId,
                    label: `Learning block ${blockId} (bilingual-text)`,
                    content: JSON.stringify({
                        id: blockId,
                        type: 'bilingual-text',
                        title: 'Les élections',
                        language: 'fr',
                    }),
                },
                {
                    id: 'a',
                    label: label + ' — excerpt 2/2',
                    content: contents.slice(25),
                },
                {
                    id: 'b',
                    label: label + ' — excerpt 1/2',
                    content: contents.slice(0, 25),
                },
            ]}
        />,
    );

    expect(container.querySelectorAll('details')).toHaveLength(1);
    fireEvent.click(screen.getByText('Les élections'));
    expect(screen.getByText('Les citoyens votent.')).toHaveAttribute(
        'lang',
        'fr',
    );

    expect(screen.getByText('Граждане голосуют.')).toHaveAttribute(
        'lang',
        'ru',
    );

    expect(container.textContent).not.toContain(blockId);
    expect(container.textContent).not.toContain('"segment"');
});

it('keeps a readable material label for an incomplete structural excerpt and preserves ordinary pasted text', () => {
    const { container } = render(
        <DiscussedMaterials
            blocks={[{ id: blockId, type: 'bilingual-text', title: 'Reading' }]}
            attachments={[
                {
                    id: passageId,
                    label: label + ' — excerpt 2/3',
                    content: 'tions":[{"language":',
                },
                {
                    id: 'plain',
                    label: 'My notes',
                    content: 'Ils votent demain.',
                },
            ]}
        />,
    );

    expect(screen.getByText('Reading')).toBeVisible();
    fireEvent.click(screen.getByText('My notes'));
    expect(screen.getByText('Ils votent demain.')).toBeVisible();
    expect(container.textContent).not.toContain('language');
});

it('shows only retained prose from partial document reads and hides fragments of serialized proposals', () => {
    const { container } = render(
        <DiscussedMaterials
            blocks={[]}
            attachments={[
                {
                    id: 'p1',
                    label: 'Le scrutin — excerpt 2/5',
                    content: 'Chaque électeur dispose d’une voix.',
                },
                {
                    id: 'p2',
                    label: 'Le scrutin — excerpt 4/5',
                    content: 'Les résultats sont annoncés le soir.',
                },
                {
                    id: 'structural',
                    label: 'Vocabulaire — excerpt 2/5',
                    content: 'scrutin","translation":"vote"},{',
                },
            ]}
        />,
    );

    expect(container.querySelectorAll('details')).toHaveLength(1);
    fireEvent.click(screen.getByText('Le scrutin'));
    expect(
        screen.getByText('Chaque électeur dispose d’une voix.'),
    ).toBeVisible();

    expect(
        screen.getByText('Les résultats sont annoncés le soir.'),
    ).toBeVisible();

    expect(screen.getByText('Vocabulaire')).toBeVisible();
    expect(container.textContent).not.toContain('"translation"');
});
