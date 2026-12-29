# skill-invoke-subagents

Manual entry-point skill that summons the [[Orchestrator]] to coordinate the multi-agent team (`Planner`, `Developer`, `Reviewer`).

## Execution (NO SHORTCUTS)

1. Load [[Orchestrator]] (`orchestrator/Orchestrator.md`) and follow its **Setup (Mandatory)** step (ask the user for model selection per role: `Planner`, `Developer`, `Reviewer`, suggesting options) — NEVER skip this step, even if models were chosen earlier in the session.
2. Run the full workflow without shortcuts: `User <-> Planner -> Developer <-> Reviewer [max 3x] -> Final Report` (including explicit user approval of `Planner`'s spec before `Developer` starts, and the 3-role audit in the `Final Report`).
