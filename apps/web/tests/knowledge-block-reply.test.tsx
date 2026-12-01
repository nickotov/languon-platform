import { fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { ConversationMessageSchema } from '@languon/contracts';
import type { ConversationUIMessage } from '../src/fsd/entities/conversation';
import { TutorMessage } from '../src/fsd/widgets/contextual-assistant/ui/contextual-assistant/ui/tutor-message/tutor-message';
import { render } from './render';
import { lessonTurn, runId } from './lesson-run-fixture';

it.each(['succeeded', 'failed', 'none'] as const)(
    'uses the structured preview instead of offering its acknowledgement as prose (%s)',
    (state) => {
        const metadata = ConversationMessageSchema.parse({
            id: '11111111-1111-4111-8111-111111111111',
            conversationId: '22222222-2222-4222-8222-222222222222',
            turnId: '33333333-3333-4333-8333-333333333333',
            role: 'assistant',
            responseMetadata: {
                kind: 'learning-explanation',
                documentUse: true,
            },
            content: 'I prepared the vocabulary block. Review and apply it.',
            attachments: [],
            toolCalls:
                state === 'none'
                    ? []
                    : [
                          {
                              id: 'content-proposal',
                              name: 'propose_learning_content',
                              state,
                          },
                      ],
            status: 'complete',
            sourceVersion: 'draft:1',
            sourceProvenance: 'draft',
            createdAt: '2026-10-29T12:00:00.000Z',
        });
        const message: ConversationUIMessage = {
            id: metadata.id,
            role: 'assistant',
            metadata,
            parts: [{ type: 'text', text: metadata.content }],
        };
        const accepted = vi.fn(async () => 'applied' as const);
        render(
            <TutorMessage
                message={message}
                changed={false}
                turn={undefined}
                active={false}
                hasAssistant
                question='Create a vocabulary block'
                onRetry={vi.fn()}
                onAcceptWorkspaceProposal={accepted}
            />,
        );

        expect(
            document.querySelector('[data-assistant-content]'),
        ).toHaveTextContent(metadata.content);

        if (state === 'succeeded') {
            expect(
                screen.queryByRole('button', { name: 'Use in document' }),
            ).not.toBeInTheDocument();

            expect(
                screen.queryByText('Suggested document edit'),
            ).not.toBeInTheDocument();
        } else {
            expect(
                screen.getByRole('button', { name: 'Use in document' }),
            ).toBeInTheDocument();
        }

        expect(accepted).not.toHaveBeenCalled();
    },
);

it('leaves tool progress to the live activity and offers no prose insertion for a tool-only turn', () => {
    const metadata = ConversationMessageSchema.parse({
        id: '11111111-1111-4111-8111-111111111111',
        conversationId: '22222222-2222-4222-8222-222222222222',
        turnId: '33333333-3333-4333-8333-333333333333',
        role: 'assistant',
        content: '',
        attachments: [],
        toolCalls: [
            {
                id: 'block-tool',
                name: 'propose_learning_content',
                state: 'running',
            },
        ],
        status: 'streaming',
        sourceVersion: 'draft:1',
        sourceProvenance: 'draft',
        createdAt: '2026-10-29T12:00:00.000Z',
    });
    const message: ConversationUIMessage = {
        id: metadata.id,
        role: 'assistant',
        metadata,
        parts: [
            {
                type: 'tool-propose_learning_content',
                state: 'input-available',
                toolCallId: 'block-tool',
                input: {},
            },
        ],
    };

    render(
        <TutorMessage
            message={message}
            changed={false}
            turn={undefined}
            active
            hasAssistant
            question='Create vocabulary'
            onRetry={vi.fn()}
        />,
    );

    expect(
        screen.queryByText(/Preparing learning blocks/u),
    ).not.toBeInTheDocument();

    expect(
        screen.queryByRole('button', { name: 'Use in document' }),
    ).not.toBeInTheDocument();
});

it('routes a failed lesson stage through its run instead of ordinary chat Retry or prose insertion', () => {
    const metadata = ConversationMessageSchema.parse({
        id: runId,
        conversationId: runId,
        turnId: runId,
        role: 'assistant',
        content: 'Completed parts are saved.',
        attachments: [],
        toolCalls: [],
        responseMetadata: { kind: 'learning-explanation', documentUse: true },
        status: 'complete',
        sourceVersion: 'draft:1',
        sourceProvenance: 'draft',
        createdAt: '2026-11-16T00:00:00.000Z',
    });
    const message: ConversationUIMessage = {
        id: metadata.id,
        role: 'assistant',
        metadata,
        parts: [{ type: 'text', text: metadata.content }],
    };

    render(
        <TutorMessage
            message={message}
            changed={false}
            turn={{
                ...lessonTurn,
                status: 'failed',
                generationRunId: runId,
                outputLimitReached: true,
            }}
            active={false}
            hasAssistant
            question='Prepare the lesson'
            onRetry={vi.fn()}
            onContinue={vi.fn()}
            onAcceptWorkspaceProposal={vi.fn()}
        />,
    );

    expect(
        screen.queryByRole('button', { name: 'Retry' }),
    ).not.toBeInTheDocument();

    expect(
        screen.queryByRole('button', { name: 'Continue' }),
    ).not.toBeInTheDocument();

    expect(
        screen.queryByRole('button', { name: 'Use in document' }),
    ).not.toBeInTheDocument();
});

it('submits the chosen reading title only after a user selects it', () => {
    const titles = ['La démocratie en France', 'Le Conseil constitutionnel'];
    const metadata = ConversationMessageSchema.parse({
        id: runId,
        conversationId: runId,
        turnId: runId,
        role: 'assistant',
        content: 'Which reading should the dialogue discuss?',
        attachments: [],
        toolCalls: [],
        responseMetadata: {
            kind: 'clarification',
            documentUse: false,
            readingChoices: titles,
        },
        status: 'complete',
        sourceVersion: 'draft:1',
        sourceProvenance: 'draft',
        createdAt: '2026-11-16T00:00:00.000Z',
    });
    const choose = vi.fn();
    const props = {
        message: {
            id: runId,
            role: 'assistant',
            metadata,
            parts: [{ type: 'text', text: metadata.content }],
        } as ConversationUIMessage,
        changed: false,
        turn: undefined,
        active: false,
        hasAssistant: true,
        question: 'Generate a dialogue about our reading',
        onRetry: vi.fn(),
    };
    const view = render(<TutorMessage {...props} onChooseReading={choose} />);
    expect(choose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: titles[1]! }));
    expect(choose).toHaveBeenCalledExactlyOnceWith(titles[1]);
    view.unmount();
    render(<TutorMessage {...props} />);
    expect(
        screen.queryByRole('button', { name: titles[1]! }),
    ).not.toBeInTheDocument();
});

