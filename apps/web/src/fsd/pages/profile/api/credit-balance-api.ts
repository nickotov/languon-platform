import { getLearnerCreditBalance } from '@languon/api-client-web';
import { apiDeadline, generatedWebApi } from '@/fsd/shared/api/transport';
import { BrowserApiError } from '@languon/browser-auth';
import { LearnerAiCreditBalanceSchema } from '@languon/contracts';

export const creditBalanceApi = {
    async read(token: string, signal?: AbortSignal) {
        const { response, data, error } = await getLearnerCreditBalance({
            client: generatedWebApi,
            credentials: 'include',
            cache: 'no-store',
            parseAs: 'json',
            headers: { Authorization: `Bearer ${token}` },
            signal: apiDeadline(signal, 15_000),
        });

        if (!response || (response.ok && error)) {
            throw error;
        }

        if (!response.ok) {
            throw new BrowserApiError(response.status, {
                code: 'credit_balance_unavailable',
                correlationId: 'credit-balance-request',
                message: 'Credit balance could not be loaded.',
            });
        }

        return LearnerAiCreditBalanceSchema.parse(data);
    },
};
