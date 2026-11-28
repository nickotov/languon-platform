import type { HttpRequestMetadata } from '../../../../interface/http/request-metadata';
import type {
    AuthenticationSuccessResponse,
    PasskeyAuthenticationOptionsResponse,
    PasskeyAuthenticationVerifyRequest,
    PasskeyListResponse,
    PasskeyRegistrationOptionsResponse,
    PasskeyRegistrationVerifyRequest,
    PasskeyRegistrationVerifyResponse,
    RenamePasskeyRequest,
    RenamePasskeyResponse,
    RevokePasskeyResponse,
} from '@languon/contracts';

export interface PasskeyAuthenticationHttpResult {
    refreshCredential: string;
    response: AuthenticationSuccessResponse;
}

export interface PasskeyHttpOperations {
    authenticationOptions(
        metadata: HttpRequestMetadata,
    ): Promise<PasskeyAuthenticationOptionsResponse>;
    list(
        accessToken: string,
        metadata: HttpRequestMetadata,
    ): Promise<PasskeyListResponse>;
    registrationOptions(
        accessToken: string,
        metadata: HttpRequestMetadata,
    ): Promise<PasskeyRegistrationOptionsResponse>;
    rename(
        accessToken: string,
        passkeyId: string,
        input: RenamePasskeyRequest,
        metadata: HttpRequestMetadata,
    ): Promise<RenamePasskeyResponse>;
    revoke(
        accessToken: string,
        passkeyId: string,
        metadata: HttpRequestMetadata,
    ): Promise<RevokePasskeyResponse>;
    verifyAuthentication(
        input: PasskeyAuthenticationVerifyRequest,
        metadata: HttpRequestMetadata,
    ): Promise<PasskeyAuthenticationHttpResult>;
    verifyRegistration(
        accessToken: string,
        input: PasskeyRegistrationVerifyRequest,
        metadata: HttpRequestMetadata,
    ): Promise<PasskeyRegistrationVerifyResponse>;
}
