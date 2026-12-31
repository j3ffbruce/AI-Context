> 📂 learning / Inteligência Artificial / Tiers e Precificação de Modelos LLM

---

# 💰 Tiers e Precificação de Modelos LLM

> [!info] Resumo
> A escolha do modelo e do nível de raciocínio impacta diretamente o custo por tarefa e a latência. Nem toda operação exige modelos de fronteira.

---

## 1. Identificação de Custo por Tier (Nome do Modelo)

| Tier | Modelos / Famílias Típicas | Perfil de Uso |
| :--- | :--- | :--- |
| **Econômicos** | `Hydrogen`, `Flash`, `Flash-Lite`, `Mini`, `Nano`, `Haiku`, `Small` | Triagem, leitura de índices, tarefas repetitivas e alto volume |
| **Intermediários / Custo-benefício** | `Neon`, `Sonnet`, `Pro`, `Medium` | Codificação diária, refatorações moderadas e geração de documentação |
| **Pesados / Caros** | `Carbon`, `Opus`, `Ultra`, `Max`, `Thinking` | Arquitetura complexa, debugging profundo e raciocínio multi-etapa |

* **Arquitetura Híbrida (*Orchestrator*):** Padrão em que um modelo forte atua como planejador/orquestrador e delega execuções pontuais para um modelo leve, equilibrando qualidade e custo.

---

## 2. Impacto do Nível de Raciocínio (*Reasoning Effort*)

Modelos com raciocínio configurável geram **thinking tokens** ocultos antes da resposta final. Esses tokens são cobrados como **output** (3x a 5x mais caros que input) e aumentam a latência:

* **`Low`:** Respostas rápidas com mínimo de *thinking tokens*; ideal para tarefas diretas.
* **`Medium`:** Equilíbrio entre verificação lógica e custo.
* **`High`:** Exploração profunda de hipóteses; maior latência e consumo de output.
* **`Extra` (`Very High`):** Máximo esforço de raciocínio; reservado para problemas críticos ou bloqueios complexos.

---

## 3. Matriz Prática de Seleção

| Cenário | Tier Recomendado | Reasoning Effort |
| :--- | :--- | :--- |
| **Navegação no Vault Obsidian** (triagem de índices e notas curtas) | Econômico (`Flash` / `Hydrogen` / `Mini`) | `Low` |
| **Codificação diária com `AgentSpec.md`** (features e testes padrão) | Intermediário (`Sonnet` / `Neon` / `Pro`) | `Low` ou `Medium` |
| **Arquitetura complexa e debugging difícil** (causa raiz multi-arquivo) | Pesado (`Opus` / `Carbon` / `Thinking`) | `High` ou `Extra` |

---

## 4. Sites de Referência para Preços e Benchmarks

* **Artificial Analysis** (`artificialanalysis.ai`) — Comparação de custo por tarefa, *reasoning effort*, velocidade (tokens/s) e filtros por janela de contexto.
* **OpenRouter** (`openrouter.ai/models` e `openrouter.ai/compare`) — Comparativo lado a lado de `$/1M` tokens (`Input`, `Output`, `Cache`) e limites de contexto.
* **LLM Price Check** (`llmpricecheck.com`) — Calculadoras de custo mensal baseadas em volume de tokens.
* **AyAutomate LLM Leaderboard** (`ayautomate.com/models`) — Benchmarks de codificação e agentes filtrados por preço combinado (*blended price*) por MTok.
