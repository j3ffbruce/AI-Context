> 📂 learning / Inteligência Artificial / IA e Agentes no Desenvolvimento

---

# 🧠 IA e Agentes no Desenvolvimento

> [!info] Resumo
> Boas práticas de uso de Inteligência Artificial no fluxo de desenvolvimento, diferença entre LLMs e Agentes e gestão da janela de contexto.

## ⌨️ Comandos e Atalhos de IDE com IA

| Recurso | Comando / Atalho | Descrição |
| :--- | :--- | :--- |
| **Limpar Chat** | Clear | Limpa o histórico atual da conversa. |
| **Compactar Contexto** | Compact | Comprime e resume o histórico para economizar janela de contexto. |
| **Chat Inline** | Ctrl + K *(Win/Linux)* · Cmd + K *(macOS)* | Abre o chat de IA diretamente no editor de código. |

---

## 🤖 Agentes vs. LLMs

| Característica | LLM Tradicional | Agente de IA |
| :--- | :--- | :--- |
| **Modo de operação** | Reativo (input → output) | Autônomo (ciclo contínuo) |
| **Execução** | Gera texto baseado em probabilidade | Percebe, raciocina e executa ações |

### 🔄 Ciclo de Funcionamento de um Agente
1. **👁️ Percepção:** Coleta informações do ambiente (mensagens de erro, documentações, código-fonte) e filtra o que é relevante para o objetivo.
2. **🧠 Raciocínio:** Analisa o contexto coletado e planeja os próximos passos.
3. **⚡ Ação:** Executa alterações, comandos ou chamadas de ferramentas.

---

## 📏 Boas Práticas de Contexto

> [!tip] Regras de Ouro para Economia de Contexto
> - **Documentos de contexto:** Mantenha enxutos (entre **150 e 200 linhas**) para maximizar o sinal e minimizar o ruído enviado à IA.
> - **Contexto ativo (ctiveContext.md):** Deve ser ainda menor, entre **30 e 60 linhas**.
