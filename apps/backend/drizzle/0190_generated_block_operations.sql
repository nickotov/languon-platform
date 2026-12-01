DROP INDEX "conversation_content_proposals_turn_target_unique";--> statement-breakpoint
ALTER TABLE "conversation_content_proposals" ADD COLUMN "parent_block" jsonb;--> statement-breakpoint
ALTER TABLE "conversation_content_proposals" ADD COLUMN "operation_id" text;--> statement-breakpoint
CREATE UNIQUE INDEX "conversation_content_proposals_turn_operation_unique" ON "conversation_content_proposals" USING btree ("turn_id",coalesce('op:' || "operation_id", "target_block_id"::text, 'append'));
--> statement-breakpoint
ALTER TABLE public.conversation_content_proposals DROP CONSTRAINT conversation_block_proposals_target;
--> statement-breakpoint
ALTER TABLE public.conversation_content_proposals ADD CONSTRAINT conversation_block_proposals_target CHECK (
  ((target_block_id IS NULL) = (target_snapshot IS NULL)) OR
  (parent_block IS NOT NULL AND target_block_id IS NULL AND target_snapshot IS NOT NULL)
);
--> statement-breakpoint
-- Canonical proposal authority: frozen local named sources participate in the
-- existing stale-source and independent-copy contract. Migration generation
-- copies this function; historical migrations remain immutable.
CREATE OR REPLACE FUNCTION public.languon_propose_learning_content_change(
 turn_value uuid, lease_value uuid, body_value jsonb, target_value uuid
) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE t public.conversation_turns%ROWTYPE; c public.conversation_chats%ROWTYPE;
 n public.knowledge_notes%ROWTYPE; branch_value uuid; version_value integer;
 actual_version integer; proposal_value uuid := gen_random_uuid();
 branch_body jsonb; target_body jsonb; source_ref text; dependency_body jsonb;
 existing_proposal uuid; source_kind text;
 operation_value text := body_value->>'operationId'; parent_value jsonb := body_value->'parentBlock';
 refs_value jsonb := coalesce(body_value->'sourceBlocks','[]'::jsonb);
 ref_value jsonb; ref_block jsonb; frozen_blocks jsonb := '[]'::jsonb;
 original_draft jsonb; parent_source jsonb; parent_row public.conversation_content_proposals%ROWTYPE;
 dependencies_value jsonb := '[]'::jsonb; blocks_value jsonb;
