CREATE TABLE "conversation_proposal_copy_receipts" (
	"proposal_id" uuid NOT NULL,
	"request_id" uuid NOT NULL,
	"insertion_position" integer,
	CONSTRAINT "conversation_proposal_copy_receipts_proposal_id_request_id_pk" PRIMARY KEY("proposal_id","request_id")
);
--> statement-breakpoint
ALTER TABLE "conversation_proposal_copy_receipts" ADD CONSTRAINT "conversation_proposal_copy_receipts_proposal_id_conversation_content_proposals_id_fk" FOREIGN KEY ("proposal_id") REFERENCES "public"."conversation_content_proposals"("id") ON DELETE cascade ON UPDATE no action;