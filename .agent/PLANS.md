# Execution Plan specification

An explicitly authorized feature uses the [ExecPlan template](templates/EXEC_PLAN.md).
It defines the plan's contents. Group sections to suit the work. Keep enough
current state for another agent to resume without conversation history.

Use each milestone for an independently verifiable outcome. Reference stable
acceptance IDs from `FEATURE.md` and check IDs from `EVIDENCE.md`. Record decisions
with their rationale and ADR impact when they change execution. Update progress,
next action and blockers at a milestone, material discovery, or handoff. Completed
milestones require their verification. Feature completion also requires the
independent verdict in `REVIEW.md` and the [Definition of Done](DELIVERY.md#definition-of-done).

To surface an unresolved operator action in `pnpm records:active`, add a
standalone `Outstanding operator action:` line to the active feature plan.
Include the responsible role and closure condition. Remove the line after
recording closure. Keep sensitive values out of the plan.

Use the [shared procedure](DELIVERY.md) for execution. Corrections and improvements
use their single active record throughout.
