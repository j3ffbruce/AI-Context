> 📂 learning / Spark / Particionamento e Repartition

---

# 🔀 Particionamento e Repartition (
epartition)

> [!info] Visão Geral
> O 
epartition redistribui os dados de forma balanceada entre as partições para:
> - Melhorar o paralelismo e equilibrar a carga entre executores.
> - Preparar dados para operações de join.
> - Controlar a quantidade de arquivos gerados na escrita.

> [!note] Padrão do Spark
> Sem definição explícita de partições ou coluna alvo, o Spark utiliza spark.sql.shuffle.partitions = 200.

---

## 🎯 Casos de Uso

| Cenário | Problema | Solução | Resultado |
| :--- | :--- | :--- | :--- |
| **Small Files** | 1.000 arquivos Parquet de 5 MB | df.repartition(20).write.parquet(path) | 20 arquivos maiores e otimizados para leitura |
| **Join / Data Skew** | Clientes (1M) × Movimentação (100M) | df_movimentacao.repartition(500) ou *salting* | Distribuição equilibrada e menor tempo de execução |

---

## 📐 Como Definir o Número de Partições

- **Fórmula baseada no volume de dados:**

``\\text{Número de Partições} = \\frac{\\text{Volume Total dos Dados}}{\\text{Tamanho Desejado da Partição}}

> [!tip] Tamanho de Referência
> Utilize partições entre **128 MB e 512 MB** (sendo **256 MB** o padrão mais utilizado em produção).
