> 📂 learning / Inteligência Artificial / Otimização de Contexto

---

# 🧠 Otimização de Contexto

> [!info] Resumo
> Agentes de IA são *stateless* (sem estado): a cada turno, todo o histórico acumulado e as regras do sistema são reenviados para a API. Otimizar o contexto significa **manter apenas o sinal necessário na memória de trabalho**, evitando custos ocultos e degradação de atenção.

---

## ⚡ 1. Posicionamento de Cache (*Prompt Caching*)

Provedores de LLM reutilizam automaticamente o prefixo idêntico entre chamadas, aplicando descontos de **75% a 90%** e reduzindo a latência.

* **O que fazer:**
  * Manter instruções fixas (`AGENT.md`, regras do projeto) no **topo** do prompt.
  * Colocar dados variáveis (data, hora, IDs, logs, código-fonte) sempre no **final**.
  * Usar quebras de linha simples (`\n`).
* **O que não fazer:**
  * Inserir timestamps, UUIDs ou variáveis dinâmicas na primeira linha do prompt — uma única mudança no topo invalida o cache de todo o texto subsequente.
  * Usar separadores decorativos longos (`====================`).

---

## 📖 2. *Progressive Disclosure* (Carregamento Sob Demanda)

Em vez de carregar toda a documentação ou base de conhecimento no início da sessão, o agente deve navegar em camadas:

1. **Roteador Raiz (`AGENT.md`):** Apenas contrato mínimo e ponto de entrada.
2. **Índices (`Main/` → `Domain/`):** Listas puras com links e descrições curtas (`ia_context`).
3. **Notas (`Data/`):** Abertas **somente** quando o filtro semântico do índice confirmar relevância.

---

## 🛠️ 3. Como Montar o `AGENT.md` (Guia Prático)

O `AGENT.md` (ou `.cursorrules`) funciona como a **constituição permanente da sessão**. Tudo o que está nele é pago desde o Turno 1.

### ✅ Exemplo de `AGENT.md` Bem Estruturado (50–150 tokens)

```markdown
# Agent — Vault Router

## Contexts
- `Learning/`: Tech & scientific studies. Entry: `Learning/Main/Learning.md`
- `Engineering/`: Coding standards & workflows. Entry: `Engineering/Main/Engineering.md`

## Hierarchy
`Main/ → Domain/ → Data/` (Indexes are pure routers; no `tags`).

## Rules
1. **Route First:** Pick `Learning/` or `Engineering/` by intent. Never scan the full vault.
2. **Read:** Traverse `Main → Domain`. Check YAML (`domain`, `ia_context`) before opening `Data/`. Follow `tags` only for cross-links.
3. **Add/Update:** Read **only** index files (`Main/` & `Domain/`) to locate or create the target path. Do not read `Data/` notes.
4. **Restructure:** Full `Data/` scan is allowed **only** on explicit global refactor requests.
```

### ❌ O que NÃO Fazer no `AGENT.md`

* **Não incluir tutoriais ou exemplos longos:** Notas didáticas e explicações teóricas devem ficar em arquivos separados da base de conhecimento, abertos apenas sob demanda.
* **Não listar todos os domínios ou arquivos dentro do `AGENT.md`:** O agente deve descobrir os domínios lendo o índice de entrada (`Learning.md`).
* **Não criar gatilhos de releitura recorrente (*Tool Call Loops*):**
  * *Exemplo ruim:* `"Antes de responder qualquer tarefa, leia o arquivo boas_praticas.md"`.
  * *Por quê:* Força o agente a gastar tokens invocando ferramentas de leitura repetidamente a cada turno.
* **Não misturar idiomas nas diretrizes:** Escreva as regras do `AGENT.md` em inglês imperativo para reduzir tokens e aumentar a obediência.

---

## 🔄 4. Compressão de Estado entre Ciclos (*State Compression*)

* Ao concluir uma tarefa complexa (ex.: refatorar múltiplos arquivos), instrua o agente a registrar apenas o **resumo final** em um arquivo de índice e encerrar o ciclo.
* Iniciar uma **nova sessão limpa** evita carregar dezenas de turnos de tentativas e erros anteriores no histórico.
