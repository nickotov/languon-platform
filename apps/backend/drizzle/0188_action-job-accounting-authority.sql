-- Check active rows only. Terminal receipts and ledger facts keep their original shape.
CREATE FUNCTION public.languon_job_accounting_supported(
    snapshot jsonb, per_attempt boolean, reservation uuid, pricing_revision integer, allow_unaccounted boolean
) RETURNS boolean LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
    SELECT per_attempt IS FALSE AND reservation IS NULL AND (
        coalesce(
            snapshot->'actionAccountingVersion' = '1'::jsonb
            AND jsonb_typeof(snapshot->'actionBudgetMilli') = 'string'
            AND snapshot->>'actionBudgetMilli' ~ '^[0-9]+$'
            AND snapshot->>'actionFunding' IN ('customer','operator','unlimited')
            AND jsonb_typeof(snapshot->'actionPolicyVersion') = 'number'
            AND snapshot->>'actionPolicyVersion' ~ '^[0-9]+$'
            AND jsonb_typeof(snapshot->'actionProviderPrice') = 'object'
            AND jsonb_typeof(snapshot->'aggregateBudget') = 'object'
            AND jsonb_typeof(snapshot->'creditPricing') = 'object'
            AND jsonb_typeof(snapshot->'providerId') = 'string'
            AND jsonb_typeof(snapshot->'modelId') = 'string', false
        ) OR (allow_unaccounted AND pricing_revision IS NULL
            AND NOT (coalesce(snapshot, '{}'::jsonb) ? 'actionAccountingVersion'))
    )
$$;
--> statement-breakpoint
-- Hold these locks through validation and constraint installation. No balances,
-- reservations, receipts or jobs are rewritten during the upgrade.
LOCK TABLE public.texts_ai_jobs, public.sentence_ai_jobs, public.dictionary_text_selection_jobs,
    public.dictionary_generation_jobs, public.learner_portrait_interview_operations, public.conversation_turns, public.ai_credit_reservations IN SHARE ROW EXCLUSIVE MODE;
--> statement-breakpoint
DO $$
DECLARE
    relation_name text;
    unfinished boolean;
BEGIN
    IF EXISTS (SELECT FROM public.ai_credit_reservations
        WHERE state = 'active' AND job_kind IN ('text-detection','text-translation',
            'sentence-generation','sentence-check','text-selection-card','dictionary-generation','portrait-interview','conversation-turn')) THEN
        RAISE EXCEPTION 'Active per-attempt AI reservations require settlement before upgrade'
            USING HINT = 'Pause admissions and let the previous release finish or cancel its jobs. Reconcile outstanding ai_credit_reservations by job_kind and job_id before retrying. Preserve wallet history.';
    END IF;
    -- Interview and conversation admissions fill their execution within a transaction.
    -- Inspect committed outstanding operations after the writer locks have been acquired.
    IF EXISTS (SELECT FROM public.learner_portrait_interview_operations
        WHERE state IN ('queued','running') AND execution->'actionAccountingVersion' IS DISTINCT FROM '1'::jsonb)
        OR EXISTS (SELECT FROM public.conversation_turns
        WHERE status IN ('queued','running') AND execution->'actionAccountingVersion' IS DISTINCT FROM '1'::jsonb) THEN
        RAISE EXCEPTION 'Unversioned active interviews or conversation turns require accounting reconciliation before upgrade'
            USING HINT = 'Pause admissions and drain or cancel outstanding operations using their owning release before retrying. Preserve their accounting receipts.';
    END IF;
    FOREACH relation_name IN ARRAY ARRAY['texts_ai_jobs','sentence_ai_jobs','dictionary_text_selection_jobs','dictionary_generation_jobs'] LOOP
        EXECUTE format('SELECT EXISTS (SELECT FROM public.%I WHERE execution_state IN (''queued'',''running'')
            AND NOT public.languon_job_accounting_supported(selected_execution_snapshot, ai_credit_accounted,
                ai_credit_reservation_id, ai_credit_pricing_revision, $1))', relation_name)
            INTO unfinished USING relation_name = 'dictionary_generation_jobs';
        IF unfinished THEN
            RAISE EXCEPTION 'Unfinished jobs in % require accounting reconciliation before upgrade', relation_name
                USING HINT = 'Pause admissions and drain or cancel unsupported jobs with the previous release. Investigate inconsistent rows against their immutable wallet and provider receipts before retrying.';
        END IF;
    END LOOP;
END $$;
--> statement-breakpoint
ALTER TABLE "dictionary_generation_jobs" ADD CONSTRAINT "dictionary_generation_jobs_active_accounting" CHECK ("dictionary_generation_jobs"."execution_state" not in ('queued','running') or public.languon_job_accounting_supported("dictionary_generation_jobs"."selected_execution_snapshot", "dictionary_generation_jobs"."ai_credit_accounted", "dictionary_generation_jobs"."ai_credit_reservation_id", "dictionary_generation_jobs"."ai_credit_pricing_revision", true));--> statement-breakpoint
ALTER TABLE "sentence_ai_jobs" ADD CONSTRAINT "sentence_ai_jobs_active_accounting" CHECK ("sentence_ai_jobs"."execution_state" not in ('queued','running') or public.languon_job_accounting_supported("sentence_ai_jobs"."selected_execution_snapshot", "sentence_ai_jobs"."ai_credit_accounted", "sentence_ai_jobs"."ai_credit_reservation_id", "sentence_ai_jobs"."ai_credit_pricing_revision", false));--> statement-breakpoint
ALTER TABLE "texts_ai_jobs" ADD CONSTRAINT "texts_ai_jobs_active_accounting" CHECK ("texts_ai_jobs"."execution_state" not in ('queued','running') or public.languon_job_accounting_supported("texts_ai_jobs"."selected_execution_snapshot", "texts_ai_jobs"."ai_credit_accounted", "texts_ai_jobs"."ai_credit_reservation_id", "texts_ai_jobs"."ai_credit_pricing_revision", false));--> statement-breakpoint
ALTER TABLE "dictionary_text_selection_jobs" ADD CONSTRAINT "dictionary_text_selection_jobs_active_accounting" CHECK ("dictionary_text_selection_jobs"."execution_state" not in ('queued','running') or public.languon_job_accounting_supported("dictionary_text_selection_jobs"."selected_execution_snapshot", "dictionary_text_selection_jobs"."ai_credit_accounted", "dictionary_text_selection_jobs"."ai_credit_reservation_id", "dictionary_text_selection_jobs"."ai_credit_pricing_revision", false));
--> statement-breakpoint
CREATE FUNCTION public.languon_guard_retired_job_reservation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'This job family requires action accounting'
        USING ERRCODE = '23514';
END $$;
--> statement-breakpoint
CREATE TRIGGER ai_credit_reservations_current_admission
BEFORE INSERT ON public.ai_credit_reservations
FOR EACH ROW WHEN (NEW.job_kind IN ('text-detection','text-translation','sentence-generation',
    'sentence-check','text-selection-card','dictionary-generation','conversation-turn','portrait-interview'))
EXECUTE FUNCTION public.languon_guard_retired_job_reservation();
