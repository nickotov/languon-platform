import "./http.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.LearnerPortraits;

alias PortraitLocale = "en" | "ru" | "fr" | "es";

alias PortraitFailures = JsonResponse<
    400 | 401 | 403 | 404 | 409 | 413 | 422 | 429 | 500 | 503,
    PortraitHttpErrorResponse
>;

@minLength(1)
@maxLength(3200)
scalar PortraitDetail extends string;

union PortraitAgeRange {
    "under-18",
    "18-34",
    "35-54",
    "55+",
    "prefer-not-to-say",
}

@minLength(2)
@maxLength(35)
@pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
scalar PortraitLanguageTag extends string;

union PortraitLanguageLevel {
    "just-starting",
    "basic",
    "intermediate",
    "advanced",
    "fluent",
    "native",
    "unsure",
}

model PortraitLanguage {
    ...Record<never>;
    @minLength(1) @maxLength(3200) clarification?: string;

    @minLength(2)
    @maxLength(35)
    @pattern("^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u")
    language: string;

    learning: boolean;
    level?: PortraitLanguageLevel;
}

union PortraitTopic {
    "languages",
    "explanation-languages",
    "goals",
    "style",
    "accommodations",
    "hobbies",
    "age",
    "update",
}

model PortraitNote {
    ...Record<never>;
    id: Identifier;
    @minLength(1) @maxLength(3200) text: string;
    topic: PortraitTopic;
}

model PortraitItems {
    ...Record<never>;
    @maxItems(12) accommodations?: PortraitDetail[] = #[];
    ageRange?: PortraitAgeRange;
    approach?: "examples-first" | "theory-first" | "balanced";
    detail?: "concise" | "detailed";
    @maxItems(10) explanationLanguages?: PortraitLanguageTag[] = #[];
    @maxItems(12) goals?: PortraitDetail[] = #[];
    @maxItems(12) hobbies?: PortraitDetail[] = #[];
    @maxItems(30) languages?: PortraitLanguage[] = #[];
    mixedLanguage?: boolean;
    mixedLanguageFrequency?: "helpful" | "sometimes" | "avoid";
    @minLength(1) @maxLength(3200) mixingNote?: string;
    @maxItems(12) notes?: PortraitNote[];
    tone?: "friendly" | "balanced" | "formal";
    wording?: "simple" | "balanced" | "academic";
}

model ApprovedPortrait {
    ...Record<never>;
    items: PortraitItems;
    locale: PortraitLocale;
    @maxLength(10000) summary: string;
    @format("date-time") updatedAt: string;
}

model PortraitDraft {
    ...Record<never>;
    @minValue(0) baseApprovedVersion: integer;
    @format("date-time") expiresAt: string;
    items: PortraitItems;
    locale: PortraitLocale;
    @maxLength(10000) summary: string;
    @format("date-time") updatedAt: string;
}

model PortraitState {
    ...Record<never>;
    approved: ApprovedPortrait | null;
    @minValue(0) approvedVersion: integer;
    draft: PortraitDraft | null;
    @minValue(0) generation: integer;
    useEnabled: boolean;
    @minValue(0) version: integer;
}

model PortraitHttpError {
    code: string;
    correlationId: Identifier;
    message: string;
}

model PortraitHttpErrorResponse {
    error: PortraitHttpError;
}

model PortraitInterview {
    ...Record<never>;
    @format("date-time") expiresAt: string;
    id: Identifier;
    locale: PortraitLocale;
}

model ReadPortraitInterviewStatusResponse {
    ...Record<never>;
    creditsBypass: boolean;
    interview: PortraitInterview | null;
}

model SavePortraitDraftRequest {
    ...Record<never>;
    @minValue(0) expectedVersion: integer;
    @minValue(0) baseApprovedVersion: integer;
    items: PortraitItems;
    locale: PortraitLocale;
}

model ApprovePortraitRequest {
    ...Record<never>;
    @minValue(0) expectedVersion: integer;
    @minValue(0) expectedApprovedVersion: integer;
}

model SetPortraitUseRequest {
    ...Record<never>;
    @minValue(0) expectedVersion: integer;
    enabled: boolean;
}

model DeleteLearnerPortraitRequest {
    ...Record<never>;
    @minValue(0) expectedVersion: integer;
    confirmed: true;
}

model StartPortraitInterviewRequest {
    ...Record<never>;
    @minValue(0) expectedVersion: integer;
    locale: PortraitLocale;
}

model PortraitOperationBilling {
    ...Record<never>;
    chargedCredits: string | null;
    heldCredits: string;
    measurement: "measured" | "estimated" | "unknown" | null;
    state: "held" | "charged" | "released" | "free";
}

model PortraitActiveOperation {
    ...Record<never>;
    billing?: PortraitOperationBilling;
    errorCode: unknown | null;
    id: Identifier;
    interviewId: Identifier;
    result: unknown | null;
    state: "queued" | "running" | "cancelled";
}

model PortraitQuestionOption {
    ...Record<never>;
    @pattern("^[a-z0-9-]{1,60}$") id: string;
    @minLength(1) @maxLength(3200) label: string;
}

model PortraitInterviewerOutput {
    ...Record<never>;
    @minLength(1) @maxLength(3200) answerSummary?: string;
    locale?: PortraitLocale;
    @minLength(1) @maxLength(48000) message: string;
    multiSelect: boolean;
    @maxItems(12) options: PortraitQuestionOption[];
    proposedItems?: PortraitItems;
    redirect?: "/knowledge";
    topic: PortraitTopic;
}

