import type { ActionAllowanceQuote } from '@languon/contracts';
import { formatCreditMilli } from './exact-credit-amount';

interface QuoteDraft {
    id: string;
    ownerId: string;
    conversationId: string;
    requestId: string;
    fingerprint: string;
    authorizationFingerprint: string;
    heldMilli: bigint;
    outputAllowance: number;
    expiresAt: Date;
}

export class ActionAllowanceConfirmationRequired extends Error {
    readonly code = 'action_confirmation_required';
    constructor(public readonly draft: QuoteDraft) {
        super('Confirm the available output allowance before sending.');
    }

    get quote(): ActionAllowanceQuote {
        return {
            id: this.draft.id,
            maximumCredits: formatCreditMilli(this.draft.heldMilli),
            approximateOutputTokens: this.draft.outputAllowance,
            expiresAt: this.draft.expiresAt.toISOString(),
        };
    }
}
export class ActionAllowanceRequestConflict extends Error {}
