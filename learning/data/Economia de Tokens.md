> 📂 learning / Inteligência Artificial / Economia de Tokens

---

# 🪙 Economia de Tokens

> [!info] Resumo
> A eficiência financeira e de latência no uso de LLMs depende da **densidade semântica**: transmitir o máximo de informação útil com o mínimo de fragmentação de tokens e ruído sintático.

---

## 🧮 1. Como Calcular Tokens (Estimativa e Ferramentas)

Um **token** é a unidade básica processada pela LLM (sílabas, palavras curtas ou símbolos), e não equivale diretamente a uma palavra ou caractere.

* **Fórmula Base (Regra Prática):**
  * **Em inglês:** `1 token ≈ 4 caracteres` (ou `100 tokens ≈ 75 palavras`).
    $$\text{Tokens} \approx \frac{\text{Total de Caracteres}}{4}$$
  * **Em português:** devido a acentos, cedilha e flexões verbais, a fragmentação é maior (`1 token ≈ 2,5 a 3,3 caracteres`), resultando em **30% a 50% mais tokens** para o mesmo texto.
* **Métodos de Cálculo Precisos (Sites e Plugins):**
  * **Sites interativos:** *OpenAI Platform Tokenizer* e *Tiktokenizer* (permitem colar o texto e visualizar exatamente cada token colorido e a contagem por modelo).
  * **Bibliotecas e CLI:** `tiktoken` (Python) para contagem programática exata antes de enviar requisições à API.
  * **Plugins de Editor / Obsidian:** extensões de contagem de tokens (como *Token Counter* no VS Code ou plugins de *Word/Token Count* no Obsidian) para monitorar o tamanho de arquivos `AGENT.md` e notas de contexto em tempo real.

---

## 📥 2. Otimização de Input (Entrada)

O input é processado em paralelo pela GPU, mas o tamanho do contexto afeta o *Time to First Token* e o custo acumulado.

### 1.1 Formato de Dados: Estruturas Compactas vs. Verbosas
* **O que fazer:** Usar tabelas delimitadas por pipe (`|`), CSV ou listas simples.
  ```text
  job | status | erro
  ingestao_vendas | falha | OOM
  dim_clientes | sucesso | null
  ```
* **O que não fazer:** Enviar arrays JSON repetindo nomes de chaves, aspas e colchetes em cada registro.
* **Impacto:** Redução de **30% a 50%** nos tokens de entrada.

### 1.2 Idioma das Diretrizes Técnicas (Assimetria de Tokenização)
* **O que fazer:** Escrever instruções de sistema e regras estruturais em **inglês imperativo**, mantendo em português apenas os dados dinâmicos e a exigência do idioma de saída.
  * *Exemplo:* `Analyze the Spark configuration below and identify memory bottlenecks. Reply in Portuguese.`
* **O que não fazer:** Escrever instruções longas em português com conectivos formais e acentuação.
* **Impacto:** Vocabulários BPE são otimizados para o inglês (~1 palavra ≈ 1 token), reduzindo o custo da instrução pela metade.

---

## 📤 3. Otimização de Output (Saída)

> [!warning] Custo de Output
> Tokens de output custam de **3x a 5x mais** que tokens de input, pois são gerados de forma autorregressiva (um token por vez).

| Prática                                       | O que fazer                                                                                                                              | O que evitar                                    | Impacto                                                 |
| :-------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------- | :------------------------------------------------------ |
| **Supressão de Preenchimento Conversacional** | Proibir saudações, introduções e perguntas finais (`Start immediately with the requested output. Omit greetings and closing questions.`) | Instruir *"seja educado e prestativo"*          | Elimina **40 a 100 tokens** inúteis por interação       |
| **Estilo Telegráfico e Supressão de Eco**     | Exigir tópicos curtos e apenas o trecho alterado (*diff*) (`Use telegraphic bullet points. Output only the changed snippet.`)            | Permitir reescrita completa de arquivos grandes | Economia drástica de output e menor risco de alucinação |
| **Padronização de Saída Nula / Erro**         | Definir string fixa e curta (`If not found, output strictly: DADO_AUSENTE.`)                                                             | Deixar o modelo redigir justificativas longas   | Restringe falhas a **3 ou 4 tokens**                    |
