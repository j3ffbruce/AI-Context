> 📂 learning / Inteligência Artificial / Mecânica de LLMs

---

# ⚙️ Fluxo Completo de Funcionamento de uma LLM (Ponta a Ponta)

> **Exemplo prático:** `"Qual a capital do Brasil?"` → `"Brasília."`

---

## Visão Geral do Pipeline

Uma LLM não lê letras nem compreende palavras como humanos. Todo o processamento ocorre convertendo texto em números, aplicando transformações matemáticas para capturar contexto e calculando probabilidades para gerar uma palavra por vez:

`Input` → `1. Tokenização` → `2. Embedding` → `3. Pesos e Atenção` → `4. Predição` → `5. Reentrada (Loop)` → `Output Final`

![[mecanica-llm-fluxo.png]]

---

## 0. Pré-requisito: O Vocabulário e os Pesos (Fase de Treinamento)

Antes mesmo de receber qualquer pergunta do usuário, o modelo passa pela fase de **treinamento**, onde duas estruturas fundamentais são construídas e **congeladas**:

* **Vocabulário Fixo (Dicionário do Tokenizador):**
  * Criado antes da rede neural ser treinada (ex: via algoritmo **BPE — Byte Pair Encoding**).
  * O algoritmo varre bilhões de textos, começa com caracteres individuais e vai fundindo os pares mais frequentes até atingir um limite fixo (ex: **100.000** ou **128.000** tokens).
  * Cada token recebe um **ID inteiro permanente** por ordem de frequência. Esse ID nunca muda.
* **Matriz de Embeddings e Pesos da Rede Neural:**
  * São tabelas gigantes de números decimais ajustadas durante o treino para capturar significados e regras gramaticais/lógicas.
  * Durante o uso real (inferência), esses valores ficam **congelados** — o modelo apenas os consulta e multiplica.

---

## 1. Tokenização (Texto Bruto → IDs Numéricos)

É a porta de entrada. O tokenizador fatia o texto do usuário em unidades menores (**tokens**: palavras inteiras, subpalavras, pontuações ou bytes) e consulta o **Vocabulário Fixo** para substituir cada pedaço pelo seu identificador numérico.

* **Entrada:** `"Qual a capital do Brasil?"`
* **Segmentação:** `["Qual", " a", " capital", " do", " Brasil", "?"]`
* **Mapeamento para IDs:** `[4120, 264, 5912, 650, 9830, 30]`
* **Impacto do Idioma:**
  * Palavras muito comuns no treino ganham 1 token inteiro.
  * Idiomas como o português (com acentos, cedilha `ç`, conjugações verbais e preposições) sofrem maior fatiamento do que o inglês, gerando mais IDs para a mesma ideia.
* **Resultado:** A partir daqui, o modelo descarta o texto e trabalha exclusivamente com a lista `[4120, 264, 5912, 650, 9830, 30]`.

---

## 2. Embedding (IDs → Vetores Semânticos)

Um ID (ex: `5912`) é apenas um índice de linha — ele não carrega significado matemático. O **Embedding** converte cada ID em um **vetor** (uma lista ordenada de milhares de números decimais, ex: 4.096 dimensões) consultando a **Matriz de Embeddings** do modelo.

* **Como funciona na prática:**
  * ID `5912` (`"capital"`) → busca a linha `5912` da tabela → `[0.50, 0.40, -0.12, ...]`
  * ID `9830` (`"Brasil"`) → busca a linha `9830` da tabela → `[0.10, 0.95, 0.88, ...]`
* **O que o vetor representa:**
  * Funciona como um **endereço GPS em um mapa geométrico de significados**. Palavras com sentidos parecidos (ex: `"Brasil"` e `"Argentina"`, ou `"Spark"` e `"PySpark"`) possuem coordenadas próximas nesse espaço matemático.
* **Limitação nesta etapa:**
  * O vetor extraído aqui ainda é **estático (isolado)**. O vetor de `"capital"` carrega uma mistura genérica de todos os seus sentidos possíveis (dinheiro/investimento, cidade-sede, letra maiúscula).

---

## 3. Camadas de Pesos e Atenção (Vetores Isolados → Contexto)

Os 6 vetores da pergunta entram nas camadas internas da rede neural (*Transformer*), onde residem os **pesos treinados** (matrizes matemáticas do mecanismo de **Self-Attention** e redes *Feed-Forward*).

