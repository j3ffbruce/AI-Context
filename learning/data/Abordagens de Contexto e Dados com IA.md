> 📂 learning / Inteligência Artificial / Abordagens de Contexto e Dados com IA

---

# 🧭 Abordagens de Contexto e Dados com IA

> [!info] Visão Geral
> As 5 abordagens formam a base moderna para trabalhar com Inteligência Artificial. Enquanto **CAG**, **Agentic Search**, **RAG Vetorial** e **Text-to-SQL** resolvem como entregar suas informações para a IA na hora da pergunta, o **Fine-Tuning** ensina a IA a responder sempre num formato padrão.

---

## 📖 Glossário Rápido (Siglas e Termos)

| Termo / Sigla | Significado |
| :--- | :--- |
| **CAG** (*Context Caching*) | Cache de contexto: mantém instruções ou manuais fixos "travados" na memória da IA entre perguntas, reduzindo custo e latência. |
| **RAG** (*Retrieval-Augmented Generation*) | Geração aumentada por recuperação: busca trechos relevantes por significado em grandes bases de documentos antes de responder. |
| **Agentic Search** | Busca agêntica: o próprio agente navega pelas pastas e arquivos locais (via listagem e *grep*/palavras-chave) para ler apenas o necessário. |
| **Text-to-SQL** | Conversão de perguntas em linguagem natural para consultas SQL exatas executadas em bancos ou planilhas. |
| **Fine-Tuning** | Ajuste fino: treinamento adicional de um modelo com pares de exemplo (`entrada → saída`) para fixar um formato ou comportamento rígido. |
| **CLI** (*Command-Line Interface*) | Interface de linha de comando (terminal) usada para rodar agentes e scripts localmente. |
| **MCP** (*Model Context Protocol*) | Protocolo padrão que conecta agentes de IA a ferramentas externas (ex.: Trello, Google Drive, bancos de dados). |
| **Idempotency / Exactly-once** | Garantias de pipelines de dados para evitar duplicidade mesmo em reprocessamentos ou falhas. |

---

## 1. CAG (Context Caching / Cache de Contexto)

* **O que é:** Deixar um manual grande "travado" na memória da IA no começo da conversa para não precisar reenviar e pagar por ele a cada nova pergunta.
* **Quando usar:** Regras fixas e manuais que cabem inteiros no chat e não mudam toda hora.
* **Caso de uso ("Digamos que você precise..."):** Organizar 30 notas antigas do seu Obsidian usando o Gemini CLI ou Antigravity seguindo exatamente o padrão do seu AI Memory Bank.
* **O que eu faria na prática:**
  1. **Abro o terminal na pasta do cofre** e inicio o agente mandando o arquivo `agent.md` inteiro logo na primeira mensagem, com a ordem: *"Memorize estas regras de organização e aguarde as notas"*.
  2. **Ativo o Cache mantendo o mesmo começo:**
     * **No uso direto (CLI/Chat):** Apenas continuo enviando uma nota por mensagem na mesma sessão (`"Organize esta nota: [texto]"`). Como o texto inicial de regras não muda, a própria plataforma mantém esse bloco "congelado" em cache automaticamente.
     * **Em automações (lote de arquivos):** Uso a opção de *Context Caching* da API com tempo de validade (ex.: 1 hora) apontando para o `agent.md` e disparo as 30 notas em sequência usando esse identificador.
  3. **Recebo todas padronizadas** gastando muito menos tempo e créditos, porque a IA não precisa reler o manual 30 vezes.

---

## 2. Agentic Search (Busca Agêntica via Markdown / Grep)

* **O que é:** A própria IA navega pelas suas pastas e abre apenas os arquivos exatos que precisa ler para responder.
* **Quando usar:** Cofre Obsidian e pastas com arquivos de texto organizados por tags, links e nomes claros.
* **Caso de uso ("Digamos que você precise..."):** Preparar uma reunião rápida sobre um problema em produção e puxar tudo o que você já anotou no Obsidian sobre memória de executors no Spark.
* **O que eu faria na prática:**
  1. **Abro o terminal dentro da pasta raiz do meu Obsidian** e digito `gemini` (ou abro a pasta direto no Antigravity) para dar permissão de leitura local ao agente.
  2. **Peço em português normal:** *"Procure nas minhas notas tudo o que anotei sobre tuning e memória de executors no Spark. Use a pasta `index/` e a tag `#spark` para achar os arquivos."*
  3. **Deixo o agente trabalhar sozinho:** Ele lista os arquivos da pasta `index/`, faz uma busca rápida por palavras-chave (`#spark` e `executor`), descobre quais são os 3 arquivos certos dentro de `main/` e abre apenas eles.
  4. **Recebo o resumo pronto** com base nas minhas anotações, sem precisar ficar abrindo nota por nota e colando texto no chat.

