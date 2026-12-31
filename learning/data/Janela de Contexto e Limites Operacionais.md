> 📂 learning / Inteligência Artificial / Janela de Contexto e Limites Operacionais

---

# 📏 Janela de Contexto e Limites Operacionais

> [!info] Resumo
> A janela de contexto define o limite máximo de tokens (input + instruções + histórico + output) que uma LLM processa simultaneamente. Operar perto do teto degrada a qualidade e aumenta custos.

---

## 1. Teto por Modelo vs. Plataforma

* **Limite do Modelo:** Capacidade nativa da arquitetura (ex.: `128K`, `200K`, `512K`, `1M`, `2M` tokens).
* **Limite Operacional da Plataforma/IDE:** IDEs e CLIs frequentemente impõem tetos menores por padrão para conter latência e custo (ex.: modo padrão vs. `Max Mode`), além de reservarem espaço fixo para *system prompts* e definições de ferramentas (*tools*).

---

## 2. Como Monitorar nos Apps de IA

### Antigravity
* **`Context Window` gauge:** Acompanhe a porcentagem usada (`% used`) e a divisão entre `Instructions and tools` (custo fixo) e `Conversation` (custo dinâmico).
* **Inspeção de *tool calls*:** Verifique o tamanho dos retornos de leitura de arquivos e comandos no trace.
* **`View Usage`:** Monitore o consumo acumulado de tokens por sessão.

### Cursor
* **Gauge na caixa de prompt:** Ao anexar arquivos com `@`, observe o indicador de preenchimento da janela.
* **Hover:** Passe o mouse sobre o indicador para ver o detalhamento de tokens.
* **Padrão vs. `Max Mode`:** O modo padrão limita o contexto; `Max Mode` libera a janela estendida do modelo com custo proporcional maior.

### Terminal / CLI
* **Estimativa rápida antes de carregar pastas (CAG):**
  ```powershell
  # PowerShell: estimativa aproximada de tokens (~4 chars/token)
  [math]::Round(((Get-ChildItem -Recurse -File | Get-Content -Raw | Measure-Object -Character).Characters) / 4)
  ```
  ```python
  # Python one-liner
  python -c "import pathlib; print(sum(len(p.read_text(errors='ignore')) for p in pathlib.Path('.').rglob('*') if p.is_file()) // 4)"
  ```
* **`/stats`:** Comando em CLIs de agente para inspecionar tokens consumidos na sessão atual.

---

## 3. O que Acontece ao Atingir 100% da Janela

1. **Auto-Compaction / Summarization:** O sistema resume o histórico antigo automaticamente, com risco de perder especificações finas, nomes de variáveis ou detalhes de código.
2. **Sliding Window (FIFO):** Os turnos mais antigos são descartados silenciosamente da memória de trabalho.
3. **Context Length Exceeded:** A sessão é bloqueada e exige limpeza ou início de uma nova conversa.

---

## 4. Patologias de Contexto Grande & Regra de Margem

* **Lost in the Middle / Context Rot:** Mesmo antes de atingir 100%, a atenção do modelo degrada para informações posicionadas no meio de contextos muito longos.
* **Context Poisoning:** Loops de erro e tentativas falhas acumulados no histórico poluem o raciocínio do modelo nos turnos seguintes.
* **Long-Context Pricing:** Muitos provedores aplicam tarifas mais altas acima de determinados patamares (ex.: acima de `200K` tokens).

> [!tip] Regra dos 50%–60%
> Mantenha o contexto base fixo (regras + arquivos de referência) limitado a **50%–60%** da janela disponível, reservando **40%–50%** para memória de trabalho dinâmica (logs, *diffs*, *tool calls* e raciocínio).

---
