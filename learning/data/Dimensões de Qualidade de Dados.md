> 📂 learning / Data Quality / Dimensões de Qualidade de Dados

---

# 🛡️ Dimensões de Qualidade de Dados

> [!info] Visão Geral
> Conjunto de critérios fundamentais para avaliar a confiabilidade, integridade e segurança dos dados em um pipeline.

## 📋 Tabela de Dimensões

| Dimensão | O que garante | Exemplo Prático |
| :--- | :--- | :--- |
| **Completude** *(Completeness)* | Dados obrigatórios preenchidos (sem nulos inesperados) | Campo cpf nunca nulo em tabela de clientes |
| **Unicidade** *(Uniqueness)* | Ausência de registros duplicados na chave | id_transacao único na tabela de vendas |
| **Consistência** *(Consistency)* | Coerência entre diferentes tabelas ou sistemas | Total de vendas bate entre ERP e Data Lake |
| **Validade** *(Validity)* | Conformidade com regras, domínios ou formatos | Datas no padrão YYYY-MM-DD |
| **Acurácia** *(Accuracy)* | Dados representam corretamente a realidade | Endereço atualizado conforme base oficial |
| **Tempestividade** *(Timeliness)* | Disponibilidade dentro da janela de tempo esperada | Dados de fechamento disponíveis até 06h |
| **Disponibilidade** | Capacidade de acessar o dado quando necessário | Histórico acessível sem bloqueio em servidor legado |
| **Confidencialidade** *(Confidentiality)* | Proteção contra acessos indevidos (LGPD) | Cartão de crédito mascarado/criptografado |
