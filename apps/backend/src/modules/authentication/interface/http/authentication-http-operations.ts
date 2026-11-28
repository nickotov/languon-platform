import type { HttpRequestMetadata } from '../../../../interface/http/request-metadata';
import type {
    AuthCapabilitiesResponse,
    AuthenticationSuccessResponse,
    ChangePasswordRequest,
    CurrentUserResponse,
    EmailVerificationResendRequest,
    EmailVerificationResendResponse,
    EmailVerificationVerifyRequest,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    LogoutAllResponse,
    LogoutResponse,
    PasswordLoginRequest,
    PasswordLoginResponse,
    ResetPasswordRequest,
    ResetPasswordResponse,
    SignUpRequest,
    SignUpResponse,
} from '@languon/contracts';

export interface AuthenticationHttpResult {
    refreshCredential: string;
    response: AuthenticationSuccessResponse;
}

export interface PasswordLoginHttpResult {
    refreshCredential?: string;
    response: PasswordLoginResponse;
}

export interface AuthenticationHttpOperations {
    capabilities(): Promise<AuthCapabilitiesResponse>;
    changePassword(
        accessToken: string,
        input: ChangePasswordRequest,
        metadata: HttpRequestMetadata,
    ): Promise<AuthenticationHttpResult>;
    currentUser(
        accessToken: string,
        metadata: HttpRequestMetadata,
    ): Promise<CurrentUserResponse>;
    forgotPassword(
        input: ForgotPasswordRequest,
        metadata: HttpRequestMetadata,
    ): Promise<ForgotPasswordResponse>;
    logout(
        refreshCredential: string | null,
        metadata: HttpRequestMetadata,
    ): Promise<LogoutResponse>;
    logoutAll(
        accessToken: string,
        refreshCredential: string | null,
        metadata: HttpRequestMetadata,
    ): Promise<LogoutAllResponse>;
    loginWithPassword(
        input: PasswordLoginRequest,
        metadata: HttpRequestMetadata,
    ): Promise<PasswordLoginHttpResult>;
    refresh(
        refreshCredential: string,
        metadata: HttpRequestMetadata,
    ): Promise<AuthenticationHttpResult>;
    resendEmailVerification(
        input: EmailVerificationResendRequest,
        metadata: HttpRequestMetadata,
    ): Promise<EmailVerificationResendResponse>;
    resetPassword(
        input: ResetPasswordRequest,
        metadata: HttpRequestMetadata,
    ): Promise<ResetPasswordResponse>;
    signUp(
        input: SignUpRequest,
        metadata: HttpRequestMetadata,
    ): Promise<SignUpResponse>;
    verifyEmail(
        input: EmailVerificationVerifyRequest,
        metadata: HttpRequestMetadata,
    ): Promise<AuthenticationHttpResult>;
}
