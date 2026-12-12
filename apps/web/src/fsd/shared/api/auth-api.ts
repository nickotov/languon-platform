import {
    getPasskeyRegistrationOptions,
    verifyPasskeyRegistration,
    getPasskeyAuthenticationOptions,
    verifyPasskeyAuthentication,
    listPasskeys,
    renamePasskey,
    revokePasskey,
    signUp,
    passwordLogin,
    refreshSession,
    signOut,
    signOutAll,
    changePassword,
    forgotPassword,
    resendEmailVerification,
    resetPassword,
    verifyEmail,
    getAuthCapabilities,
    getCurrentUser,
    scheduleAccountDeletion,
    updateUserHandle,
} from '@languon/api-client-web';
import { BrowserApiError } from '@languon/browser-auth';
import {
    AccountDeletionScheduleResponseSchema,
    AuthCapabilitiesResponseSchema,
    AuthErrorResponseSchema,
    ChangePasswordRequestSchema,
    ChangePasswordResponseSchema,
    CurrentUserResponseSchema,
    EmailVerificationResendRequestSchema,
    EmailVerificationResendResponseSchema,
    EmailVerificationVerifyRequestSchema,
    EmailVerificationVerifyResponseSchema,
    ForgotPasswordRequestSchema,
    ForgotPasswordResponseSchema,
    LogoutAllResponseSchema,
    LogoutAllRequestSchema,
    LogoutRequestSchema,
    LogoutResponseSchema,
    PasswordLoginRequestSchema,
    PasswordLoginResponseSchema,
    PasskeyAuthenticationOptionsResponseSchema,
    PasskeyAuthenticationOptionsRequestSchema,
    PasskeyAuthenticationVerifyRequestSchema,
    PasskeyAuthenticationVerifyResponseSchema,
    PasskeyListResponseSchema,
    PasskeyRegistrationOptionsResponseSchema,
    PasskeyRegistrationOptionsRequestSchema,
    PasskeyRegistrationVerifyRequestSchema,
    PasskeyRegistrationVerifyResponseSchema,
    RenamePasskeyRequestSchema,
    RenamePasskeyResponseSchema,
    ResetPasswordRequestSchema,
    ResetPasswordResponseSchema,
    UpdateHandleRequestSchema,
    UpdateHandleResponseSchema,
    RevokePasskeyResponseSchema,
    SignUpRequestSchema,
    SignUpResponseSchema,
    RefreshRequestSchema,
    type AccountDeletionScheduleResponse,
    type AuthError,
    type ChangePasswordRequest,
    type CurrentUserResponse,
    type EmailVerificationResendRequest,
    type EmailVerificationVerifyRequest,
    type ForgotPasswordRequest,
    type PasswordLoginRequest,
    type PasskeyAuthenticationVerifyRequest,
    type PasskeyRegistrationVerifyRequest,
    type RenamePasskeyRequest,
    type ResetPasswordRequest,
    type UpdateHandleRequest,
    type UpdateHandleResponse,
    type SignUpRequest,
} from '@languon/contracts';

export { resolveApiUrl } from './api-url';
import { createWebApiClient, generatedWebApi } from './transport';

export class AuthApiError extends BrowserApiError<AuthError> {
    public override readonly name = 'AuthApiError';
}

const { requestGenerated } = createWebApiClient<AuthError>({
    createError: (status, detail) => new AuthApiError(status, detail),
    errorResponseSchema: AuthErrorResponseSchema,
    invalidErrorResponseMessage:
        'Authentication is temporarily unavailable. Please try again.',
    invalidResponseMessage:
        'The authentication service returned an invalid response.',
    networkErrorMessage:
        'Authentication is temporarily unavailable. Please try again.',
});

