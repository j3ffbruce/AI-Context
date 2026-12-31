---
tags: [infraestrutura]
---
> 📂 learning / Spark / Configuração de Executores

---

# 🎛️ Configuração de Executores

> [!info] Conceitos Base
> - **Core:** Define o paralelismo (quantidade de *tasks* simultâneas por executor).
> - **Memória:** Utilizada para carga, *cache* e processamento dos dados.

---

## 🛡️ Regras de Reserva para o Sistema Operacional

Reservar de **10% a 20%** dos recursos da máquina para o Sistema Operacional.

| Total de CPUs da Máquina | Reserva Recomendada |
| :--- | :--- |
| $\le 8$ cores | **1 core** |
| $ a $ cores | **2 cores** |
| $> 32$ cores | **10%** dos cores |

> [!warning] Anti-padrão
> Evite criar apenas **1 executor** por nó, pois reduz a resiliência e pode gerar gargalos de *Garbage Collection* (GC).

---

## 🧪 Estudo de Caso: Instância R6g.2xlarge (8 Cores, 64 GB RAM)

| Parâmetro | Configuração 01 *(Subótima)* | Diagnóstico |
| :--- | :--- | :--- |
| **Executores** | 2 | Pouco paralelismo |
| **Cores / Executor** | 4 | Alto risco de impacto se um executor falhar |
| **Memória / Executor** | 26 GB | Concentração excessiva de memória por JVM |
