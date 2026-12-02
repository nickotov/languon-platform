import "./passkeys.tsp";
import "./account-recovery.tsp";

using TypeSpec.Http;
using Languon.Wire;
using Languon.Passkeys;

namespace Languon.PasskeyCeremonies;

@minLength(1)
@pattern("^[A-Za-z0-9_-]+$")
scalar Base64Url extends string;

@maxLength(512)
scalar Challenge extends Base64Url;

@maxLength(2048)
scalar CredentialId extends Base64Url;

@maxLength(32768)
scalar CredentialData extends Base64Url;

@maxLength(200000)
scalar AttestationObject extends Base64Url;

@minLength(1)
@maxLength(253)
scalar RelyingPartyId extends string;

@minValue(-65536)
@maxValue(65536)
scalar Algorithm extends integer;

enum Transport {
    ble,
    cable,
    hybrid,
    internal,
    nfc,
    `smart-card`,
    usb,
}

enum Attachment {
    `cross-platform`,
    platform,
}

enum Hint {
    `client-device`,
    hybrid,
    `security-key`,
}

model ChallengeOptions {
    ...Record<never>;
    challenge: Challenge;

    @minValue(1)
    @maxValue(600000)
    timeout: integer;

    @maxItems(3)
    hints?: Hint[];
}

model AuthenticationOptions {
    ...ChallengeOptions;
    rpId: RelyingPartyId;
    userVerification: "required";
}

model RelyingParty {
    ...Record<never>;
    id: RelyingPartyId;
    @minLength(1) @maxLength(100) name: string;
}

model RegistrationUser {
    ...Record<never>;
    id: Challenge;
    name: AccountEmail;
    @minLength(1) @maxLength(254) displayName: string;
}

model AlgorithmOption {
    ...Record<never>;
    alg: Algorithm;
    type: "public-key";
}

model CredentialDescriptor {
    ...Record<never>;
    id: CredentialId;
    type: "public-key";
    @maxItems(7) transports?: Transport[];
}

model AuthenticatorSelection {
    ...Record<never>;
    authenticatorAttachment?: Attachment;
    residentKey: "required";
    requireResidentKey?: true;
    userVerification: "required";
}

model RegistrationOptions {
    ...ChallengeOptions;
    rp: RelyingParty;
    user: RegistrationUser;
    @minItems(1) @maxItems(16) pubKeyCredParams: AlgorithmOption[];
    attestation: "none";
    @maxItems(64) excludeCredentials?: CredentialDescriptor[];
    authenticatorSelection: AuthenticatorSelection;
}

model CeremonyOptions<Options> {
    ...Record<never>;
    flowId: Identifier;
    expiresAt: utcDateTime;
    options: Options;
}

model CredentialProperties {
    ...Record<never>;
    rk?: boolean;
}

model CredentialExtensions {
    ...Record<never>;
    credProps?: CredentialProperties;
}

model Credential<Response> {
    ...Record<never>;
    id: CredentialId;
    rawId: CredentialId;
    response: Response;
    type: "public-key";
    authenticatorAttachment?: Attachment;
    clientExtensionResults: CredentialExtensions;
}

model AttestationResponse {
    ...Record<never>;
    clientDataJSON: CredentialData;
    attestationObject: AttestationObject;
    @maxItems(7) transports?: Transport[];
    publicKeyAlgorithm?: Algorithm;
    publicKey?: CredentialData;
    authenticatorData?: CredentialData;
}

model AssertionResponse {
    ...Record<never>;
    clientDataJSON: CredentialData;
    authenticatorData: CredentialData;
    signature: CredentialData;
    userHandle: CredentialId;
}

model VerifyCredential<Response> {
    ...Record<never>;
    flowId: Identifier;
    credential: Credential<Response>;
}

model VerifyRegistration {
    ...VerifyCredential<AttestationResponse>;
    name: PasskeyName;
}

model PasskeyRegistered {
    ...PasskeyResponse;
    status: "passkey_registered";
}

@tag("Authentication")
@useAuth(bearerAuth)
@post
@route("/auth/passkeys/registration/options")
op getPasskeyRegistrationOptions(@body body: EmptyJsonObject):
    | CeremonyOptions<RegistrationOptions>
    | PasskeyFailure;

@tag("Authentication")
@useAuth(bearerAuth)
@post
@route("/auth/passkeys/registration/verify")
op verifyPasskeyRegistration(@body body: VerifyRegistration):
    | PasskeyRegistered
    | PasskeyFailure;

@tag("Authentication")
@post
@route("/auth/passkeys/authentication/options")
op getPasskeyAuthenticationOptions(@body body: EmptyJsonObject):
    | CeremonyOptions<AuthenticationOptions>
    | PasskeyFailure;

@tag("Authentication")
@post
@route("/auth/passkeys/authentication/verify")
op verifyPasskeyAuthentication(
    @body body: VerifyCredential<AssertionResponse>,
): AccountRecovery.Authenticated | PasskeyFailure;
