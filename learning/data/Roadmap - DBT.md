---
tags: [dbt, elt, modelagem-dados, data-quality, ci-cd]
---

> 📂 learning / Trilhas e Brainstorms / Roadmap - DBT

---

# 🛠️ Roadmap — DBT

> [!info] Visão Geral
> Trilha prática de 6 módulos (6 semanas) cobrindo **Fundamentos e Setup**, **Modelagem de Dados e DAG**, **Qualidade, Documentação e Snapshots**, **Jinja, Macros e Pacotes**, **Modelos Incrementais e Performance** e **Governança, CI/CD e Produção**.

---

### Módulo 1: Fundamentos e Setup (Semana 1)

* **Conceitos base:** O papel do dbt no ELT moderno, diferença entre `dbt Core` (CLI/open-source) e `dbt Cloud`.
* **Setup do ambiente:** Instalação via `pip`/venv, configuração do `profiles.yml` e inicialização do projeto (`dbt init`).
* **Estrutura de pastas:** Função de `models/`, `tests/`, `macros/`, `seeds/`, `snapshots/` e do arquivo `dbt_project.yml`.
* **Comandos essenciais:** `dbt debug`, `dbt run`, `dbt compile` e `dbt build`.

### Módulo 2: Modelagem de Dados e DAG (Semana 2)

* **Sources e Refs:** Declaração de fontes brutas em `sources.yml` (`source()`) e encadeamento de modelos (`ref()`) para construir o grafo de dependências (DAG).
* **Arquitetura em camadas:** Estruturação recomendada (`staging` → `intermediate` → `marts` / tabelas fato e dimensão).
* **Materializações:** Quando usar `view`, `table`, `ephemeral` e noções iniciais de `incremental`.
* **Seeds:** Como carregar pequenos arquivos CSV estáticos (ex: tabelas de domínio) no warehouse.

### Módulo 3: Qualidade, Documentação e Snapshots (Semana 3)

* **Testes genéricos e singulares:** Uso de `unique`, `not_null`, `accepted_values`, `relationships` em arquivos `.yml` e criação de testes SQL customizados na pasta `tests/`.
* **Source Freshness:** Configuração de alertas para verificar se os dados de origem estão atualizados (`dbt source freshness`).
* **Documentação:** Adição de `descriptions`, blocos `docs` em Markdown e geração do catálogo/linhagem com `dbt docs generate` e `dbt docs serve`.
* **Snapshots (SCD Tipo 2):** Rastreamento de histórico de alterações em registros mutáveis usando `strategy='timestamp'` ou `check`.

### Módulo 4: Jinja, Macros e Pacotes (Semana 4)

* **Jinja básico no dbt:** Uso de variáveis (`var()`), condicionais (`if/else`), loops (`for`) e `target` (ex: separar ambientes `dev` e `prod`).
* **Macros:** Criação de funções SQL reutilizáveis na pasta `macros/` para evitar repetição de código (DRY).
* **Hooks:** Uso de `pre-hook` e `post-hook` para rodar comandos antes/depois da execução de um modelo (ex: permissões/grants).
* **Pacotes da comunidade:** Configuração do `packages.yml` e instalação (`dbt deps`) de bibliotecas como `dbt_utils` e `dbt_expectations`.

### Módulo 5: Modelos Incrementais e Performance (Semana 5)

* **Estratégias incrementais:** Uso de `is_incremental()`, `unique_key` e estratégias como `merge`, `append` e `delete+insert` / `insert_overwrite`.
* **Particionamento e clustering:** Configurações específicas do seu data warehouse (ex: Snowflake, BigQuery, Redshift ou Databricks/Spark) para reduzir custo e tempo de execução.
* **Seleção avançada de nós:** Uso de flags e operadores (`dbt run -s +modelo+`, `tag:`, `state:modified+` para execução seletiva / Slim CI).

### Módulo 6: Governança, CI/CD e Produção (Semana 6)

* **Contratos e Governança:** Uso de `model contracts` (garantia de schema/tipos), `model versions` e `groups`/`access` (`public`, `protected`, `private`).
* **CI/CD:** Automação de testes e builds em Pull Requests (GitHub Actions, GitLab CI ou Airflow/Cosmos) usando `manifest.json` para rodar apenas o que mudou.
* **Observabilidade e boas práticas:** Monitoramento de tempos de execução através do `run_results.json`, padronização de estilo com **SQLFluff** e organização de ambientes (`dev`, `staging`, `prod`).