it('opens the source picker from a generated block clarification without submitting an answer', () => {
    const metadata = ConversationMessageSchema.parse({
        id: runId,
        conversationId: runId,
        turnId: runId,
        role: 'assistant',
        content: 'Which vocabulary should I revise?',
        attachments: [],
        toolCalls: [],
        responseMetadata: {
            kind: 'clarification',
            documentUse: false,
            chooseBlock: true,
        },
        status: 'complete',
        sourceVersion: 'draft:1',
        sourceProvenance: 'draft',
        createdAt: '2026-11-16T00:00:00.000Z',
    });
    const choose = vi.fn();
    render(
        <TutorMessage
            message={{
                id: runId,
                role: 'assistant',
                metadata,
                parts: [{ type: 'text', text: metadata.content }],
            }}
            changed={false}
            turn={undefined}
            active={false}
            hasAssistant
            question='Translate it'
            onRetry={vi.fn()}
            onChooseBlock={choose}
        />,
    );

    expect(choose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Choose a block' }));
    expect(choose).toHaveBeenCalledOnce();
});

const receipt =
    'Le contenu est prêt à être relu. Appliquer la proposition modifie le brouillon ; enregistrer le publie.';

it.each([
    { content: receipt, grouped: true, visible: false },
    { content: receipt, grouped: false, visible: true },
    {
        content: receipt + '\n\nLes exemples sont traduits en russe.',
        grouped: true,
        visible: true,
    },
])(
    'suppresses only a standalone publication receipt represented by its lesson ($grouped, $visible)',
    ({ content, grouped, visible }) => {
        const metadata = ConversationMessageSchema.parse({
            id: runId,
            conversationId: runId,
            turnId: runId,
            role: 'assistant',
            content,
            attachments: [],
            toolCalls: [
                {
                    id: 'publication',
                    name: 'propose_learning_content',
                    state: 'succeeded',
                },
            ],
            status: 'complete',
            sourceVersion: '1',
            sourceProvenance: 'saved',
            createdAt: '2026-11-16T00:00:00.000Z',
        });
        const { container } = render(
            <TutorMessage
                message={{
                    id: metadata.id,
                    role: 'assistant',
                    metadata,
                    parts: [{ type: 'text', text: content }],
                }}
                turn={lessonTurn}
                changed={false}
                active={false}
                hasAssistant
                question='Préparez un lexique.'
                onRetry={vi.fn()}
                lesson={grouped ? <div>Lexique politique</div> : null}
            />,
        );

        expect(
            Boolean(container.querySelector('[data-assistant-content]')),
        ).toBe(visible);

        expect(
            Boolean(
                screen.queryByRole('button', { name: 'Copy', exact: true }),
            ),
        ).toBe(visible);
    },
);
