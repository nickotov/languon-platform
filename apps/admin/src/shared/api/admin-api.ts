import {
    adjustAdminAiCredits,
    createAdminSentenceSnapshot,
    disableAdminAiRoute,
    getAdminAccountingReport,
    getAdminAccountingSettings,
    getAdminAiCredits,
    getAdminAiRouting,
    getAdminAiSettings,
    getAdminDashboard,
    getAdminRefundContext,
    getAdminSentence,
    getAdminUser,
    listAdminAccountingRecords,
    listAdminAuditEvents,
    listAdminCapabilityPolicies,
    listAdminModelPrices,
    listAdminProviderPrices,
    listAdminSentenceDictionaries,
    listAdminSentences,
    listAdminTextAiProbes,
    listAdminUsers,
    mutateAdminSentences,
    publishAdminAccountingSettings,
    publishAdminAiRouting,
    publishAdminCapabilityPolicy,
    publishAdminModelPrice,
    publishAdminProviderPrice,
    recordAdminAccountingEntry,
    recoverAdminTextAiProbe,
    runAdminTextAiProbe,
    updateAdminAiCreditPolicy,
    updateAdminAiSettings,
    adminPasswordLogin,
    cancelAdminUserDeletion,
    createApiClient,
    deleteAdminSpeechRecordings,
    disableAdminUser,
    getAdminPasskeyAuthenticationOptions,
    getAdminSpeechRecordingContent,
    getCurrentAdmin,
    listAdminSpeechRecordings,
    refreshAdminSession,
    restoreAdminUser,
    signOutAdmin,
    verifyAdminPasskeyAuthentication,
} from '@languon/api-client-admin';
import {
    BrowserApiError,
    browserSdkBaseUrl,
    createBrowserApiClient,
    fetchGeneratedResponse,
    isAuthenticationRequiredError,
    prepareGeneratedJsonBody,
} from '@languon/browser-auth';
import {
    TextAiRoutingDisableRequestSchema,
    type TextAiRoutingDisableRequest,
    TextAiRoutingResponseSchema,
    TextAiRoutingPublishRequestSchema,
    TextAiProbesResponseSchema,
    TextAiProbeRecoveryRequestSchema,
    type TextAiProbeRecoveryRequest,
    TextAiProbeRequestSchema,
    TextAiProbeSchema,
    type TextAiRoutingPublishRequest,
    type TextAiProbeRequest,
    ProviderPricesResponseSchema,
    ProviderPriceSchema,
    ProviderPricePublishRequestSchema,
    AiAccountingSettingsSchema,
    AiAccountingSettingsPublishSchema,
    AccountingRefundContextSchema,
    AccountingRecordRequestSchema,
    AccountingRecordSchema,
    AccountingReportQuerySchema,
    AccountingReportSchema,
    CapabilityPolicySchema,
    CapabilityPolicyPublishSchema,
    AdminSpeechListQuerySchema,
    AdminSpeechListResponseSchema,
    AdminSpeechDeleteRequestSchema,
    AdminSpeechDeleteResponseSchema,
    ModelPricesResponseSchema,
    ModelPricePublishRequestSchema,
    ModelPriceSchema,
    AdminAuditEventsResponseSchema,
    AdminSentenceDictionariesQuerySchema,
    AdminSentenceDictionariesResponseSchema,
    AdminSentenceLibraryQuerySchema,
    AdminSentenceLibraryListResponseSchema,
    AdminSentenceLibraryDetailSchema,
    AdminSentenceLibrarySnapshotRequestSchema,
    AdminSentenceLibrarySnapshotResponseSchema,
    AdminSentenceLibraryMutationRequestSchema,
    AdminSentenceLibraryMutationResponseSchema,
    type AdminSentenceDictionariesQuery,
    type AdminSentenceLibraryQuery,
    type AdminSentenceLibrarySnapshotRequest,
    type AdminSentenceLibraryMutationRequest,
    AdminAiCreditAdjustmentRequestSchema,
    AdminAiCreditPolicyMutationRequestSchema,
    AdminAiCreditsResponseSchema,
    AdminAiSettingsMutationRequestSchema,
    AdminAiSettingsMutationResponseSchema,
    AdminAiSettingsResponseSchema,
    AdminDashboardResponseSchema,
    AdminErrorResponseSchema,
    AdminMeResponseSchema,
    AdminUserResponseSchema,
    AdminUsersResponseSchema,
    AdminUserStatusMutationRequestSchema,
    AdminUserStatusMutationResponseSchema,
    LogoutRequestSchema,
    LogoutResponseSchema,
    PasskeyAuthenticationOptionsRequestSchema,
    PasskeyAuthenticationOptionsResponseSchema,
    PasskeyAuthenticationVerifyRequestSchema,
    PasskeyAuthenticationVerifyResponseSchema,
    PasswordLoginRequestSchema,
    PasswordLoginResponseSchema,
    RefreshRequestSchema,
    type AdminAuditEventsQuery,
    type AdminAiCreditAdjustmentRequest,
    type AdminAiCreditPolicyMutationRequest,
    type AdminAiCreditsQuery,
    type AdminAiSettingsMutationRequest,
    type AdminErrorResponse,
    type AdminUserStatusMutationRequest,
    type AdminUsersQuery,
    type PasskeyAuthenticationVerifyRequest,
    type PasswordLoginRequest,
} from '@languon/contracts';

