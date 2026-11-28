import { apiDeadline } from '@/fsd/shared/api/transport';
import { BrowserApiError } from '@languon/browser-auth';
import { LearnerAiCreditBalanceSchema } from '@languon/contracts';
import { requestApiResponse } from '@/fsd/shared/api/transport';

export const creditBalanceApi = {
    async read(token: string, signal?: AbortSignal) {
        const response = await requestApiResponse(`/users/me/ai-credits`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: apiDeadline(signal, 15_000),
        });

        if (!response.ok) {
            throw new BrowserApiError(response.status, {
                code: 'credit_balance_unavailable',
                correlationId: 'credit-balance-request',
                message: 'Credit balance could not be loaded.',
            });
        }

        return LearnerAiCreditBalanceSchema.parse(await response.json());
    },
};