model PortraitCompletedOperation {
    ...Record<never>;
    @minValue(0) baseGeneration: integer;
    @minValue(0) baseVersion: integer;
    billing?: PortraitOperationBilling;
    errorCode: unknown | null;
    id: Identifier;
    interviewId: Identifier;
    result: PortraitInterviewerOutput;
    stale: boolean;
    state: "succeeded";
}

model StartPortraitInterviewResponse {
    activeOperation?: PortraitActiveOperation;
    context?: unknown | null;
    creditsBypass: boolean;
    @format("date-time") expiresAt: string;
    initialQuestion: PortraitInterviewerOutput;
    interviewId: Identifier;
    latestCompletedOperation?: PortraitCompletedOperation;
}

model DiscardPortraitInterviewRequest {
    ...Record<never>;
    @minValue(0) expectedVersion: integer;
}

model PortraitInterviewAnswer {
    ...Record<never>;
    kind: "answer";
    topic: PortraitTopic;
    requestedLocale?: PortraitLocale;
    @minLength(1) @maxLength(3200) text?: string;
    @maxItems(12) selected?: PortraitDetail[];
}

model PortraitInterviewMessage {
    ...Record<never>;
    kind: "chat";
    topic: PortraitTopic;
    requestedLocale?: PortraitLocale;
    @minLength(1) @maxLength(16000) text: string;
}

model PortraitInterviewSkip {
    ...Record<never>;
    kind: "skip";
    topic: PortraitTopic;
    requestedLocale?: PortraitLocale;
}

@oneOf
union PortraitInterviewInput {
    PortraitInterviewAnswer,
    PortraitInterviewMessage,
    PortraitInterviewSkip,
}

model SubmitPortraitInterviewRequest {
    ...Record<never>;
    confirmedQuoteId?: Identifier;
    interviewId: Identifier;
    @minValue(0) expectedVersion: integer;
    @minValue(0) expectedGeneration: integer;
    idempotencyKey: Identifier;
    paidAcknowledged?: boolean = false;
    input: PortraitInterviewInput;
}

union PortraitOperationState {
    "queued",
    "running",
    "succeeded",
    "failed",
    "cancelled",
}

model PortraitInterviewOperation {
    ...Record<never>;
    billing?: PortraitOperationBilling;
    errorCode: string | null;
    id: Identifier;
    interviewId: Identifier;
    result: PortraitInterviewerOutput | null;
    state: PortraitOperationState;
}

model SetPortraitInterviewLocaleRequest {
    ...Record<never>;
    @minValue(0) expectedVersion: integer;
    locale: PortraitLocale;
    interviewId: Identifier;
}

model SetPortraitInterviewLocaleResponse {
    context?: unknown | null;
    @format("date-time") expiresAt: string;
    interviewId: Identifier;
}

@useAuth(bearerAuth)
@get
@route("/learner-portrait")
op readLearnerPortrait(): PortraitState | PortraitFailures;

@useAuth(bearerAuth)
@get
@route("/learner-portrait/interview/status")
op readPortraitInterviewStatus():
    | ReadPortraitInterviewStatusResponse
    | PortraitFailures;

@useAuth(bearerAuth)
@patch
@route("/learner-portrait/draft")
op savePortraitDraft(@body body: SavePortraitDraftRequest):
    | PortraitState
    | PortraitFailures;

@useAuth(bearerAuth)
@post
@route("/learner-portrait/approve")
op approvePortrait(@body body: ApprovePortraitRequest):
    | PortraitState
    | PortraitFailures;

@useAuth(bearerAuth)
@patch
@route("/learner-portrait/use")
op setPortraitUse(@body body: SetPortraitUseRequest):
    | PortraitState
    | PortraitFailures;

@useAuth(bearerAuth)
@delete
@route("/learner-portrait")
op deleteLearnerPortrait(@body body: DeleteLearnerPortraitRequest):
    | PortraitState
    | PortraitFailures;

@useAuth(bearerAuth)
@post
@route("/learner-portrait/interview")
op startPortraitInterview(@body body: StartPortraitInterviewRequest):
    | StartPortraitInterviewResponse
    | PortraitFailures;

@useAuth(bearerAuth)
@post
@route("/learner-portrait/interview/discard")
op discardPortraitInterview(@body body: DiscardPortraitInterviewRequest):
    | PortraitState
    | PortraitFailures;

@useAuth(bearerAuth)
@post
@route("/learner-portrait/interview/responses")
op submitPortraitInterview(@body body: SubmitPortraitInterviewRequest):
    | JsonResponse<202, PortraitInterviewOperation>
    | PortraitFailures;

@useAuth(bearerAuth)
@patch
@route("/learner-portrait/interview/locale")
op setPortraitInterviewLocale(@body body: SetPortraitInterviewLocaleRequest):
    | SetPortraitInterviewLocaleResponse
    | PortraitFailures;

@useAuth(bearerAuth)
@get
@route("/learner-portrait/interview/responses/{operationId}")
op readPortraitInterviewOperation(@path operationId: Identifier):
    | PortraitInterviewOperation
    | PortraitFailures;

@useAuth(bearerAuth)
@post
@route("/learner-portrait/interview/responses/{operationId}/stop")
op stopPortraitInterviewOperation(@path operationId: Identifier):
    | PortraitInterviewOperation
    | PortraitFailures;
