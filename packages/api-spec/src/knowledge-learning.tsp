import "./http.tsp";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;
using Languon.Wire;

namespace Languon.Knowledge;

model GetKnowledgeLearningResponseAttemptsEntryAnswer1 {
    ...Record<never>;
    choiceId: Identifier;
    format: "multiple-choice";
}

model GetKnowledgeLearningResponseAttemptsEntryAnswer2GapsEntry {
    ...Record<never>;
    @maxLength(8000) answer: string;
    id: Identifier;
}

model GetKnowledgeLearningResponseAttemptsEntryAnswer2 {
    ...Record<never>;
    format: "fill-in-the-blank";
    @minItems(1)
    @maxItems(100)
    gaps: GetKnowledgeLearningResponseAttemptsEntryAnswer2GapsEntry[];
}

model GetKnowledgeLearningResponseAttemptsEntryAnswer3 {
    ...Record<never>;
    format: "free-text";
    @maxLength(8000) text: string;
}

@oneOf
union GetKnowledgeLearningResponseAttemptsEntryAnswer {
    GetKnowledgeLearningResponseAttemptsEntryAnswer1,
    GetKnowledgeLearningResponseAttemptsEntryAnswer2,
    GetKnowledgeLearningResponseAttemptsEntryAnswer3,
}

model GetKnowledgeLearningResponseAttemptsEntryEvaluation1 {
    ...Record<never>;
    status: "unchecked";
}

@minLength(1)
@maxLength(2000)
scalar GetKnowledgeLearningResponseAttemptsEntryEvaluation2CorrectionsEntry
    extends string;

model GetKnowledgeLearningResponseAttemptsEntryEvaluation2CriteriaEntry {
    ...Record<never>;
    dimension: "task-completion" | "meaning" | "target-use" | "evidence";
    @minLength(1) @maxLength(2000) feedback: string;
    status: "met" | "partially-met" | "not-met" | "unable-to-assess";
}

model GetKnowledgeLearningResponseAttemptsEntryEvaluation2 {
    ...Record<never>;
    @maxItems(2)
    corrections?: GetKnowledgeLearningResponseAttemptsEntryEvaluation2CorrectionsEntry[];
    @minItems(2)
    @maxItems(4)
    criteria?: GetKnowledgeLearningResponseAttemptsEntryEvaluation2CriteriaEntry[];
    @maxLength(8000) feedback?: string;
    method: "deterministic" | "ai";
    status: "correct" | "incorrect";
    @minLength(1) @maxLength(2000) suggestedAnswer?: string;
    validAlternative?: boolean;
}

model GetKnowledgeLearningResponseAttemptsEntryEvaluation3 {
    ...Record<never>;
    @maxItems(2)
    corrections?: GetKnowledgeLearningResponseAttemptsEntryEvaluation2CorrectionsEntry[];
    @minItems(2)
    @maxItems(4)
    criteria?: GetKnowledgeLearningResponseAttemptsEntryEvaluation2CriteriaEntry[];
    @minLength(1) @maxLength(2000) feedback: string;
    method: "ai";
    status: "partially-correct" | "unable-to-assess";
    @minLength(1) @maxLength(2000) suggestedAnswer?: string;
}

@oneOf
union GetKnowledgeLearningResponseAttemptsEntryEvaluation {
    GetKnowledgeLearningResponseAttemptsEntryEvaluation1,
    GetKnowledgeLearningResponseAttemptsEntryEvaluation2,
    GetKnowledgeLearningResponseAttemptsEntryEvaluation3,
}

model GetKnowledgeLearningResponseAttemptsEntry {
    ...Record<never>;
    answer: GetKnowledgeLearningResponseAttemptsEntryAnswer;
    @format("date-time") createdAt: string;
    evaluation: GetKnowledgeLearningResponseAttemptsEntryEvaluation;
    exerciseId: Identifier;
    @pattern("^[a-f0-9]{64}$/u") exerciseRevision: string;
    id: Identifier;
    noteId: Identifier;
    @minValueExclusive(0) noteVersion: integer;
}

