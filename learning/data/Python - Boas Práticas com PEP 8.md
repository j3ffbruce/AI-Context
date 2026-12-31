---
tags: [python, pep8]
---


> 📂 learning / Linguagem de Programação / Python - Boas Práticas com PEP 8

---

# 🐍 Python - Boas Práticas com PEP 8

> [!info] Visão Geral
> - **PEP 8** (*Python Enhancement Proposal 8*) é o guia oficial de estilo para código Python, focado em **legibilidade**, **consistência** e **manutenibilidade**.
> - Baseado no documento completo `Python - aplicando boas práticas com PEP 8.md`.

---

## 🏷️ Convenções de Nomenclatura

| Elemento | Padrão | Exemplo |
| :--- | :--- | :--- |
| **Módulos e Pacotes** | `snake_case` (minúsculas) | `routers_produtos.py` |
| **Classes** | `PascalCase` | `ProdutoBase`, `CriarProduto` |
| **Funções e Variáveis** | `snake_case` | `criar_produto()`, `produtos_recomendados` |
| **Constantes** | `UPPER_SNAKE_CASE` | `CONTADOR_PRODUTO`, `MAX_LIMIT` |

---

## 📐 Formatação, Imports e Tipagem

- **Indentação:** 4 espaços por nível (nunca misturar tabs e espaços).
- **Tamanho de linha:** Máximo de **79 caracteres** para código (72 para docstrings/comentários), facilitando leitura lado a lado.
- **Imports (em linhas separadas e agrupados na ordem):**
  1. Biblioteca padrão (`import os`, `from typing import List`)
  2. Bibliotecas de terceiros (`from fastapi import FastAPI`)
  3. Módulos locais (`from models.models_produtos import Produto`)
- **Tipagem (Type Hints):** Espaço após os dois pontos (`nome: str`), sem espaço antes. Em retornos, usar `-> Tipo` (`def listar() -> List[Produto]:`).
- **Comentários:** Sempre com `# ` (espaço após o `#`) e alinhados ao bloco de código.

> [!tip] Automação com Black Formatter
> Use a extensão **Black Formatter** (ou `pip install black`) para formatar automaticamente indentação, espaçamento e quebras de linha em conformidade com a PEP 8.

---

## 🗂️ Organização de Projeto (FastAPI / Modular)

- Separe responsabilidades em pacotes com `__init__.py`:
  - `models/`: Schemas e modelos de dados (`models_produtos.py`, `models_usuarios.py`).
  - `routers/`: Rotas e endpoints (`routers_produtos.py`, `routers_usuarios.py`).
  - `main.py`: Ponto de entrada da aplicação (`FastAPI()`).

---

## 📝 Docstrings e Tratamento de Erros

- **Docstrings (`"""..."""`):** Documentam o propósito da função, parâmetros (`Args:`) e retorno (`Returns:`), logo abaixo da assinatura `def`.
- **Tratamento de Erros (`try-except`):** Capture exceções específicas em vez de `except:` genérico; retorne mensagens claras e status HTTP adequados (ex.: `HTTPException`).

---

## ⚡ List Comprehensions vs. Blocos Tradicionais

- **Use *List Comprehension*** quando a expressão for curta, clara e couber confortavelmente no limite de caracteres.
- **Prefira `for` tradicional** quando houver múltiplos filtros/condições aninhadas que comprometam a legibilidade ou ultrapassem o limite de linha.

> [!warning] Regra de Ouro
> Legibilidade sempre vence concisão extrema: se uma *list comprehension* ficar difícil de ler, quebre em um loop tradicional.
