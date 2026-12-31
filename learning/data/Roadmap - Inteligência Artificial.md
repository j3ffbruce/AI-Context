---
tags: [inteligencia-artificial, context-engineering, agents, rag]
---

> 📂 learning / Trilhas e Brainstorms / Roadmap - Inteligência Artificial

---

# 🧠 Roadmap — Inteligência Artificial (Engenharia de Contexto e Agentes)

> [!info] Visão Geral
> Trilha prática de 6 módulos sobre **Mecânica de LLMs**, **Context Engineering**, **Taxonomia**, **RAG → GraphRAG → Agentic**, **Agentes e Memory Bank** e **Evals & Governança**.

---

## Módulo 1: Mecânica de LLMs

**Nível:** Básico — Entender como o modelo lê texto, custos de tokens e por que a arquitetura precisa ser enxuta.

### 1.1 Teoria
- **Tokenização:** ~1,3 a 1,5 tokens/palavra (PT)
- **Economia:** Input vs. Output + efeito multiplicador em loops
- **Context Caching:** Reuso de prefixos estáticos (`AGENTS.md`)
- **Patologias:** *Lost in the Middle* e *Context Rot*

### 1.2 Prática & 1.3 Entregável
- **Lab 1:** Medir peso em tokens (`tiktoken`): 10 notas de `learning/data/` vs. `learning/main/` + `Spark.md`
- **Entregável:** `learning/data/Economia de Tokens.md` e `learning/data/Janela de Contexto e Limites Operacionais.md`

---

## Módulo 2: Prompt vs. Contexto

**Nível:** Básico → Intermediário — Transição de prompts pontuais para sistemas de arquivos determinísticos.

### 2.1 Teoria
- **Prompt Engineering:** System Prompt, Few-Shot, CoT
- **Context Engineering:** Instruções, Conhecimento, Memória, Ferramentas
- **Progressive Disclosure:** YAML + `index/` primeiro, `data/` sob demanda
- **Padrões:** `AGENTS.md` + adaptadores (`GEMINI.md`, `CLAUDE.md`)

### 2.2 Prática & 2.3 Entregável
- **Lab 2:** Criar `AGENTS.md` e adaptador (`GEMINI.md` com `@AGENTS.md`) e testar no Gemini CLI
- **Entregável:** `AGENTS.md` funcional na raiz

---

## Módulo 3: Metadados e Taxonomia

**Nível:** Intermediário — YAML Frontmatter, domínios e tags como contratos de dados.

### 3.1 Teoria
- **Taxonomia vs. Folksonomia:** Árvore rígida (`main` → `index` → `data`) + `tags` transversais
- **Contrato de Máquina:** Ler 8 linhas de YAML economiza até 90% de tokens
- **Vocabulário Controlado:** Usar apenas domínios controlados como `tags`

### 3.2 Prática & 3.3 Entregável
- **Lab 3:** Padronizar YAML em `index/` (sem tags) e `data/` (`tags` transversais)
- **Entregável:** Cofre validado e Graph View conectando domínios

---

## Módulo 4: RAG → GraphRAG → Agentic

**Nível:** Intermediário → Avançado — Por que Markdown + Wikilinks supera bancos vetoriais em bases estruturadas.

### 4.1 Teoria
- **Naive RAG:** Chunking, Embeddings, Vector DBs e falhas de hierarquia
- **Hybrid Search:** Vetorial + léxica (`grep`/BM25) + metadados
- **GraphRAG & PKM:** Notas atômicas + MOCs + Wikilinks
- **Agentic RAG:** Navegação autônoma (*Multi-hop Reasoning*)

### 4.2 Prática & 4.3 Entregável
- **Lab 4:** Consulta transversal no Gemini CLI e auditoria de *tool calls*
- **Entregável:** `learning/data/Abordagens de Contexto e Dados com IA.md`

---

## Módulo 5: Agentes e Memory Bank

**Nível:** Avançado — Ciclo interno de execução e memória persistente (`AI Memory Bank`).

### 5.1 Teoria
- **Loop ReAct:** *Reason → Act → Observe*
- **Function Calling & MCP:** Arquivos locais, terminal e ferramentas
- **Memória:** *Working*, *Procedural* (`AGENTS.md`), *Semântica* (`learning/`), *Episódica* (`AI Memory Bank/`)

### 5.2 Prática & 5.3 Entregável
- **Lab 5:** Fluxo de encerramento no `AGENTS.md` salvando decisões em `AI Memory Bank/Data/`
- **Entregável:** Fluxo operacional do `AI Memory Bank` automatizado

---

## Módulo 6: Evals e Governança

**Nível:** Avançado — Medir eficiência de contexto e proteger o ambiente operacional.

### 6.1 Teoria
- **Métricas:** *Precision@K*, *Faithfulness*, *Token Efficiency*
- **Governança:** *Human-in-the-Loop* (HITL), proteção contra *Prompt Injection Indireto* e *Menor Privilégio*

### 6.2 Prática & 6.3 Entregável
- **Lab 6:** *Benchmark Suite* (5 perguntas) no Gemini CLI com `/stats` para refinar resumos
- **Entregável:** Checklist de auditoria e tabela de benchmark

---

## Extra Curricular (Glossário de Conceitos)

- **Spec-Driven Development (SDD):** Metodologia de desenvolvimento guiado por especificação. Antes de o agente escrever código, cria-se um arquivo de especificação técnica (`AgentSpec` / `AGENTS.md`) com regras, contratos e critérios de aceite.
- **AgentSpec:** Arquivo estruturado que define o contrato de comportamento, ferramentas permitidas, restrições e fluxo de execução de um agente específico.
- **Agentic Workflows:** Fluxos de trabalho onde o LLM deixa de responder em um único tiro (*zero-shot*) e passa a operar em ciclos iterativos de planejamento, execução, verificação e autocorreção.
- **Multi-Agent Systems (MAS):** Arquitetura em que vários agentes especialistas colaboram em vez de um único agente tentar fazer tudo (ex.: `Planner`, `Developer`, `Reviewer`).
- **Multi-Retriever & Agentic RAG:** Evolução do RAG tradicional onde o agente decide dinamicamente entre múltiplas fontes (SQL, busca semântica, documentos estruturados) para montar o contexto.
- **Desenvolvimento Agêntico (*Agentic TDD*):** Entrega de uma especificação clara para um agente conectado ao ambiente ler o repositório, planejar, editar arquivos, rodar testes no terminal, ler logs de erro e corrigir até passar nos critérios de aceite.