---

## 3. RAG Vetorial Clássico (Busca por Significado)

* **O que é:** Transformar centenas de documentos grandes em um índice inteligente que busca trechos pelo **assunto/significado**, mesmo que você use palavras diferentes das que estão no texto.
* **Quando usar:** Centenas de PDFs, livros e apostilas pesadas onde abrir tudo no chat é impossível.
* **Caso de uso ("Digamos que você precise..."):** Estudar para a certificação AWS Certified Data Engineer consultando 400 PDFs de manuais jogados na sua pasta `data/`.
* **O que eu faria na prática:**
  1. **Preparo a base uma única vez:** Rodo um script pronto de indexação apontando para a pasta `data/`. Ele lê os 400 PDFs, fatia o texto em parágrafos menores e salva num banco de busca local (como o ChromaDB) no meu computador.
  2. **Conecto o chat a essa pasta indexada** e faço a pergunta normal: *"Como garanto entrega única em pipelines de streaming?"*.
  3. **O buscador acha pelo contexto:** Mesmo que os PDFs da AWS usem termos em inglês como *"idempotency"* ou *"exactly-once"*, o sistema encontra os 5 parágrafos mais parecidos e entrega para a IA formular a resposta.
  4. **Leio a explicação pronta** já com o nome do PDF e o número da página de onde a informação foi tirada.

---

## 4. Text-to-SQL / APIs (Contas Exatas e Dados ao Vivo)

* **O que é:** Fazer a IA escrever uma consulta de banco de dados ou acessar uma ferramenta externa para pegar números exatos, em vez de pedir para ela fazer conta de cabeça.
* **Quando usar:** Planilhas financeiras, controle de gastos e aplicativos atualizados em tempo real (Trello, agenda).
* **Caso de uso ("Digamos que você precise..."):** Fechar seu balanço mensal na planilha `Transactions` ou listar os cards concluídos na semana no board `Work` do Trello.
* **O que eu faria na prática:**
  1. **Para a planilha `Transactions`:**
     * Abro o Gemini CLI na pasta da planilha e digo: *"Olhe apenas os nomes das colunas da planilha `Transactions` e calcule quanto gastei no cartão parcelado na conta corrente e quanto rendeu nas contas INVEST este mês."*
     * A IA cria e roda um comando de consulta local (via DuckDB/Python) direto no arquivo do seu computador e te devolve a soma exata.
  2. **Para o board `Work` no Trello:**
     * Deixo a chave de acesso do Trello salva nas configurações do agente (via integração MCP ou arquivo `.env` local).
     * Peço: *"Liste os cards movidos para 'Concluído' no board Work de segunda até hoje."*
     * O agente consulta o Trello ao vivo e monta a lista pronta para o seu relatório semanal.
  3. **Garantia de precisão:** Zero chance de a IA errar soma ou inventar valores, porque quem faz a conta é o motor de dados, não o texto.

---

## 5. Fine-Tuning (Ajuste Fino)

* **O que é:** Treinar uma cópia personalizada da IA usando dezenas ou centenas de exemplos prontos (`entrada -> saída ideal`) para ela aprender um padrão rígido de resposta.
* **Quando usar:** Tarefas muito repetitivas em que a IA precisa entregar um arquivo ou código sempre na mesma estrutura, sem "conversar" nem fugir do modelo.
* **Caso de uso ("Digamos que você precise..."):** Gerar automaticamente regras de Data Quality para dezenas de tabelas novas toda semana no padrão exato da sua empresa.
* **O que eu faria na prática:**
  1. **Separo exemplos reais já prontos:** Junto uns 300 pares de arquivos que já fiz no passado: de um lado a estrutura bruta da tabela, do outro o arquivo de regras pronto e validado.
  2. **Rodo o treinamento:** Subo esse arquivo de exemplos na plataforma do modelo (ex.: Google AI Studio) escolhendo uma versão rápida e barata (como Gemini Flash-Lite) e inicio o ajuste fino.
  3. **Uso a IA treinada no dia a dia:** Passo a chamar esse novo modelo personalizado passando **apenas** a estrutura da tabela nova, sem precisar escrever instruções gigantes explicando o formato.
  4. **Recebo o arquivo limpo** exatamente no molde da empresa, pronto para uso imediato.

---

## 🎯 Resumo Decisório

* Regra fixa carregada no início da sessão? → **CAG**
* Agente vasculhando suas pastas e notas `.md`? → **Agentic Search**
* Busca por significado em centenas de PDFs? → **RAG Vetorial**
* Contas exatas em planilhas ou dados vivos de API? → **Text-to-SQL / APIs**
* Modelo treinado para cuspir um formato rígido? → **Fine-Tuning**
