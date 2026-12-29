# AI Context — Knowledge Vault & Interactive Graph Viewer

Casca estrutural do cofre **AI Context** otimizada para **Agent Progressive Disclosure** (busca em 3 saltos por índice sem leituras desnecessárias), em **árvore unidirecional pura** com pastas 100% em *lowercase* e visualização do **GitHub Pages** centralizada em `graph-viewer/`.

**Interface ao vivo (GitHub Pages):** https://j3ffbruce.github.io/AI-Context/

---

## Estrutura do Repositório

```text
AI-Context/
├── AGENTS.md                           # Vault Router, protocolo de 3 saltos e sync global de skills
├── orchestrator/                       # Orquestração multiagente (Skill -> Orchestrator -> Personas)
│   ├── skills/
│   │   └── skill-invoke-subagents.md   # Invocação manual do Orchestrator
│   ├── Orchestrator.md
│   └── roles/                          # Planner (SDD), Developer e Reviewer (carregamento sob demanda)
├── code/                               # Roteador por tecnologia para busca progressiva do agente
│   ├── main/Code.md                    # Hop 1: seleção de tecnologia por gatilhos
│   ├── index/Git.md                    # Hop 2: índice por thread (ex.: ## Commit) com caminhos exatos
│   └── data/
│       └── rule-commit-message-standard.md  # Hop 3: nota atômica em lowercase kebab-case
└── graph-viewer/                       # Tudo do GitHub Pages em uma única pasta
    ├── graph-config.json               # Dicionário declarativo de notas, grupos, vínculos e física
    ├── index.html                      # Interface interativa responsiva (Desktop + Mobile)
    ├── assets/                         # Favicon e evidências visuais
    ├── css/                            # tokens.css, layout.css, components.css
    ├── js/                             # main.js, graph-engine.js, local-graph.js, markdown.js, ui-panels.js
    ├── data/vault.json                 # Bundle gerado automaticamente a partir do graph-config.json
    └── scripts/build_vault_data.py     # Indexador & validador de árvore e prefixos (--check)
```

---

## Taxonomia de Prefixos & Progressive Disclosure

O agente navega em no máximo **3 saltos** (`AGENTS.md` → `code/main/Code.md` → `code/index/<Tech>.md` → `code/data/<prefix>-<name>.md`), evitando listagens ou leituras desnecessárias:

- **`rule-*`** (ex.: `rule-commit-message-standard.md`): Regras operacionais acionadas contextualmente quando a thread/intenção corresponde ao resumo em `code/index/<Tech>.md`.
- **`setup-*`** (ex.: `setup-<feature>.md`): Playbooks explícitos para implantar features pré-definidas — excluídos de buscas passivas e abertos apenas sob pedido explícito.
- **`skill-*`** (ex.: `skill-invoke-subagents.md` ou futuras `code/data/skill-*.md`): Skills executáveis — excluídas de buscas passivas e **registradas automaticamente como ponteiros globais** na IDE ativa (**Antigravity**, **Cursor**, **Claude** e **Grok Builder**) durante o carregamento de contexto.

---

## Dicionário de Relacionamentos (`graph-viewer/graph-config.json`)

Todos os vínculos do GitHub Pages são controlados em [`graph-viewer/graph-config.json`](graph-viewer/graph-config.json). Para regenerar `graph-viewer/data/vault.json` e validar a árvore e a convenção de prefixos:

```bash
python3 graph-viewer/scripts/build_vault_data.py --check
```

Para testar a interface localmente:

```bash
python3 -m http.server 8080 --directory graph-viewer
```