import {
    accessTokenStore,
    AdminPrincipalChangedError,
} from '../auth/access-token-store';
import { adminRefreshCoordinator } from '../auth/admin-refresh-coordinator';

export type AdminApiErrorDetail = AdminErrorResponse['error'];

export class AdminApiError extends BrowserApiError<AdminApiErrorDetail> {
    public override readonly name = 'AdminApiError';
    public readonly statusCode = this.status;
    public readonly principalRevision = accessTokenStore.current().revision;
}

export function resolveAdminApiUrl(
    _production: boolean,
    configuredUrl: string | undefined,
) {
    return (configuredUrl ?? '/api').replace(/\/$/, '');
}

const apiUrl = resolveAdminApiUrl(
    import.meta.env.PROD,
    import.meta.env.VITE_API_URL,
);

const generatedAdminApi = createApiClient({
    baseUrl: browserSdkBaseUrl(apiUrl),
});

export function resolveAdminAccessTokenHeader(production: boolean) {
    return production ? 'X-Languon-Admin-Authorization' : 'Authorization';
}

const client = createBrowserApiClient<AdminApiErrorDetail>({
    accessTokenHeader: resolveAdminAccessTokenHeader(import.meta.env.PROD),
    baseUrl: apiUrl,
    createError: (status, detail) => new AdminApiError(status, detail),
    errorResponseSchema: AdminErrorResponseSchema,
    invalidResponseMessage:
        'The administration service returned an invalid response.',
    networkErrorMessage:
        'The administration service is unavailable. Check your connection and retry.',
});

type AdminGeneratedOperation = Parameters<typeof client.requestGenerated>[0];

export function authorizedGenerated<TResponse>(
    operation: (
        options: Parameters<AdminGeneratedOperation>[0] & {
            client: typeof generatedAdminApi;
        },
    ) => ReturnType<AdminGeneratedOperation>,
    responseSchema: { parse(value: unknown): TResponse },
    signal?: AbortSignal,
    retryAuthentication = true,
) {
    return requestForCurrentAdmin(
        (accessToken) =>
            client.requestGenerated(
                (options) =>
                    operation({ ...options, client: generatedAdminApi }),
                responseSchema,
                accessToken,
                signal,
            ),
        signal,
        retryAuthentication,
    );
}

async function requestForCurrentAdmin<T>(
    send: (accessToken: string) => Promise<T>,
    signal: AbortSignal | undefined,
    retryAuthentication: boolean,
): Promise<T> {
    const initial = accessTokenStore.current();
    if (initial.signedOut) {
        throw new AdminApiError(401, {
            code: 'authentication_required',
            correlationId: 'signed-out',
            message: 'Authentication is required.',
        });
    }

    let token = accessTokenStore.getUsable();
    if (!token) {
        const refreshed = await refreshSession(signal);
        const revision = initial.revision + (initial.ownerId === null ? 1 : 0);
        accessTokenStore.assertRevision(revision);
        token = refreshed.accessToken;
    }

    const revision = accessTokenStore.current().revision;
    const dispatch = async (bearer: string) => {
        try {
            return await send(bearer);
        } finally {
            // An old success or denial must never update the new owner's UI or permissions.
            accessTokenStore.assertRevision(revision);
        }
    };

    try {
        return await dispatch(token);
    } catch (error) {
        if (!retryAuthentication || !isAuthenticationRequiredError(error)) {
            throw error;
        }

        accessTokenStore.assertRevision(revision);
        let replacement = accessTokenStore.getUsable();
        if (!replacement || replacement === token) {
            const refreshed = await refreshSession(signal);
            accessTokenStore.assertRevision(revision);
            replacement = refreshed.accessToken;
        }

        return dispatch(replacement);
    }
}

