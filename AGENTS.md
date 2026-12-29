# Agent — Vault Router

## Entry Points

- `code/main/Code.md` ([[Code]]) — Technology index router for engineering rules, setups, and skills
- `orchestrator/skills/skill-invoke-subagents.md` ([[skill-invoke-subagents]]) — Manual skill to invoke the multi-agent orchestrator (load ONLY when explicitly invoked)

## Vault Architecture & Prefix Taxonomy

```text
code/main/Code.md -> code/index/<Tech>.md -> code/data/<prefix>-<kebab-case>.md
```

- `code/main/Code.md`: Navigation-only router mapping each `<Tech>` to its exact `code/index/<Tech>.md` path and trigger keywords.
- `code/index/<Tech>.md`: Technology index grouped by workflow thread (e.g., `## Commit`), listing each atomic file with its exact path and activation trigger.
- `code/data/`: Atomic notes strictly named in lowercase kebab-case (`<prefix>-<name>.md`):
  - `rule-*` (e.g., `rule-commit-message-standard.md`): Operational rules loaded via Progressive Disclosure when the active task/thread matches its trigger in `code/index/<Tech>.md`.
  - `setup-*` (e.g., `setup-<feature>.md`): Explicit feature-provisioning playbooks. **Excluded from passive searches**; open ONLY when the user explicitly asks to implement or set up that feature.
  - `skill-*` (e.g., `skill-invoke-subagents.md` or future `code/data/skill-*.md`): Reusable agent skills. **Excluded from passive searches**; load ONLY when explicitly invoked.
- `orchestrator/`: Multi-agent workflow root (excluded from knowledge scans).
  - `orchestrator/skills/skill-invoke-subagents.md` ([[skill-invoke-subagents]]): Entry skill that loads `orchestrator/Orchestrator.md`.
  - `orchestrator/Orchestrator.md`: Orchestration hub & workflow specification.
  - `orchestrator/roles/`: Role definitions (`Planner.md`, `Developer.md`, `Reviewer.md`) — load each role lazily only when its pipeline stage begins.
- `graph-viewer/`: GitHub Pages visualization app and relationship dictionary (`graph-viewer/graph-config.json`) — excluded from agent knowledge scans.

## Agent Search Protocol (Progressive Disclosure)

Follow this strict 3-hop path to minimize context reads and avoid unnecessary file access:

1. **Scope & Exclusions:** NEVER scan directories blindly (`ls`/`find`) or read `orchestrator/`, `graph-viewer/`, `setup-*`, or `skill-*` files during passive knowledge/coding tasks.
2. **Hop 1 — Tech Router:** Read `code/main/Code.md` and select ONLY the `<Tech>` whose trigger keywords match the active intent.
3. **Hop 2 — Thread Index:** Read ONLY that `code/index/<Tech>.md` and match the active thread (e.g., generating a commit → `## Commit`).
4. **Hop 3 — Targeted Read:** Open ONLY the exact `code/data/<prefix>-<name>.md` file whose trigger matches. NEVER open sibling files in `code/data/` that were not matched in the index.

## Rules

### `code/` Authoring & Maintenance

- Pure read/Q&A queries follow `## Agent Search Protocol` directly.
- **Format:** Pure English Markdown only. Zero YAML frontmatter, Obsidian properties, breadcrumbs, callouts (`> [!info]`, etc.), or emojis.
- **Naming:** All files in `code/data/` MUST be lowercase kebab-case with a valid prefix (`rule-*`, `setup-*`, `skill-*`), e.g., `rule-commit-message-standard.md`. Check `code/index/<Tech>.md` first to avoid duplicates.
- **Index & Router Sync:** Keep `code/main/Code.md` navigation-only (`- [[<Tech>]] (\`code/index/<Tech>.md\`) — <triggers>`). Keep `code/index/<Tech>.md` grouped by thread (`## <Thread>` and `* [[<prefix>-<name>]] (\`code/data/<prefix>-<name>.md\`) — <trigger & summary>`). On any create, rename, or delete in `code/data/`, update `code/index/<Tech>.md`, `code/main/Code.md` (if adding/removing a `<Tech>`), and `graph-viewer/graph-config.json`.

### Graph Mapping & Directionality

- Graph relationships for GitHub Pages are declared centrally in `graph-viewer/graph-config.json` as a **strict unidirectional tree** (no bidirectional `A <-> B` pairs and no cross-branch links).

### Global Skill Sync (On Context Load)

- Discover **every file prefixed with `skill-`** (`skill-*.md`) across the vault (e.g., `orchestrator/skills/skill-*.md` and any future `code/data/skill-*.md`).
- During context load, register or update each `skill-*` globally in the active IDE using its exact filename stem as the skill name, as a **pointer only** to the canonical `.md` file in the vault (never duplicate skill content, so vault updates require zero manual sync):
  - **Antigravity:** `~/.gemini/antigravity/skills/<skill-name>/SKILL.md`
  - **Cursor:** `~/.cursor/skills/<skill-name>/SKILL.md`
  - **Claude:** `~/.claude/skills/<skill-name>/SKILL.md`
  - **Grok Builder:** active Grok Builder skills directory (`<skills-dir>/<skill-name>/SKILL.md`)

## Multi-Agent Orchestration

- **Entry Skill:** [[skill-invoke-subagents]] (`orchestrator/skills/skill-invoke-subagents.md`) — manually invokes `orchestrator/Orchestrator.md`, which coordinates `Planner`, `Developer`, and `Reviewer`.
- **Restriction:** NEVER summon or run `orchestrator/` roles directly. Multi-agent workflows MUST ONLY be activated via `skill-invoke-subagents`.

## Output Rules

- Start immediately with the answer. Omit greetings, intros, and closing questions.
- Use concise, telegraphic bullet points directly from retrieved notes.
- Cite the source note (`[[Note Name]]`).
- If not found in the vault, output strictly: Information Not Found
- Data output language: pt-br
