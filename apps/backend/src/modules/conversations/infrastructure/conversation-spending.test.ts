import { describe, expect, it } from 'vitest';
import {
    allocateConversationCredits,
    conversationSpendingLimit,
} from './conversation-spending';

const combined = {
    totalAuthorizedBudgetMilli: 80n,
    textCustomerPays: true,
    speechCustomerPays: true,
    textForecast: { customerCreditsMilli: 60n },
};

describe('conversation credit allocation', () => {
    it.each([
        // Admission rejects non-positive speech headroom before using the text amount.
        [0n, -60n, 60n],
        [60n, 0n, 60n],
        [61n, 1n, 60n],
        [100n, 20n, 60n],
    ])(
        'allocates from balance %s under the consent cap',
        (availableCredits, speechMaximumMilli, authorizedBudgetMilli) => {
            expect(
                allocateConversationCredits({ ...combined, availableCredits }),
            ).toMatchObject({
                speechMaximumMilli,
                authorizedBudgetMilli,
            });
        },
    );

    it('does not reserve part of the speech allowance for operator-funded text', () => {
        expect(
            allocateConversationCredits({
                ...combined,
                availableCredits: 70n,
                textCustomerPays: false,
            }),
        ).toEqual({
            availableCombined: 70n,
            authorizedBudgetMilli: 80n,
            speechMaximumMilli: 70n,
        });
    });
});

it('limits wallet and prior holds without inheriting an operator planner allowance', () => {
    const input = {
        configuredBudgetMilli: 80n,
        availableCredits: 100n,
        vocabularyWallet: true,
        textCustomerPays: true,
        recordingConsent: undefined,
        priorMaximum: '50',
        automatic: false,
    };

    expect(conversationSpendingLimit(input)).toBe(50n);
    expect(
        conversationSpendingLimit({ ...input, recordingConsent: '20' }),
    ).toBe(20n);

    expect(
        conversationSpendingLimit({ ...input, priorMaximum: undefined }),
    ).toBe(100n);

    expect(
        conversationSpendingLimit({ ...input, textCustomerPays: false }),
    ).toBe(80n);

    expect(
        conversationSpendingLimit({
            ...input,
            textCustomerPays: false,
            automatic: true,
        }),
    ).toBe(50n);
});