async function refreshSession(signal?: AbortSignal) {
    signal?.throwIfAborted();

    let refreshError: unknown;
    // Refresh rotates a shared HttpOnly cookie. Cancelling one page's request
    // must not abort that rotation or fail other callers awaiting this session.
    const session = await adminRefreshCoordinator.refresh(() =>
        client
            .requestGenerated(
                (options) =>
                    refreshAdminSession({
                        ...options,
                        client: generatedAdminApi,
                        body: RefreshRequestSchema.parse({}),
                    }),
                PasskeyAuthenticationVerifyResponseSchema,
                undefined,
                AbortSignal.timeout(10_000),
            )
            .catch((error: unknown) => {
                refreshError = error;

                throw error;
            }),
    );

    signal?.throwIfAborted();

    if (!session) {
        throw (
            refreshError ??
            new AdminApiError(401, {
                code: 'authentication_required',
                correlationId: 'refresh-unavailable',
                message: 'Authentication is required.',
            })
        );
    }

    if (session.user.id !== accessTokenStore.current().ownerId) {
        throw new AdminPrincipalChangedError();
    }

    return session;
}

export const adminApi = {
    passwordLogin: (body: PasswordLoginRequest, signal?: AbortSignal) =>
        client.requestGenerated(
            (options) =>
                adminPasswordLogin({
                    ...options,
                    client: generatedAdminApi,
                    body: PasswordLoginRequestSchema.parse(body),
                }),
            PasswordLoginResponseSchema,
            undefined,
            signal,
        ),
    passkeyOptions: (signal?: AbortSignal) =>
        client.requestGenerated(
            (options) =>
                getAdminPasskeyAuthenticationOptions({
                    ...options,
                    client: generatedAdminApi,
                    body: PasskeyAuthenticationOptionsRequestSchema.parse({}),
                }),
            PasskeyAuthenticationOptionsResponseSchema,
            undefined,
            signal,
        ),
    verifyPasskey: (
        body: PasskeyAuthenticationVerifyRequest,
        signal?: AbortSignal,
    ) =>
        client.requestGenerated(
            (options) =>
                verifyAdminPasskeyAuthentication({
                    ...options,
                    client: generatedAdminApi,
                    body: prepareGeneratedJsonBody(
                        PasskeyAuthenticationVerifyRequestSchema.parse(body),
                    ),
                }),
            PasskeyAuthenticationVerifyResponseSchema,
            undefined,
            signal,
        ),
    refresh: (signal?: AbortSignal) => refreshSession(signal),
    logout: (signal?: AbortSignal) =>
        client.requestGenerated(
            (options) =>
                signOutAdmin({
                    ...options,
                    client: generatedAdminApi,
                    body: LogoutRequestSchema.parse({}),
                }),
            LogoutResponseSchema,
            undefined,
            signal,
        ),
    me: (signal?: AbortSignal) =>
        requestForCurrentAdmin(
            (token) =>
                client.requestGenerated(
                    (options) =>
                        getCurrentAdmin({
                            ...options,
                            client: generatedAdminApi,
                        }),
                    AdminMeResponseSchema,
                    token,
                    signal,
                ),
            signal,
            true,
        ),
    dashboard: (signal?: AbortSignal) =>
        authorizedGenerated(
            (options) => getAdminDashboard({ ...options }),
            AdminDashboardResponseSchema,
            signal,
        ),
    users: (query: AdminUsersQuery, signal?: AbortSignal) => {
        const filters = generatedQuery(query);

        return authorizedGenerated(
            (options) => listAdminUsers({ ...options, query: filters }),
            AdminUsersResponseSchema,
            signal,
        );
    },
    user: (userId: string, signal?: AbortSignal) =>
        authorizedGenerated(
            (options) => getAdminUser({ ...options, path: { userId } }),
            AdminUserResponseSchema,
            signal,
        ),
    aiCredits: (
        userId: string,
        query: AdminAiCreditsQuery,
        signal?: AbortSignal,
    ) => {
        const filters = generatedQuery(query);

        return authorizedGenerated(
            (options) =>
                getAdminAiCredits({
                    ...options,
                    path: { userId },
                    query: filters,
                }),
            AdminAiCreditsResponseSchema,
            signal,
        );
    },
    updateAiCreditPolicy: (
        userId: string,
        body: AdminAiCreditPolicyMutationRequest,
        signal?: AbortSignal,
    ) =>
        authorizedGenerated(
            (options) =>
                updateAdminAiCreditPolicy({
                    ...options,
                    path: { userId },
                    body: prepareGeneratedJsonBody(
                        AdminAiCreditPolicyMutationRequestSchema.parse(body),
                    ),
                }),
            AdminAiCreditsResponseSchema,
            signal,
        ),
    adjustAiCredits: (
        userId: string,
        body: AdminAiCreditAdjustmentRequest,
        signal?: AbortSignal,
    ) =>
        authorizedGenerated(
            (options) =>
                adjustAdminAiCredits({
                    ...options,
                    path: { userId },
                    body: prepareGeneratedJsonBody(
                        AdminAiCreditAdjustmentRequestSchema.parse(body),
                    ),
                }),
            AdminAiCreditsResponseSchema,
            signal,
        ),
    mutateUser: (
        userId: string,
        operation: 'disable' | 'restore' | 'deletion/cancel',
        body: AdminUserStatusMutationRequest,
        signal?: AbortSignal,
    ) => {
        const execute = {
            disable: disableAdminUser,
            restore: restoreAdminUser,
            'deletion/cancel': cancelAdminUserDeletion,
        }[operation];

        return authorizedGenerated(
            (options) =>
                execute({
                    ...options,
                    path: { userId },
                    body: AdminUserStatusMutationRequestSchema.parse(body),
                }),
            AdminUserStatusMutationResponseSchema,
            signal,
        );
    },
    auditEvents: (query: AdminAuditEventsQuery, signal?: AbortSignal) => {
        const filters = generatedQuery(query);

        return authorizedGenerated(
            (options) => listAdminAuditEvents({ ...options, query: filters }),
            AdminAuditEventsResponseSchema,
            signal,
        );
    },
    textAiRouting: (signal?: AbortSignal) =>
        authorizedGenerated(
            (options) => getAdminAiRouting({ ...options }),
            TextAiRoutingResponseSchema,
            signal,
        ),
    disableTextAiRoute: (body: TextAiRoutingDisableRequest) =>
        authorizedGenerated(
            (options) =>
                disableAdminAiRoute({
                    ...options,
                    body: prepareGeneratedJsonBody(
                        TextAiRoutingDisableRequestSchema.parse(body),
                    ),
                }),
            TextAiRoutingResponseSchema,
        ),
    publishTextAiRouting: (body: TextAiRoutingPublishRequest) =>
        authorizedGenerated(
            (options) =>
                publishAdminAiRouting({
                    ...options,
                    body: prepareGeneratedJsonBody(
                        TextAiRoutingPublishRequestSchema.parse(body),
                    ),
                }),
            TextAiRoutingResponseSchema,
        ),
    textAiProbes: (signal?: AbortSignal) =>
        authorizedGenerated(
            (options) => listAdminTextAiProbes({ ...options }),
            TextAiProbesResponseSchema,
            signal,
        ),
    recoverTextAiProbe: (probeId: string, body: TextAiProbeRecoveryRequest) =>
        authorizedGenerated(
            (options) =>
                recoverAdminTextAiProbe({
                    ...options,
                    path: { probeId },
                    body: prepareGeneratedJsonBody(
                        TextAiProbeRecoveryRequestSchema.parse(body),
                    ),
                }),
            TextAiProbeSchema,
        ),
    runTextAiProbe: (body: TextAiProbeRequest) =>
        authorizedGenerated(
            (options) =>
                runAdminTextAiProbe({
                    ...options,
                    body: prepareGeneratedJsonBody(
                        TextAiProbeRequestSchema.parse(body),
                    ),
                }),
            TextAiProbeSchema,
        ),
    aiSettings: (signal?: AbortSignal) =>
        authorizedGenerated(
            (options) => getAdminAiSettings({ ...options }),
            AdminAiSettingsResponseSchema,
            signal,
        ),
    mutateAiSettings: (
        body: AdminAiSettingsMutationRequest,
        signal?: AbortSignal,
    ) =>
        authorizedGenerated(
            (options) =>
                updateAdminAiSettings({
                    ...options,
                    body: prepareGeneratedJsonBody(
                        AdminAiSettingsMutationRequestSchema.parse(body),
                    ),
                }),
            AdminAiSettingsMutationResponseSchema,
            signal,
        ),
    sentenceDictionaries: (
        userId: string,
        query: AdminSentenceDictionariesQuery,
        signal?: AbortSignal,
    ) => {
        const filters = generatedQuery(
            AdminSentenceDictionariesQuerySchema.parse(query),
        );

        return authorizedGenerated(
            (options) =>
                listAdminSentenceDictionaries({
                    ...options,
                    path: { userId },
                    query: filters,
                }),
            AdminSentenceDictionariesResponseSchema,
            signal,
        );
    },
    sentences: (
        userId: string,
        dictionaryId: string,
        query: AdminSentenceLibraryQuery,
        signal?: AbortSignal,
    ) => {
        const filters = generatedQuery(
            AdminSentenceLibraryQuerySchema.parse(query),
        );

        return authorizedGenerated(
            (options) =>
                listAdminSentences({
                    ...options,
                    path: { userId, dictionaryId },
                    query: filters,
                }),
            AdminSentenceLibraryListResponseSchema,
            signal,
        );
    },
    sentence: (
        userId: string,
        dictionaryId: string,
        exerciseId: string,
        signal?: AbortSignal,
    ) =>
        authorizedGenerated(
            (options) =>
                getAdminSentence({
                    ...options,
                    path: { userId, dictionaryId, exerciseId },
                }),
            AdminSentenceLibraryDetailSchema,
            signal,
        ),
    snapshotSentences: (
        userId: string,
        dictionaryId: string,
        body: AdminSentenceLibrarySnapshotRequest,
        signal?: AbortSignal,
    ) =>
        authorizedGenerated(
            (options) =>
                createAdminSentenceSnapshot({
                    ...options,
                    path: { userId, dictionaryId },
                    body: prepareGeneratedJsonBody(
                        AdminSentenceLibrarySnapshotRequestSchema.parse(body),
                    ),
                }),
            AdminSentenceLibrarySnapshotResponseSchema,
            signal,
        ),
    mutateSentences: (
        userId: string,
        dictionaryId: string,
        body: AdminSentenceLibraryMutationRequest,
        signal?: AbortSignal,
    ) =>
        authorizedGenerated(
            (options) =>
                mutateAdminSentences({
                    ...options,
                    path: { userId, dictionaryId },
                    body: prepareGeneratedJsonBody(
                        AdminSentenceLibraryMutationRequestSchema.parse(body),
                    ),
                }),
            AdminSentenceLibraryMutationResponseSchema,
            signal,
        ),
    speechRecordings: (
        query: (typeof AdminSpeechListQuerySchema)['_input'],
        signal?: AbortSignal,
    ) => {
        const filters = generatedQuery(AdminSpeechListQuerySchema.parse(query));

        return authorizedGenerated(
            (options) =>
                listAdminSpeechRecordings({ ...options, query: filters }),
            AdminSpeechListResponseSchema,
            signal,
        );
    },
    deleteSpeechRecordings: (
        body: (typeof AdminSpeechDeleteRequestSchema)['_input'],
        signal?: AbortSignal,
    ) => {
        const payload = AdminSpeechDeleteRequestSchema.parse(body);

        return authorizedGenerated(
            (options) =>
                deleteAdminSpeechRecordings({ ...options, body: payload }),
            AdminSpeechDeleteResponseSchema,
            signal,
            false,
        );
    },
    speechRecordingContent: (id: string, signal?: AbortSignal) =>
        requestForCurrentAdmin(
            (accessToken) => fetchAuthorizedAudio(id, accessToken, signal),
            signal,
            false,
        ),
    modelPrices: (signal?: AbortSignal) =>
        authorizedGenerated(
            (options) => listAdminModelPrices({ ...options }),
            ModelPricesResponseSchema,
            signal,
        ),
    publishModelPrice: (
        body: (typeof ModelPricePublishRequestSchema)['_input'],
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            ModelPricePublishRequestSchema.parse(body),
        );

        return authorizedGenerated(
            (options) => publishAdminModelPrice({ ...options, body: payload }),
            ModelPriceSchema,
            signal,
            false,
        );
    },
    providerPrices: (signal?: AbortSignal) =>
        authorizedGenerated(
            (options) => listAdminProviderPrices({ ...options }),
            ProviderPricesResponseSchema,
            signal,
        ),
    publishProviderPrice: (
        body: (typeof ProviderPricePublishRequestSchema)['_input'],
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            ProviderPricePublishRequestSchema.parse(body),
        );

        return authorizedGenerated(
            (options) =>
                publishAdminProviderPrice({ ...options, body: payload }),
            ProviderPriceSchema,
            signal,
            false,
        );
    },
    accountingSettings: (signal?: AbortSignal) =>
        authorizedGenerated(
            (options) => getAdminAccountingSettings({ ...options }),
            AiAccountingSettingsSchema,
            signal,
        ),
    publishAccountingSettings: (
        body: (typeof AiAccountingSettingsPublishSchema)['_input'],
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            AiAccountingSettingsPublishSchema.parse(body),
        );

        return authorizedGenerated(
            (options) =>
                publishAdminAccountingSettings({ ...options, body: payload }),
            AiAccountingSettingsSchema,
            signal,
            false,
        );
    },
    accountingReport: (
        query: (typeof AccountingReportQuerySchema)['_input'],
        signal?: AbortSignal,
    ) => {
        const filters = AccountingReportQuerySchema.parse(query);

        return authorizedGenerated(
            (options) =>
                getAdminAccountingReport({ ...options, query: filters }),
            AccountingReportSchema,
            signal,
        );
    },
    accountingRefundContext: (paymentId: string, signal?: AbortSignal) =>
        authorizedGenerated(
            (options) =>
                getAdminRefundContext({ ...options, path: { paymentId } }),
            AccountingRefundContextSchema,
            signal,
        ),
    accountingRecords: (signal?: AbortSignal) => {
        const filters = generatedQuery({ limit: 100 });

        return authorizedGenerated(
            (options) =>
                listAdminAccountingRecords({ ...options, query: filters }),
            {
                parse: (value: unknown) => {
                    const records = (value as { records?: unknown } | null)
                        ?.records;

                    return {
                        records: AccountingRecordSchema.array().parse(records),
                    };
                },
            },
            signal,
        );
    },
    recordAccounting: (
        body: (typeof AccountingRecordRequestSchema)['_input'],
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            AccountingRecordRequestSchema.parse(body),
        );

        return authorizedGenerated(
            (options) =>
                recordAdminAccountingEntry({ ...options, body: payload }),
            AccountingRecordSchema,
            signal,
            false,
        );
    },
    capabilityPolicies: (signal?: AbortSignal) =>
        authorizedGenerated(
            (options) => listAdminCapabilityPolicies({ ...options }),
            {
                parse: (value: unknown) => {
                    const policies = (value as { policies?: unknown } | null)
                        ?.policies;

                    return {
                        policies:
                            CapabilityPolicySchema.array().parse(policies),
                    };
                },
            },
            signal,
        ),
    publishCapabilityPolicy: (
        body: (typeof CapabilityPolicyPublishSchema)['_input'],
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            CapabilityPolicyPublishSchema.parse(body),
        );

        return authorizedGenerated(
            (options) =>
                publishAdminCapabilityPolicy({ ...options, body: payload }),
            CapabilityPolicySchema,
            signal,
            false,
        );
    },
    apiUrl,
};