async function sendAuthRequest<TBody, TResponse>(
    body: TBody,
    requestSchema: { parse(value: unknown): TBody },
    operation: (
        options: Parameters<Parameters<typeof requestGenerated>[0]>[0] & {
            client: typeof generatedWebApi;
            body: TBody;
        },
    ) => ReturnType<Parameters<typeof requestGenerated>[0]>,
    responseSchema: { parse(value: unknown): TResponse },
    signal?: AbortSignal,
    accessToken?: string,
): Promise<TResponse> {
    const input = requestSchema.parse(body);

    return requestGenerated(
        (options) =>
            operation({ ...options, client: generatedWebApi, body: input }),
        responseSchema,
        accessToken,
        signal,
    );
}

export const authApi = {
    capabilities: (signal?: AbortSignal) =>
        requestGenerated(
            (options) =>
                getAuthCapabilities({ ...options, client: generatedWebApi }),
            AuthCapabilitiesResponseSchema,
            undefined,
            signal,
        ),
    signUp: (body: SignUpRequest, signal?: AbortSignal) =>
        sendAuthRequest(
            body,
            SignUpRequestSchema,
            signUp,
            SignUpResponseSchema,
            signal,
        ),
    resendVerification: (
        body: EmailVerificationResendRequest,
        signal?: AbortSignal,
    ) =>
        sendAuthRequest(
            body,
            EmailVerificationResendRequestSchema,
            resendEmailVerification,
            EmailVerificationResendResponseSchema,
            signal,
        ),
    verifyEmail: (body: EmailVerificationVerifyRequest, signal?: AbortSignal) =>
        sendAuthRequest(
            body,
            EmailVerificationVerifyRequestSchema,
            verifyEmail,
            EmailVerificationVerifyResponseSchema,
            signal,
        ),
    passwordLogin: (body: PasswordLoginRequest, signal?: AbortSignal) =>
        sendAuthRequest(
            body,
            PasswordLoginRequestSchema,
            passwordLogin,
            PasswordLoginResponseSchema,
            signal,
        ),
    refresh: (signal?: AbortSignal) =>
        sendAuthRequest(
            {},
            RefreshRequestSchema,
            refreshSession,
            EmailVerificationVerifyResponseSchema,
            signal,
        ),
    logout: (accessToken?: string, signal?: AbortSignal) =>
        sendAuthRequest(
            {},
            LogoutRequestSchema,
            signOut,
            LogoutResponseSchema,
            signal,
            accessToken,
        ),
    logoutAll: (accessToken: string, signal?: AbortSignal) =>
        sendAuthRequest(
            {},
            LogoutAllRequestSchema,
            signOutAll,
            LogoutAllResponseSchema,
            signal,
            accessToken,
        ),
    forgotPassword: (body: ForgotPasswordRequest, signal?: AbortSignal) =>
        sendAuthRequest(
            body,
            ForgotPasswordRequestSchema,
            forgotPassword,
            ForgotPasswordResponseSchema,
            signal,
        ),
    resetPassword: (body: ResetPasswordRequest, signal?: AbortSignal) =>
        sendAuthRequest(
            body,
            ResetPasswordRequestSchema,
            resetPassword,
            ResetPasswordResponseSchema,
            signal,
        ),
    changePassword: (
        body: ChangePasswordRequest,
        accessToken: string,
        signal?: AbortSignal,
    ) =>
        sendAuthRequest(
            body,
            ChangePasswordRequestSchema,
            changePassword,
            ChangePasswordResponseSchema,
            signal,
            accessToken,
        ),
    currentUser: (accessToken: string, signal?: AbortSignal) =>
        requestGenerated(
            (options) =>
                getCurrentUser({ ...options, client: generatedWebApi }),
            CurrentUserResponseSchema,
            accessToken,
            signal,
        ) as Promise<CurrentUserResponse>,
    updateHandle: async (
        body: UpdateHandleRequest,
        accessToken: string,
        signal?: AbortSignal,
    ): Promise<UpdateHandleResponse> => {
        const input = UpdateHandleRequestSchema.parse(body);

        return requestGenerated(
            (options) =>
                updateUserHandle({
                    ...options,
                    client: generatedWebApi,
                    body: input,
                }),
            UpdateHandleResponseSchema,
            accessToken,
            signal,
        );
    },
    scheduleAccountDeletion: (accessToken: string, signal?: AbortSignal) =>
        requestGenerated(
            (options) =>
                scheduleAccountDeletion({
                    ...options,
                    client: generatedWebApi,
                    body: {},
                }),
            AccountDeletionScheduleResponseSchema,
            accessToken,
            signal,
        ) as Promise<AccountDeletionScheduleResponse>,
    passkeyAuthenticationOptions: (signal?: AbortSignal) =>
        sendAuthRequest(
            {},
            PasskeyAuthenticationOptionsRequestSchema,
            getPasskeyAuthenticationOptions,
            PasskeyAuthenticationOptionsResponseSchema,
            signal,
        ),
    verifyPasskeyAuthentication: (
        body: PasskeyAuthenticationVerifyRequest,
        signal?: AbortSignal,
    ) =>
        sendAuthRequest(
            body,
            PasskeyAuthenticationVerifyRequestSchema,
            // The request schema validates the payload. JSON omits optional undefined fields.
            (options) =>
                verifyPasskeyAuthentication({
                    ...options,
                    body: options.body as Parameters<
                        typeof verifyPasskeyAuthentication
                    >[0]['body'],
                }),
            PasskeyAuthenticationVerifyResponseSchema,
            signal,
        ),
    passkeyRegistrationOptions: (accessToken: string, signal?: AbortSignal) =>
        sendAuthRequest(
            {},
            PasskeyRegistrationOptionsRequestSchema,
            getPasskeyRegistrationOptions,
            PasskeyRegistrationOptionsResponseSchema,
            signal,
            accessToken,
        ),
    verifyPasskeyRegistration: (
        body: PasskeyRegistrationVerifyRequest,
        accessToken: string,
        signal?: AbortSignal,
    ) =>
        sendAuthRequest(
            body,
            PasskeyRegistrationVerifyRequestSchema,
            // The request schema validates the payload. JSON omits optional undefined fields.
            (options) =>
                verifyPasskeyRegistration({
                    ...options,
                    body: options.body as Parameters<
                        typeof verifyPasskeyRegistration
                    >[0]['body'],
                }),
            PasskeyRegistrationVerifyResponseSchema,
            signal,
            accessToken,
        ),
    listPasskeys: (accessToken: string, signal?: AbortSignal) =>
        requestGenerated(
            (options) => listPasskeys({ ...options, client: generatedWebApi }),
            PasskeyListResponseSchema,
            accessToken,
            signal,
        ),
    renamePasskey: (
        passkeyId: string,
        body: RenamePasskeyRequest,
        accessToken: string,
        signal?: AbortSignal,
    ) =>
        sendAuthRequest(
            body,
            RenamePasskeyRequestSchema,
            (options) => renamePasskey({ ...options, path: { passkeyId } }),
            RenamePasskeyResponseSchema,
            signal,
            accessToken,
        ),
    revokePasskey: (
        passkeyId: string,
        accessToken: string,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                revokePasskey({
                    ...options,
                    client: generatedWebApi,
                    path: { passkeyId },
                }),
            RevokePasskeyResponseSchema,
            accessToken,
            signal,
        ),
};

export function authErrorMessage(error: unknown): string {
    if (error instanceof AuthApiError) {
        if (
            error.detail.code === 'rate_limited' &&
            error.detail.retryAfterSeconds
        ) {
            return `${error.detail.message} Try again in ${error.detail.retryAfterSeconds} seconds.`;
        }

        return error.detail.message;
    }

    if (error instanceof DOMException && error.name === 'NotAllowedError') {
        return 'The passkey request was cancelled or timed out.';
    }

    if (error instanceof DOMException && error.name === 'InvalidStateError') {
        return 'That passkey is already registered or is unavailable.';
    }

    if (
        error instanceof Error &&
        (error.message.startsWith('Passkeys are not supported') ||
            error.message.startsWith('The browser did not return') ||
            error.message.startsWith('The browser returned'))
    ) {
        return error.message;
    }

    return 'Something went wrong. Please try again.';
}
