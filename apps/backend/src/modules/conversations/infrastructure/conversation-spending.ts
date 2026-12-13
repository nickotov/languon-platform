/** Keep half available for recording when possible, while funding every planned text unit. */
export function speechShare(total: bigint, requiredText: bigint): bigint {
    const remaining = total - requiredText;
    const half = total / 2n;

    return remaining < half ? remaining : half;
}

export function conversationSpendingLimit(input: {
    configuredBudgetMilli: bigint;
    availableCredits: bigint;
    vocabularyWallet: boolean;
    textCustomerPays: boolean;
    recordingConsent: string | undefined;
    priorMaximum: string | undefined;
    automatic: boolean;
}): bigint {
    const spendingBudget =
        input.vocabularyWallet && input.textCustomerPays
            ? input.availableCredits
            : input.configuredBudgetMilli;

    // An operator-funded planner has no customer allowance. Paid speech may
    // require an explicit combined quote even when the planner ran for free.
    const remainingCredits =
        input.recordingConsent !== undefined
            ? BigInt(input.recordingConsent)
            : input.priorMaximum !== undefined &&
                (input.automatic || input.textCustomerPays)
              ? BigInt(input.priorMaximum)
              : spendingBudget;

    return spendingBudget < remainingCredits
        ? spendingBudget
        : remainingCredits;
}

export function allocateConversationCredits(input: {
    totalAuthorizedBudgetMilli: bigint;
    availableCredits: bigint;
    textCustomerPays: boolean;
    speechCustomerPays: boolean;
    textForecast: { customerCreditsMilli: bigint } | undefined;
}) {
    const {
        totalAuthorizedBudgetMilli,
        availableCredits,
        textCustomerPays,
        speechCustomerPays,
        textForecast,
    } = input;
    const availableCombined =
        (textCustomerPays || speechCustomerPays) &&
        availableCredits < totalAuthorizedBudgetMilli
            ? availableCredits
            : totalAuthorizedBudgetMilli;
    const speechMaximumMilli = speechCustomerPays
        ? textCustomerPays && textForecast
            ? speechShare(availableCombined, textForecast.customerCreditsMilli)
            : availableCombined
        : 0n;

    return {
        availableCombined,
        speechMaximumMilli,
        authorizedBudgetMilli:
            textForecast && textCustomerPays
                ? availableCombined - speechMaximumMilli
                : totalAuthorizedBudgetMilli,
    };
}
