# AI Context — Knowledge Vault & Interactive Graph Viewer

Cofre **AI Context** otimizado para **Agent Progressive Disclosure** (busca em 3 saltos por índice sem leituras desnecessárias), em **árvore unidirecional pura** com pastas 100% em *lowercase*, isolamento rígido entre os contextos **`code/`** (desenvolvimento) e **`learning/`** (estudo/base de conhecimento), e visualização do **GitHub Pages** centralizada em `graph-viewer/`.

**Interface ao vivo (GitHub Pages):** https://j3ffbruce.github.io/AI-Context/

---

## Estrutura do Repositório

```text
AI-Context/
├── AGENTS.md                                 # Vault Router, isolamento estrito (code vs learning) e sync de skills
├── orchestrator/                             # Orquestração multiagente (Skill -> Orchestrator -> Personas)
│   ├── skills/
│   │   └── skill-invoke-subagents.md         # Invocação manual do Orchestrator
│   ├── Orchestrator.md
│   └── roles/                                # Planner (SDD), Developer e Reviewer (carregamento sob demanda)
├── code/                                     # Exclusivo para tarefas de desenvolvimento de código
│   ├── main/Code.md                          # Hop 1: tecnologia + caminho exato + gatilhos
│   ├── index/Git.md                          # Hop 2: índice por thread (## Commit) + gatilho
│   └── data/
│       └── rule-commit-message-standard.md   # Hop 3: regra atômica em lowercase kebab-case
├── learning/                                 # Exclusivo para estudos e base de conhecimento (isolado do code/)
│   ├── main/
│   │   ├── Learning.md                       # Hop 1: roteador de domínios de estudo
│   │   └── Rules.md                          # Regras de escrita/manutenção (excluído de buscas de leitura)
│   ├── index/                                # Hop 2: Infraestrutura, IA, Linguagens, Processamento, Spark, Data Quality, Trilhas
│   └── data/                                 # Hop 3: notas atômicas de estudo + assets/mecanica-llm-fluxo.webp
└── graph-viewer/                             # Tudo do GitHub Pages em uma única pasta
    ├── graph-config.json                     # Dicionário declarativo de notas, grupos, vínculos e física
    ├── index.html                            # Interface interativa responsiva (Desktop + Mobile)
    ├── assets/                               # Favicon, mídia sincronizada do cofre e evidências visuais
    ├── css/                                  # tokens.css, layout.css, components.css
    ├── js/                                   # main.js, graph-engine.js, local-graph.js, markdown.js, ui-panels.js
    ├── data/vault.json                       # Bundle gerado automaticamente a partir do graph-config.json
    └── scripts/build_vault_data.py           # Indexador & validador de árvore e prefixos (--check)
```

---

## Isolamento de Contextos & Progressive Disclosure

- **`code/` (Desenvolvimento):** consultado exclusivamente em tarefas de desenvolvimento de código (`rule-*`, `setup-*`, `skill-*`). **Nunca consulta `learning/`.**
- **`learning/` (Base de Conhecimento):** consultado e atualizado exclusivamente em tarefas de estudo ou consultas/escritas explicitamente delegadas. **Nunca consultado em fluxos de desenvolvimento.**
- **Sync Global de Skills (`skill-*`):** todo arquivo com prefixo `skill-` é registrado/atualizado como ponteiro global na IDE ativa (**Antigravity**, **Cursor**, **Claude** e **Grok Builder**) durante o carregamento do contexto.

---

## Validação & Teste Local

```bash
python3 graph-viewer/scripts/build_vault_data.py --check
python3 -m http.server 8080 --directory graph-viewer
```