* **Papel dos Pesos:**
  * Enquanto os *Embeddings* são os "dados brutos" de cada palavra, os *Pesos* são as **regras de transformação** que cruzam as palavras entre si para resolver ambiguidades.
* **Cálculo de Relevância (Atenção):**
  * O mecanismo de atenção calcula o quanto cada palavra da frase influencia as outras.
  * Ao cruzar `"capital"` com `"Brasil"` e `"Qual"`, os pesos identificam forte ligação semântica entre elas.
* **Atualização do Vetor:**
  * O vetor estático de `"capital"` é multiplicado e somado aos vetores vizinhos através dos pesos. Suas coordenadas se deslocam no mapa matemático: afastam-se de *"dinheiro/finanças"* e aproximam-se de *"cidade-sede de governo"*.
* **Resultado da Etapa:**
  * Após atravessar dezenas de camadas de pesos, o último vetor da sequência (`"?"`) passa a concentrar o resumo matemático completo da intenção da pergunta: *"Solicitação da cidade-sede do governo do Brasil"*.

---

## 4. Predição (Vetor Contextualizado → Próximo Token)

Na saída da última camada, o modelo precisa transformar esse vetor matemático final de volta em uma palavra humana.

* **Projeção no Vocabulário:**
  * O vetor final é multiplicado por uma matriz de saída que compara suas coordenadas com todas as **100.000+ linhas** do vocabulário inteiro.
* **Cálculo de Probabilidades (Softmax):**
  * Cada token do vocabulário recebe uma porcentagem de chance de ser a continuação mais coerente da frase:
    * `"Brasília"` (ID `18450`) → **98.2%**
    * `"A"` (ID `32`) → **0.9%**
    * `"Rio"` (ID `7410`) → **0.3%**
* **Escolha:** O modelo seleciona o token vencedor: **`"Brasília"`** (ID `18450`).

---

## 5. Reentrada e Loop Autorregressivo (Geração Token a Token)

Uma LLM nunca gera uma frase inteira de uma só vez. Ela opera em um **loop autorregressivo**, gerando **1 token por ciclo** e usando a própria resposta como nova entrada:

1. **Ciclo 1 (Concluído acima):**
   * Entrada: `["Qual", " a", " capital", " do", " Brasil", "?"]` → Previu: **`"Brasília"`**
2. **Ciclo 2 (Reentrada):**
   * O ID `18450` (`"Brasília"`) passa **novamente pela Matriz de Embeddings** para virar vetor e é anexado ao final da pergunta original.
   * Nova entrada: `["Qual", " a", " capital", " do", " Brasil", "?", "Brasília"]`
   * Passa pelos pesos → Previu o próximo token: **`"."`** (ponto final).
3. **Ciclo 3 (Encerramento):**
   * O ponto final entra no loop → Previu um token especial de controle invisível chamado **`<EOS>`** (*End of Sequence* / Fim de Texto).

---

## 6. Output Final (Decodificação)

Ao detectar o token de parada `<EOS>`, o loop é interrompido. O sistema pega apenas os IDs gerados na resposta (`[18450, 13]`), converte de volta para texto pelo dicionário reverso do tokenizador e exibe na tela:

> **`Brasília.`**

---

## Resumo Consolidado por Etapa

| Etapa | O que entra | O que acontece | O que sai |
| --- | --- | --- | --- |
| **1. Tokenização** | Texto bruto | Fatia palavras e consulta o **Vocabulário Fixo** | Lista de **IDs numéricos** |
| **2. Embedding** | Lista de IDs | Busca cada ID na **Matriz de Embeddings** | **Vetores estáticos** (significado isolado) |
| **3. Pesos / Atenção** | Vetores estáticos | Multiplica vetores pelas **matrizes de pesos** | **Vetores contextualizados** (intenção real) |
| **4. Predição** | Último vetor | Calcula probabilidade contra todo o vocabulário | **1 novo ID** (token mais provável) |
| **5. Loop / Reentrada** | Pergunta + ID gerado | Reinsere o novo token no Embedding e repete | Sequência completa até gerar **`<EOS>`** |
| **6. Output** | IDs da resposta | Traduz os IDs de volta para texto legível | **Resposta final** para o usuário |