model GetKnowledgeLearningResponseCompletion {
    ...Record<never>;
    @format("date-time") completedAt: string;
    @minValueExclusive(0) completedNoteVersion: integer;
    noteId: Identifier;
}

model GetKnowledgeLearningResponseEventsEntry {
    ...Record<never>;
    blockId: Identifier;
    @format("date-time") createdAt: string;
    @pattern("^[a-f0-9]{64}$/u") exerciseRevision?: string;
    id: Identifier;
    kind: "hint-used" | "answer-revealed" | "transcript-revealed";
    noteId: Identifier;
    @minValueExclusive(0) noteVersion: integer;
}

model GetKnowledgeLearningResponseExerciseRevisionsEntry {
    ...Record<never>;
    exerciseId: Identifier;
    @pattern("^[a-f0-9]{64}$/u") revision: string;
}

model GetKnowledgeLearningResponse {
    ...Record<never>;
    @maxItems(100) attempts: GetKnowledgeLearningResponseAttemptsEntry[];
    completion: GetKnowledgeLearningResponseCompletion | null;
    @maxItems(100) events: GetKnowledgeLearningResponseEventsEntry[];
    @maxItems(5000)
    exerciseRevisions: GetKnowledgeLearningResponseExerciseRevisionsEntry[];
    noteId: Identifier;
    @minValueExclusive(0) noteVersion: integer;
    truncated: boolean;
    updatedSinceCompletion: boolean;
}

model SubmitKnowledgeLearningAttemptRequest {
    ...Record<never>;
    id: Identifier;
    @minValueExclusive(0) noteVersion: integer;
    exerciseId: Identifier;
    @pattern("^[a-f0-9]{64}$/u") exerciseRevision: string;
    answer: GetKnowledgeLearningResponseAttemptsEntryAnswer;
}

model SubmitKnowledgeLearningAttemptResponse {
    ...Record<never>;
    attempt: GetKnowledgeLearningResponseAttemptsEntry;
}

model RecordKnowledgeLearningEventRequest {
    ...Record<never>;
    id: Identifier;
    @minValueExclusive(0) noteVersion: integer;
    blockId: Identifier;
    @pattern("^[a-f0-9]{64}$/u") exerciseRevision?: string;
    kind: "hint-used" | "answer-revealed" | "transcript-revealed";
}

model RecordKnowledgeLearningEventResponse {
    ...Record<never>;
    event: GetKnowledgeLearningResponseEventsEntry;
}

model ResetKnowledgeLearningRequest1 {
    ...Record<never>;
    scope: "exercise";
    id: Identifier;
    @minValueExclusive(0) noteVersion: integer;
    exerciseId: Identifier;
}

model ResetKnowledgeLearningRequest2 {
    ...Record<never>;
    scope: "document";
    id: Identifier;
    @minValueExclusive(0) noteVersion: integer;
}

@oneOf
union ResetKnowledgeLearningRequest {
    ResetKnowledgeLearningRequest1,
    ResetKnowledgeLearningRequest2,
}

model ResetKnowledgeLearningResponse {
    ...Record<never>;
    reset: true;
}

model CompleteKnowledgeLearningRequest {
    ...Record<never>;
    id: Identifier;
    @minValueExclusive(0) noteVersion: integer;
    completed: boolean;
}

model CompleteKnowledgeLearningResponse {
    ...Record<never>;
    completion: GetKnowledgeLearningResponseCompletion | null;
}

model EnqueueKnowledgeExerciseEvaluationRequest {
    ...Record<never>;
    operationId: Identifier;
    attemptId: Identifier;
    replyLanguage?: EnqueueKnowledgeBlockFieldActionRequestField1SourceLanguage;
}

model EnqueueKnowledgeExerciseEvaluationResponseJobResult {
    ...Record<never>;
    @maxItems(2)
    corrections?: GetKnowledgeLearningResponseAttemptsEntryEvaluation2CorrectionsEntry[];
    @minItems(2)
    @maxItems(4)
    criteria?: GetKnowledgeLearningResponseAttemptsEntryEvaluation2CriteriaEntry[];
    @minLength(1) @maxLength(2000) feedback: string;
    status: "correct" | "partially-correct" | "incorrect" | "unable-to-assess";
    @minLength(1) @maxLength(2000) suggestedAnswer?: string;
    validAlternative: boolean;
}

