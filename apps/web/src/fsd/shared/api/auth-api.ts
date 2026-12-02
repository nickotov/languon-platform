import {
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
    type ChangePasswordResponse,
    type CurrentUserResponse,
    type EmailVerificationResendRequest,
    type EmailVerificationVerifyRequest,
    type EmailVerificationVerifyResponse,
    type ForgotPasswordRequest,
    type LogoutAllResponse,
    type LogoutResponse,
    type PasswordLoginRequest,
    type PasswordLoginResponse,
    type PasskeyAuthenticationOptionsResponse,
    type PasskeyAuthenticationVerifyRequest,
    type PasskeyAuthenticationVerifyResponse,
    type PasskeyListResponse,
    type PasskeyRegistrationOptionsResponse,
    type PasskeyRegistrationVerifyRequest,
    type PasskeyRegistrationVerifyResponse,
    type RenamePasskeyRequest,
    type RenamePasskeyResponse,
    type ResetPasswordRequest,
    type UpdateHandleRequest,
    type UpdateHandleResponse,
    type RevokePasskeyResponse,
    type SignUpRequest,
    type SignUpResponse,
} from '@languon/contracts';

export { resolveApiUrl } from './api-url';
import { createWebApiClient, generatedWebApi } from './transport';

export class AuthApiError extends BrowserApiError<AuthError> {
    public override readonly name = 'AuthApiError';
}

const { request, requestGenerated } = createWebApiClient<AuthError>({
    createError: (status, detail) => new AuthApiError(status, detail),
    errorResponseSchema: AuthErrorResponseSchema,
    invalidErrorResponseMessage:
        'Authentication is temporarily unavailable. Please try again.',
    invalidResponseMessage:
        'The authentication service returned an invalid response.',
    networkErrorMessage:
        'Authentication is temporarily unavailable. Please try again.',
});

async function sendAccountCodeRequest<TBody, TResponse>(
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
): Promise<TResponse> {
    const input = requestSchema.parse(body);

    return requestGenerated(
        (options) =>
            operation({ ...options, client: generatedWebApi, body: input }),
        responseSchema,
        undefined,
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
        request('/auth/sign-up', {
            body,
            bodySchema: SignUpRequestSchema,
            method: 'POST',
            responseSchema: SignUpResponseSchema,
            signal,
        }) as Promise<SignUpResponse>,
    resendVerification: (
        body: EmailVerificationResendRequest,
        signal?: AbortSignal,
    ) =>
        sendAccountCodeRequest(
            body,
            EmailVerificationResendRequestSchema,
            resendEmailVerification,
            EmailVerificationResendResponseSchema,
            signal,
        ),
    verifyEmail: (body: EmailVerificationVerifyRequest, signal?: AbortSignal) =>
        sendAccountCodeRequest(
            body,
            EmailVerificationVerifyRequestSchema,
            verifyEmail,
            EmailVerificationVerifyResponseSchema,
            signal,
        ),
    passwordLogin: (body: PasswordLoginRequest, signal?: AbortSignal) =>
        request('/auth/login/password', {
            body,
            bodySchema: PasswordLoginRequestSchema,
            method: 'POST',
            responseSchema: PasswordLoginResponseSchema,
            signal,
        }) as Promise<PasswordLoginResponse>,
    refresh: (signal?: AbortSignal) =>
        request('/auth/refresh', {
            body: {},
            bodySchema: RefreshRequestSchema,
            method: 'POST',
            responseSchema: EmailVerificationVerifyResponseSchema,
            signal,
        }) as Promise<EmailVerificationVerifyResponse>,
    logout: (accessToken?: string, signal?: AbortSignal) =>
        request('/auth/logout', {
            accessToken,
            body: {},
            bodySchema: LogoutRequestSchema,
            method: 'POST',
            responseSchema: LogoutResponseSchema,
            signal,
        }) as Promise<LogoutResponse>,
    logoutAll: (accessToken: string, signal?: AbortSignal) =>
        request('/auth/logout-all', {
            accessToken,
            body: {},
            bodySchema: LogoutAllRequestSchema,
            method: 'POST',
            responseSchema: LogoutAllResponseSchema,
            signal,
        }) as Promise<LogoutAllResponse>,
    forgotPassword: (body: ForgotPasswordRequest, signal?: AbortSignal) =>
        sendAccountCodeRequest(
            body,
            ForgotPasswordRequestSchema,
            forgotPassword,
            ForgotPasswordResponseSchema,
            signal,
        ),
    resetPassword: (body: ResetPasswordRequest, signal?: AbortSignal) =>
        sendAccountCodeRequest(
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
        request('/auth/password/change', {
            accessToken,
            body,
            bodySchema: ChangePasswordRequestSchema,
            method: 'POST',
            responseSchema: ChangePasswordResponseSchema,
            signal,
        }) as Promise<ChangePasswordResponse>,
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
        request('/auth/passkeys/authentication/options', {
            body: {},
            bodySchema: PasskeyAuthenticationOptionsRequestSchema,
            method: 'POST',
            responseSchema: PasskeyAuthenticationOptionsResponseSchema,
            signal,
        }) as Promise<PasskeyAuthenticationOptionsResponse>,
    verifyPasskeyAuthentication: (
        body: PasskeyAuthenticationVerifyRequest,
        signal?: AbortSignal,
    ) =>
        request('/auth/passkeys/authentication/verify', {
            body,
            bodySchema: PasskeyAuthenticationVerifyRequestSchema,
            method: 'POST',
            responseSchema: PasskeyAuthenticationVerifyResponseSchema,
            signal,
        }) as Promise<PasskeyAuthenticationVerifyResponse>,
    passkeyRegistrationOptions: (accessToken: string, signal?: AbortSignal) =>
        request('/auth/passkeys/registration/options', {
            accessToken,
            body: {},
            bodySchema: PasskeyRegistrationOptionsRequestSchema,
            method: 'POST',
            responseSchema: PasskeyRegistrationOptionsResponseSchema,
            signal,
        }) as Promise<PasskeyRegistrationOptionsResponse>,
    verifyPasskeyRegistration: (
        body: PasskeyRegistrationVerifyRequest,
        accessToken: string,
        signal?: AbortSignal,
    ) =>
        request('/auth/passkeys/registration/verify', {
            accessToken,
            body,
            bodySchema: PasskeyRegistrationVerifyRequestSchema,
            method: 'POST',
            responseSchema: PasskeyRegistrationVerifyResponseSchema,
            signal,
        }) as Promise<PasskeyRegistrationVerifyResponse>,
    listPasskeys: (accessToken: string, signal?: AbortSignal) =>
        request('/auth/passkeys', {
            accessToken,
            responseSchema: PasskeyListResponseSchema,
            signal,
        }) as Promise<PasskeyListResponse>,
    renamePasskey: (
        passkeyId: string,
        body: RenamePasskeyRequest,
        accessToken: string,
        signal?: AbortSignal,
    ) =>
        request(`/auth/passkeys/${encodeURIComponent(passkeyId)}`, {
            accessToken,
            body,
            bodySchema: RenamePasskeyRequestSchema,
            method: 'PATCH',
            responseSchema: RenamePasskeyResponseSchema,
            signal,
        }) as Promise<RenamePasskeyResponse>,
    revokePasskey: (
        passkeyId: string,
        accessToken: string,
        signal?: AbortSignal,
    ) =>
        request(`/auth/passkeys/${encodeURIComponent(passkeyId)}`, {
            accessToken,
            method: 'DELETE',
            responseSchema: RevokePasskeyResponseSchema,
            signal,
        }) as Promise<RevokePasskeyResponse>,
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