function generatedQuery<T extends object>(
    values: T,
): Partial<{ [Key in keyof T]: Exclude<T[Key], undefined> }> {
    return Object.fromEntries(
        Object.entries(values).filter(
            ([, value]) => value !== undefined && value !== '',
        ),
    ) as Partial<{ [Key in keyof T]: Exclude<T[Key], undefined> }>;
}

async function fetchAuthorizedAudio(
    id: string,
    accessToken: string,
    signal?: AbortSignal,
) {
    const response = await fetchGeneratedResponse((fetcher) =>
        getAdminSpeechRecordingContent({
            client: generatedAdminApi,
            path: { id },
            headers: {
                [resolveAdminAccessTokenHeader(import.meta.env.PROD)]:
                    `Bearer ${accessToken}`,
            },
            credentials: 'include',
            ...(signal ? { signal } : {}),
            redirect: 'error',
            cache: 'no-store',
            fetch: fetcher,
            parseAs: 'stream',
        }),
    );

    if (!response.ok) {
        const detail = AdminErrorResponseSchema.safeParse(
            await response.json().catch(() => null),
        );

        throw new AdminApiError(
            response.status,
            detail.success
                ? detail.data.error
                : {
                      code: 'admin_access_denied',
                      correlationId: 'audio-preview',
                      message:
                          'Audio preview is unavailable. Refresh the page or sign in again.',
                  },
        );
    }

    const blob = await response.blob();
    if (
        !blob.type.startsWith('audio/') ||
        blob.size > 5 * 1024 * 1024 ||
        blob.size === 0
    ) {
        throw new Error('The recording response is invalid.');
    }

    return blob;
}