model EnqueueKnowledgeExerciseEvaluationResponseJob {
    ...Record<never>;
    attempt: GetKnowledgeLearningResponseAttemptsEntry | null;
    attemptId: Identifier;
    billing?: EnqueueKnowledgeBlockFieldActionResponseJobBilling;
    completedAt: EnqueueKnowledgeBlockFieldActionResponseJobCompletedAt | null;
    @format("date-time") createdAt: string;
    exerciseId: Identifier;
    @pattern("^[a-f0-9]{64}$/u") exerciseRevision: string;
    failureCode: EnqueueKnowledgeBlockFieldActionResponseJobFailureCode | null;
    id: Identifier;
    noteId: Identifier;
    result: EnqueueKnowledgeExerciseEvaluationResponseJobResult | null;
    status: EnqueueKnowledgeBlockFieldActionResponseJobStatus;
}

model EnqueueKnowledgeExerciseEvaluationResponse {
    ...Record<never>;
    job: EnqueueKnowledgeExerciseEvaluationResponseJob;
}

@useAuth(bearerAuth)
@get
@route("/knowledge/{noteId}/learning")
op getKnowledgeLearning(
    @path noteId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
): JsonResponse<200, GetKnowledgeLearningResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/learning/attempts")
op submitKnowledgeLearningAttempt(
    @path noteId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: SubmitKnowledgeLearningAttemptRequest,
):
    | JsonResponse<200, SubmitKnowledgeLearningAttemptResponse>
    | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/learning/events")
op recordKnowledgeLearningEvent(
    @path noteId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: RecordKnowledgeLearningEventRequest,
): JsonResponse<200, RecordKnowledgeLearningEventResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/learning/reset")
op resetKnowledgeLearning(
    @path noteId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: ResetKnowledgeLearningRequest,
): JsonResponse<200, ResetKnowledgeLearningResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/learning/completion")
op completeKnowledgeLearning(
    @path noteId: Identifier,
    @header("x-languon-share-kind") shareKind?: "note" | "workbook",
    @header("x-languon-share-locator")
    @pattern("^[A-Za-z0-9_-]{32}$/u")
    shareLocator?: string,
    @header("x-languon-share-key")
    @pattern("^[A-Za-z0-9_-]{43}$/u")
    shareKey?: string,
    @body body: CompleteKnowledgeLearningRequest,
): JsonResponse<200, CompleteKnowledgeLearningResponse> | KnowledgeFailures;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/learning/evaluations")
op enqueueKnowledgeExerciseEvaluation(
    @path noteId: Identifier,
    @body body: EnqueueKnowledgeExerciseEvaluationRequest,
):
    | JsonResponse<202, EnqueueKnowledgeExerciseEvaluationResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          EnqueueKnowledgeBlockFieldActionErrorResponse
      >;

@useAuth(bearerAuth)
@get
@route("/knowledge/{noteId}/learning/evaluations/{jobId}")
op getKnowledgeExerciseEvaluation(
    @path noteId: Identifier,
    @path jobId: Identifier,
):
    | JsonResponse<200, EnqueueKnowledgeExerciseEvaluationResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          EnqueueKnowledgeBlockFieldActionErrorResponse
      >;

@useAuth(bearerAuth)
@post
@route("/knowledge/{noteId}/learning/evaluations/{jobId}/cancel")
op cancelKnowledgeExerciseEvaluation(
    @path noteId: Identifier,
    @path jobId: Identifier,
):
    | JsonResponse<200, EnqueueKnowledgeExerciseEvaluationResponse>
    | JsonResponse<
          400 | 401 | 402 | 403 | 404 | 409 | 413 | 429 | 500 | 503,
          EnqueueKnowledgeBlockFieldActionErrorResponse
      >;
