# Rules — Operational Index & Guidelines

Consulte esta tabela e as diretrizes antes de qualquer operação de escrita/manutenção em `learning/`. **Excluído de buscas somente leitura.**

| **Regra** | **Intenção / Gatilho** | **Escopo / Impacto** | **Natureza** |
| :--- | :--- | :--- | :--- |
| Create-Note | Criação, edição ou refatoração de notas atômicas em `learning/data/` | Escrita em `learning/data/` + sincronização obrigatória de `learning/index/`, `learning/main/` e `graph-viewer/graph-config.json` | Padrão estrutural, template visual, frontmatter e anti-duplicação |

---

## 🛠️ Create-Note — Vault Note Rule

Follow these rules strictly when creating, editing, or refactoring atomic notes in `learning/data/` and syncing `learning/index/` and `learning/main/` indices.

### 1. Anti-Duplication Check

1. Open the target `learning/index/<Index Name>.md` index first.
2. Verify whether a note on the same topic already exists.
3. If it exists, **update** the existing `learning/data/<Note Title>.md` file instead of creating a duplicate.

### 2. Minimalist YAML Frontmatter

- Add `---` YAML frontmatter **ONLY** if the note requires cross-domain `tags: [...]` (lowercase, bracketed list, e.g. `tags: [spark, python]`).
- **NEVER** include `type`, `domain`, or `ia_context`.
- If no tags apply, start the file directly with the breadcrumb line.

### 3. Exact Note Template (`learning/data/<Note Title>.md`)

Write all note content in **Portuguese (PT-BR)**, keeping notes lean (ideally 150–200 lines max). Use plain-text breadcrumbs (never upward `[[wikilinks]]` back to parent indexes) to preserve the unidirectional tree:

```markdown
> 📂 learning / <Index Name> / Note Title

---

# <Emoji> Note Title

> [!info] Visão Geral
> - Concise, high-signal bullet points (or use `> [!info] Resumo`).

---

## <Emoji> Section Title
- Use Markdown tables, `> [!tip]` / `> [!warning]` callouts, and **bold** key terms.
```

### 4. Mandatory Index & Graph Synchronization

Every time a note is created, renamed, or deleted in `learning/data/`:

1. Open `learning/index/<Index Name>.md` (if the index does not exist yet, create `learning/index/<Index Name>.md` with `# 📂 <Index Name>` and `> [!info] Escopo`, and link it in `learning/main/Learning.md`).
2. Append the entry with its exact path and 1-line summary: `* [[Note Title]] (\`learning/data/<Note Title>.md\`) — Resumo conciso em 1 linha.`
3. Register or update the node in `graph-viewer/graph-config.json` under its single parent and run `python3 graph-viewer/scripts/build_vault_data.py --check`.
