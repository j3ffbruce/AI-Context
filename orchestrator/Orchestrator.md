# Orchestrator

Coordinates the multi-agent workflow: `User <-> Planner -> Developer <-> Reviewer [max 3x] -> Final Report`.

- **Activation Skill:** `skill-invoke-subagents` (`orchestrator/skills/skill-invoke-subagents.md`)
- **Roles (load lazily per stage — do not preload all roles):**
  - [[Planner]] (`orchestrator/roles/Planner.md`)
  - [[Developer]] (`orchestrator/roles/Developer.md`)
  - [[Reviewer]] (`orchestrator/roles/Reviewer.md`)

## Governance (NO SHORTCUTS)

- **Mandatory Full Pipeline:** NEVER skip `Setup`, `Planner`, `Developer`, or `Reviewer`, even for trivial tasks or when models were already chosen in the session.
- **Planner Approval Gate:** `Developer` MUST NOT be invoked until the user explicitly approves the SDD spec produced by `Planner` (strictly following the verbatim SDD template in `orchestrator/roles/Planner.md`).
- **Audit Requirement:** The `Final Report` MUST list the models and execution status of all 3 roles (`Planner`, `Developer`, `Reviewer`). Any report missing one of the 3 roles is invalid.

## Setup (Mandatory)

Before starting, present an informative **Markdown table** of available models segregated by **Cost** (`Low`, `Medium`, `High`), using the following columns:

| Cost | Model | Best-fit Activity / Role Description |
| :--- | :--- | :--- |
| Low / Medium / High | `<model-name>` | Description of the type of activity/role this model is best suited for (e.g., complex reasoning/planning, fast coding/execution, analytical review) |

Then, ask the user to configure the **model for each role** (`Planner`, `Developer`, `Reviewer`) based on the table.

## Flow

1. **Spec:** Load `orchestrator/roles/Planner.md` and route the request to [[Planner]] to interview the user and produce the spec strictly following the **SDD template in `Planner.md` verbatim**. Wait for explicit user approval.
2. **Execute:** Load `orchestrator/roles/Developer.md` and dispatch the approved spec to [[Developer]].
3. **Review:** Load `orchestrator/roles/Reviewer.md` and send [[Developer]]'s output and original criteria to [[Reviewer]].
4. **Fix Loop (Max 3x):** If `Reviewer` returns `REJECTED`, `Developer` fixes based on `Reviewer`'s feedback and resubmits. After 3 total attempts, stop and mark remaining items as `PENDING / UNRESOLVED`.
5. **Close:** Request the Final Report (strictly following the **verbatim template in `Reviewer.md`** and including the 3-role audit) from [[Reviewer]] and deliver it to the user.