BEGIN
  IF jsonb_typeof(body_value) IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'Invalid proposed content' USING ERRCODE='23514';
  END IF;
  body_value := body_value - 'operationId' - 'parentBlock' - 'sourceBlocks';
  IF operation_value IS NOT NULL AND operation_value !~ '^[A-Za-z0-9_-]{1,80}$' THEN
    RAISE EXCEPTION 'Invalid operation identity' USING ERRCODE='23514';
  END IF;
  IF jsonb_typeof(refs_value) IS DISTINCT FROM 'array' OR jsonb_array_length(refs_value)>8
    OR (parent_value IS NOT NULL AND target_value IS NOT NULL) THEN
    RAISE EXCEPTION 'Invalid proposal references' USING ERRCODE='23514';
  END IF;
  IF jsonb_typeof(body_value) IS DISTINCT FROM 'object'
     OR body_value->>'schemaVersion' IS DISTINCT FROM '2'
     OR body_value->'document'->>'type' IS DISTINCT FROM 'doc'
     OR jsonb_typeof(body_value->'document'->'content') IS DISTINCT FROM 'array'
     OR octet_length(body_value::text)>500000 THEN
    RAISE EXCEPTION 'Invalid proposed content' USING ERRCODE='23514';
  END IF;
  IF jsonb_array_length(body_value->'document'->'content') NOT BETWEEN 1 AND 5000 THEN
    RAISE EXCEPTION 'Invalid proposed content size' USING ERRCODE='23514';
  END IF;
  SELECT coalesce(jsonb_agg(node->'attrs'->'block'),'[]'::jsonb) INTO blocks_value
  FROM jsonb_array_elements(body_value->'document'->'content') node
  WHERE node->>'type'='learningBlock';
 SELECT * INTO t FROM public.conversation_turns WHERE id=turn_value FOR UPDATE;
 IF NOT FOUND OR t.status<>'running' OR t.cancel_requested
  OR t.lease_token IS NULL OR t.lease_token IS DISTINCT FROM lease_value OR t.lease_until<=clock_timestamp()
  OR t.lease_until IS NULL THEN RAISE EXCEPTION 'The response is no longer active' USING ERRCODE='23514'; END IF;
 SELECT * INTO c FROM public.conversation_chats WHERE id=t.conversation_id AND owner_id=t.owner_id FOR SHARE;
 IF NOT FOUND OR c.source_kind<>'knowledge' OR c.source->>'view'='saved' OR c.source ? 'shareKind'
  OR t.authority->>'sourceOwnerId' IS DISTINCT FROM t.owner_id::text
  OR NOT EXISTS(SELECT 1 FROM public.users WHERE id=t.owner_id AND status='active')
 THEN RAISE EXCEPTION 'Only the document owner can propose blocks' USING ERRCODE='23514'; END IF;
 SELECT * INTO n FROM public.knowledge_notes WHERE id=c.source_id AND owner_id=t.owner_id FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'The source is unavailable' USING ERRCODE='23514'; END IF;
 branch_value := (t.source_snapshot->'blockTarget'->>'branchId')::uuid;
 version_value := (t.source_snapshot->'blockTarget'->>'version')::integer;
 SELECT version INTO actual_version FROM public.knowledge_working_branches
  WHERE id=branch_value AND note_id=n.id FOR UPDATE;
 IF NOT FOUND OR actual_version IS DISTINCT FROM version_value THEN
  RAISE EXCEPTION 'The working document changed during generation' USING ERRCODE='23514'; END IF;
 -- Resolve each exact version under this active turn. Admitted references and
 -- validated operations from this turn/retry chain are the only source capabilities.
 FOR ref_value IN SELECT value FROM jsonb_array_elements(refs_value || CASE WHEN parent_value IS NULL THEN '[]'::jsonb ELSE jsonb_build_array(parent_value) END)
 LOOP
  SELECT p.* INTO parent_row FROM public.conversation_content_proposals p
   WHERE p.id=(ref_value->>'proposalId')::uuid AND p.conversation_id=c.id AND p.note_id=n.id AND p.branch_id=branch_value
    AND ((p.turn_id=t.id AND p.operation_id IS NOT NULL) OR EXISTS (
      SELECT 1 FROM jsonb_array_elements(t.source_snapshot->'proposalBlocks') s
      WHERE s->>'proposalId'=p.id::text AND s->'block'->>'id'=ref_value->>'blockId'
    ) OR EXISTS (
      SELECT 1 FROM jsonb_array_elements(t.source_snapshot->'completedBlockOperations') s
      WHERE s->>'proposalId'=p.id::text
    ));
  IF NOT FOUND THEN RAISE EXCEPTION 'Unavailable generated source' USING ERRCODE='23514'; END IF;
  SELECT node->'attrs'->'block' INTO ref_block FROM jsonb_array_elements(parent_row.body->'document'->'content') node
   WHERE node->>'type'='learningBlock' AND node->'attrs'->'block'->>'id'=ref_value->>'blockId';
  IF ref_block IS NULL THEN RAISE EXCEPTION 'Unavailable generated block' USING ERRCODE='23514'; END IF;
  IF ref_value=parent_value THEN
    parent_source := ref_block;
    IF jsonb_array_length(blocks_value)<>1 OR jsonb_array_length(body_value->'document'->'content')<>1
       OR blocks_value->0->>'id' IS DISTINCT FROM ref_block->>'id'
       OR blocks_value->0->>'type' IS DISTINCT FROM ref_block->>'type' THEN
       RAISE EXCEPTION 'A revision must retain its source identity and type' USING ERRCODE='23514'; END IF;
    -- The draft target stays pinned to the original before-image even if
    -- the draft was edited since that proposal. Applying rechecks that image.
    target_value := parent_row.target_block_id;
    target_body := parent_row.target_snapshot;
    frozen_blocks := frozen_blocks || parent_row.dependency_snapshots;
  ELSE
    frozen_blocks := jsonb_build_array(ref_block) || frozen_blocks;
  END IF;
 END LOOP;
 SELECT content->'body'->'document' INTO branch_body FROM public.knowledge_working_branches WHERE id=branch_value;
 IF parent_source IS NOT NULL AND EXISTS(
    SELECT 1 FROM jsonb_array_elements(branch_body->'content') node WHERE node->'attrs'->'block'->>'id'=parent_source->>'id'
 ) THEN
    -- Prefer the exact parent as before-image when it is present in the
    -- draft, or when there was no earlier captured replacement target.
    IF target_body IS NULL OR EXISTS (SELECT 1 FROM jsonb_array_elements(branch_body->'content') node
       WHERE node->'attrs'->'block'=parent_source) THEN
       target_value := (parent_source->>'id')::uuid;
       target_body := parent_source;
    END IF;
 END IF;
 SELECT id INTO existing_proposal FROM public.conversation_content_proposals
  WHERE turn_id=t.id AND (operation_value IS NOT NULL AND operation_id=operation_value
   OR operation_value IS NULL AND operation_id IS NULL AND target_block_id IS NOT DISTINCT FROM target_value);
 IF FOUND THEN
  IF EXISTS(SELECT 1 FROM public.conversation_content_proposals WHERE id=existing_proposal AND body=body_value AND parent_block IS NOT DISTINCT FROM parent_value) THEN RETURN existing_proposal; END IF;
  RAISE EXCEPTION 'A proposal already exists for this target' USING ERRCODE='23505';
 END IF;
 IF (SELECT count(*) FROM public.conversation_content_proposals WHERE turn_id=t.id)>=8 THEN
  RAISE EXCEPTION 'The response proposal limit was reached' USING ERRCODE='23514'; END IF;
 -- Canonical proposals are bounded to100k UTF-16 units. Allow their UTF-8
 -- encoding plus JSONB formatting without excluding valid multilingual text.
 IF jsonb_typeof(blocks_value) IS DISTINCT FROM 'array' OR octet_length(blocks_value::text)>500000 THEN
  RAISE EXCEPTION 'Invalid proposed blocks' USING ERRCODE='23514'; END IF;
 IF jsonb_array_length(blocks_value)>25 OR EXISTS(
  SELECT 1 FROM jsonb_array_elements(blocks_value) b WHERE jsonb_typeof(b)<>'object'
  OR jsonb_typeof(b->'id') IS DISTINCT FROM 'string'
  OR b->>'id' !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
  OR coalesce(b->>'type','') NOT IN('video','vocabulary','bilingual-text','audio','grammar','exercise')
 ) THEN RAISE EXCEPTION 'Invalid proposed blocks' USING ERRCODE='23514'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(blocks_value) b WHERE b->>'type'='audio'
  AND b ? 'assetId' AND NOT EXISTS(SELECT 1 FROM public.knowledge_media_assets a WHERE a.note_id=n.id AND a.id::text=b->>'assetId'))
 THEN RAISE EXCEPTION 'Audio content must belong to this note' USING ERRCODE='23514'; END IF;
 IF target_value IS NOT NULL AND parent_source IS NULL THEN
  IF jsonb_array_length(coalesce(t.source_snapshot->'blockReferences', '[]'::jsonb))>0
   AND NOT (t.source_snapshot->'blockReferences' ? target_value::text) THEN
   RAISE EXCEPTION 'An update must target an explicitly mentioned block' USING ERRCODE='23514'; END IF;
  IF jsonb_array_length(blocks_value) <> 1 OR jsonb_array_length(body_value->'document'->'content') <> 1 THEN RAISE EXCEPTION 'An update requires one block' USING ERRCODE='23514'; END IF;
  WITH RECURSIVE nodes(value) AS (
   SELECT branch_body
   UNION ALL
   SELECT child FROM nodes CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(value->'content')='array' THEN value->'content' ELSE '[]'::jsonb END) child
  ) SELECT value->'attrs'->'block' INTO target_body FROM nodes
    WHERE value->>'type'='learningBlock' AND value->'attrs'->'block'->>'id'=target_value::text;
  -- Keep the exact authorized pre-edit source across automatic stages even
  -- when the user explicitly continued with a historical draft snapshot.
  SELECT b INTO original_draft FROM public.conversation_generation_run_actions a
    JOIN public.conversation_generation_plan_revisions r ON r.run_id=a.run_id AND r.revision=a.revision
    CROSS JOIN LATERAL jsonb_array_elements(r.sources) src
    CROSS JOIN LATERAL jsonb_array_elements(src->'blocks') b
    WHERE a.turn_id=t.id AND NOT src ? 'proposalId' AND b->>'id'=target_value::text
      AND EXISTS(SELECT 1 FROM jsonb_array_elements(r.plan->'tasks') task
        WHERE task->>'vocabularyEdit'='translate') LIMIT 1;
  target_body := coalesce(original_draft,target_body);
  IF target_body IS NULL OR target_body->>'type' IS DISTINCT FROM blocks_value->0->>'type' THEN
   RAISE EXCEPTION 'The target block is unavailable or has a different type' USING ERRCODE='23514'; END IF;
  IF blocks_value->0->>'id' IS DISTINCT FROM target_value::text THEN RAISE EXCEPTION 'The replacement identity must match its target' USING ERRCODE='23514'; END IF;
 END IF;
 -- An append can coexist with unrelated edits. Grounded questions retain exact
 -- existing source blocks so apply can detect changed passages and copying can
 -- include an independent, correctly remapped source rather than mis-grounding.
 -- A named local reference has a material kind distinct from the legacy
 -- passage/media references. Historical origins never authorize local reads.
 IF EXISTS(
  SELECT 1 FROM jsonb_array_elements(blocks_value) b
  CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(b->'semantics'->'sources')='array' THEN b->'semantics'->'sources' ELSE '[]'::jsonb END) source
  WHERE b->>'type'='exercise' AND source->'origin'->>'kind'='block'
   AND (jsonb_typeof(source->'origin'->'blockId') IS DISTINCT FROM 'string'
    OR source->'origin'->>'blockId' !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
    OR coalesce(source->>'kind','') NOT IN ('vocabulary','grammar','text','audio'))
 ) THEN RAISE EXCEPTION 'The named question source is invalid' USING ERRCODE='23514'; END IF;
 FOR source_ref,source_kind IN
  SELECT DISTINCT reference.id,reference.kind FROM (
   SELECT legacy.id,NULL::text AS kind
    FROM jsonb_array_elements(blocks_value) b
    CROSS JOIN LATERAL (VALUES (b->'source'->>'blockId'),(b->'group'->>'parentBlockId')) AS legacy(id)
    WHERE b->>'type'='exercise'
   UNION ALL
   SELECT source->'origin'->>'blockId',
    CASE source->>'kind' WHEN 'vocabulary' THEN 'vocabulary' WHEN 'grammar' THEN 'grammar' WHEN 'text' THEN 'bilingual-text' WHEN 'audio' THEN 'audio' END
    FROM jsonb_array_elements(blocks_value) b
    CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(b->'semantics'->'sources')='array' THEN b->'semantics'->'sources' ELSE '[]'::jsonb END) source
    WHERE b->>'type'='exercise' AND source->'origin'->>'kind'='block'
  ) reference WHERE reference.id IS NOT NULL
 LOOP
  SELECT b INTO dependency_body FROM jsonb_array_elements(blocks_value) b WHERE b->>'id'=source_ref;
  IF FOUND THEN
   IF source_kind IS NOT NULL AND dependency_body->>'type' IS DISTINCT FROM source_kind THEN
    RAISE EXCEPTION 'The named question source has a different material kind' USING ERRCODE='23514'; END IF;
   CONTINUE;
  END IF;
  SELECT b INTO dependency_body FROM jsonb_array_elements(frozen_blocks) b WHERE b->>'id'=source_ref LIMIT 1;
  IF dependency_body IS NULL THEN
  WITH RECURSIVE nodes(value) AS (
   SELECT branch_body
   UNION ALL
   SELECT child FROM nodes CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(value->'content')='array' THEN value->'content' ELSE '[]'::jsonb END) child
  ) SELECT value->'attrs'->'block' INTO dependency_body FROM nodes
    WHERE value->>'type'='learningBlock' AND value->'attrs'->'block'->>'id'=source_ref;
  END IF;
  IF dependency_body IS NULL THEN RAISE EXCEPTION 'The question source is unavailable' USING ERRCODE='23514'; END IF;
  IF source_kind IS NOT NULL AND dependency_body->>'type' IS DISTINCT FROM source_kind THEN
   RAISE EXCEPTION 'The named question source has a different material kind' USING ERRCODE='23514'; END IF;
  IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(dependencies_value) b WHERE b->>'id'=source_ref) THEN
   dependencies_value := dependencies_value || jsonb_build_array(dependency_body);
  END IF;
 END LOOP;
 INSERT INTO public.conversation_content_proposals(id,conversation_id,turn_id,note_id,branch_id,base_branch_version,body,created_at,target_block_id,target_snapshot,dependency_snapshots,parent_block,operation_id)
 VALUES(proposal_value,c.id,t.id,n.id,branch_value,version_value,body_value,clock_timestamp(),target_value,coalesce(target_body,parent_source),dependencies_value,parent_value,operation_value);
 RETURN proposal_value;
