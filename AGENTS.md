# Agent — Vault Router

## Contexts (Entry Points — Strict Isolation)

Select **strictly ONE** context below by intent. NEVER cross-read contexts:

- `code/main/Code.md` ([[Code]]) — **Code development ONLY:** engineering rules, feature setups, and coding skills (`rule-*`, `setup-*`, `skill-*`). **NEVER consult `learning/` during software/code development tasks.**
- `learning/main/Learning.md` ([[Learning]]) — **Study & knowledge base ONLY:** explicitly delegated study queries, conceptual lookups, or knowledge-base writes/updates. **NEVER consult during code development tasks.**
- `orchestrator/skills/skill-invoke-subagents.md` ([[skill-invoke-subagents]]) — Manual skill to invoke the multi-agent orchestrator (load ONLY when explicitly invoked).

## Vault Architecture & Prefix Taxonomy

```text
<context>/main/<Context>.md -> <context>/index/<Topic>.md -> <context>/data/<Note>.md
```

- **`code/` (Development Context — Active for Coding Tasks):**
  - `code/main/Code.md`: Navigation-only router mapping each `<Tech>` to its exact `code/index/<Tech>.md` path and trigger keywords.
  - `code/index/<Tech>.md`: Technology index grouped by workflow thread (e.g., `## Commit`), listing each atomic file with its exact path and activation trigger.
  - `code/data/`: Atomic notes strictly named in lowercase kebab-case (`<prefix>-<name>.md`):
    - `rule-*` (e.g., `rule-commit-message-standard.md`): Operational rules loaded via Progressive Disclosure when the active task/thread matches its trigger in `code/index/<Tech>.md`.
    - `setup-*` (e.g., `setup-<feature>.md`): Explicit feature-provisioning playbooks. **Excluded from passive searches**; open ONLY when the user explicitly asks to implement or set up that feature.
    - `skill-*` (e.g., `skill-invoke-subagents.md` or future `code/data/skill-*.md`): Reusable agent skills. **Excluded from passive searches**; load ONLY when explicitly invoked.
- **`learning/` (Knowledge Base Context — Explicit Study Read/Write ONLY):**
  - `learning/main/Learning.md`: Top-level study router mapping domains to `learning/index/<Topic>.md` (no `tags`).
  - `learning/index/`: Domain and sub-domain summary indexes with exact file paths to `learning/data/` (no `tags`).
  - `learning/data/`: Atomic Portuguese (PT-BR) study notes (optional cross-domain YAML `tags: [...]`).
  - `learning/main/Rules.md`: Consolidated write/maintenance rules for `learning/` — **excluded from read-only scans; read ONLY before write/edit/creation operations in `learning/`**.
- **`orchestrator/` (Multi-Agent Root — Excluded from Knowledge Scans):**
  - `orchestrator/skills/skill-invoke-subagents.md` ([[skill-invoke-subagents]]): Entry skill that loads `orchestrator/Orchestrator.md`.
  - `orchestrator/Orchestrator.md`: Orchestration hub & workflow specification.
  - `orchestrator/roles/`: Role definitions (`Planner.md`, `Developer.md`, `Reviewer.md`) — load each role lazily only when its pipeline stage begins.
- **`graph-viewer/`:** GitHub Pages visualization app and relationship dictionary (`graph-viewer/graph-config.json`) — excluded from agent knowledge scans.

## Agent Search Protocol (Progressive Disclosure)

Follow this strict 3-hop path to minimize context reads and avoid unnecessary file access:

1. **Strict Context Isolation:**
   - **Code Development Task:** Use ONLY `code/`. NEVER read `learning/`, `orchestrator/`, `graph-viewer/`, `setup-*`, or `skill-*` during coding tasks.
   - **Explicit Learning Query / Knowledge Write:** Use ONLY `learning/`. NEVER scan `code/`, `orchestrator/`, `graph-viewer/`, or `learning/main/Rules.md` (during read-only Q&A).
   - NEVER scan directories blindly (`ls`/`find`). Always follow explicit paths listed in `main/` and `index/`.
2. **Hop 1 — Context Router:** Read `<context>/main/<Context>.md` and select ONLY the topic/technology whose trigger keywords match the active intent.
3. **Hop 2 — Topic/Thread Index:** Read ONLY that `<context>/index/<Topic>.md` (and sub-index if nested, e.g., `learning/index/Processamento de Dados.md` → `learning/index/Spark.md`) and match the active thread or 1-line summary.
4. **Hop 3 — Targeted Read:** Open ONLY the exact `<context>/data/<File>.md` matched in the index. NEVER open sibling files in `data/` that did not match.
5. **Cross-Index `tags:` Lookup (`learning/` ONLY):** For cross-cutting study queries in `learning/` that span multiple domains, run a targeted grep strictly on the `tags:` YAML line inside `learning/data/` before opening any notes. Strictly NOT applicable to `code/`.

## Rules

### `code/` Authoring & Maintenance (Inline Rules)

- Pure read/Q&A queries follow `## Agent Search Protocol` directly.
- **Format:** Pure English Markdown only. Zero YAML frontmatter, Obsidian properties, breadcrumbs, callouts (`> [!info]`, etc.), or emojis.
- **Naming:** All files in `code/data/` MUST be lowercase kebab-case with a valid prefix (`rule-*`, `setup-*`, `skill-*`), e.g., `rule-commit-message-standard.md`. Check `code/index/<Tech>.md` first to avoid duplicates.
- **Index & Router Sync:** Keep `code/main/Code.md` navigation-only (`- [[<Tech>]] (\`code/index/<Tech>.md\`) — <triggers>`). Keep `code/index/<Tech>.md` grouped by thread (`## <Thread>` and `* [[<prefix>-<name>]] (\`code/data/<prefix>-<name>.md\`) — <trigger & summary>`). On any create, rename, or delete in `code/data/`, update `code/index/<Tech>.md`, `code/main/Code.md` (if adding/removing a `<Tech>`), and `graph-viewer/graph-config.json`.

### `learning/` Authoring & Maintenance

- Before any write, edit, creation, or refactoring operation inside `learning/`, read `learning/main/Rules.md` **only for the `learning/` context** and follow its template, frontmatter, and index/graph sync rules.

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
