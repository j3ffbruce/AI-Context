---
tags: [spark, python]
---

> 📂 learning / Data Quality / Pydeequ

---

# 🧪 PyDeequ

> [!info] Conceito e Histórico
> - Biblioteca Python para validação automatizada de qualidade de dados.
> - Criada pela **AWS** em **2018** (originalmente em **Scala** como *Deequ*) e integrada ao Python em **2020**.
> - **Adoção no mercado:** BMW, AWS, Airbnb, Databricks, Nubank, iFood, Mercado Livre, Luiza Labs, Itaú, Stone.
> - Possui entre **20 e 25 analisadores nativos** para métricas e perfilamento.

> [!tip] Vantagem Principal
> Código nativo em Scala executado diretamente dentro do motor do Apache Spark, garantindo alta performance em grandes volumes de dados.

---

## 🧩 Módulos Principais

| Módulo | Função | Componentes / Tipos |
| :--- | :--- | :--- |
| **1. Analyzer** | Calcula métricas de qualidade no dataset | *Tabular*, *Colunar*, *Colunar Comparativa* (AnalysisRunner, AnalysisContext) |
| **2. Profile** | Perfilamento colunar dos dados | Mapeia composição e estatísticas das colunas |
| **3. Suggestion** | Sugere regras de qualidade automaticamente | ConstraintSuggestionRunner |
