---
tags: [spark]
---

> 📂 learning / Infraestrutura / Instâncias EC2 no EMR

---


---

## Visão Geral

As instâncias EC2 são organizadas por famílias, cada uma otimizada para um perfil específico de *workload*: processamento, memória, armazenamento, rede ou GPU.

- **Padrão de nomenclatura:** `Família` + `Geração` + `Variação` (ex.: `R6g.2xlarge`).

---

## Famílias Principais

### Família M — Propósito Geral
- **Ranking de Custo:** 2º maior custo.
- **Perfil:** Equilíbrio entre recursos de computação (vCPU), memória (RAM) e desempenho de rede.
- **Caso de Uso:** Escolha coringa no **Amazon EMR**, ideal para nós principais (*Master/Primary nodes*) de clusters e *workloads* gerais.

### Família C — Otimizadas para Computação
- **Ranking de Custo:** 3º maior custo (mais econômica entre as analisadas).
- **Perfil:** Alto desempenho de processador (vCPU) em relação à quantidade de memória RAM alocada.
- **Caso de Uso:** Cargas de trabalho cujo principal gargalo é o poder computacional e o processamento iterativo intenso.