END $$;
REVOKE ALL ON FUNCTION public.languon_propose_learning_content_change(uuid,uuid,jsonb,uuid) FROM PUBLIC;

--> statement-breakpoint
-- Read only an exact same-chat proposal under the worker's active lease.
CREATE OR REPLACE FUNCTION public.languon_read_learning_content_proposal(
 turn_value uuid, lease_value uuid, proposal_value uuid
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE t public.conversation_turns%ROWTYPE; c public.conversation_chats%ROWTYPE;
 result_value jsonb;
BEGIN
 SELECT * INTO t FROM public.conversation_turns WHERE id=turn_value FOR UPDATE;
 IF NOT FOUND OR t.status<>'running' OR t.cancel_requested
  OR t.lease_token IS NULL OR t.lease_token IS DISTINCT FROM lease_value
  OR t.lease_until IS NULL OR t.lease_until<=clock_timestamp() THEN
  RAISE EXCEPTION 'The response is no longer active' USING ERRCODE='23514'; END IF;
 SELECT * INTO c FROM public.conversation_chats WHERE id=t.conversation_id AND owner_id=t.owner_id FOR SHARE;
 IF NOT FOUND OR c.source_kind<>'knowledge' OR c.source->>'view'='saved' OR c.source ? 'shareKind'
  OR t.authority->>'sourceOwnerId' IS DISTINCT FROM t.owner_id::text
  OR NOT EXISTS(SELECT 1 FROM public.users WHERE id=t.owner_id AND status='active')
  OR NOT EXISTS(SELECT 1 FROM public.knowledge_notes WHERE id=c.source_id AND owner_id=t.owner_id)
 THEN RAISE EXCEPTION 'The source is unavailable' USING ERRCODE='23514'; END IF;
 SELECT jsonb_build_object(
        'id',p.id,'conversationId',p.conversation_id,'turnId',p.turn_id,
        'noteId',p.note_id,'branchId',p.branch_id,'baseBranchVersion',p.base_branch_version,
        'body',p.body,'dependencies',p.dependency_snapshots,
        'createdAt',to_char(p.created_at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
        'appliedAt',CASE WHEN p.applied_at IS NULL THEN NULL ELSE
            to_char(p.applied_at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') END,
        'appliedBranchVersion',p.applied_branch_version
    ) || CASE WHEN p.parent_block IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('parentBlock',p.parent_block) END INTO result_value
 FROM public.conversation_content_proposals p
 WHERE p.id=proposal_value AND p.conversation_id=c.id AND p.note_id=c.source_id
 AND (p.turn_id=t.id OR p.operation_id IS NOT NULL OR EXISTS(SELECT 1 FROM public.conversation_turns origin_turn
  WHERE origin_turn.id=p.turn_id AND origin_turn.status='succeeded'));
 IF result_value IS NULL THEN RAISE EXCEPTION 'The proposal is unavailable' USING ERRCODE='23514'; END IF;
 RETURN result_value;
END $$;
REVOKE ALL ON FUNCTION public.languon_read_learning_content_proposal(uuid,uuid,uuid) FROM PUBLIC;
