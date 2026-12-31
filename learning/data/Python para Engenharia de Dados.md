> 📂 learning / Linguagem de Programação / Python para Engenharia de Dados

---

# 🐍 Python para Engenharia de Dados

> [!info] Resumo
> Recursos essenciais de Orientação a Objetos e programação funcional em Python aplicados a pipelines de dados.

## 🏷️ Decoradores e Assinaturas

| Decorador | Finalidade | Benefício Principal |
| :--- | :--- | :--- |
| @classmethod | Cria construtores alternativos na classe | Facilita inicialização por ambiente (dev, prod) |
| @override | Indica sobrescrita explícita de método da classe pai | Melhora inspeção e validação estática na IDE |

### 🔹 @classmethod

Altera o comportamento de inicialização de objetos, permitindo criar construtores alternativos por ambiente ou contexto:

``` python
class SparkPipeline:
    def __init__(self, catalog, bucket, schema):
        self.catalog = catalog
        self.bucket = bucket
        self.schema = schema

    @classmethod
    def dev(cls):
        return cls(catalog="dev_catalog", bucket="s3://dev-bucket", schema="dev")

    @classmethod
    def prod(cls):
        return cls(catalog="prd_catalog", bucket="s3://prd-bucket", schema="prod")
```

### 🔹 @override

Indica explicitamente que um método sobrescreve um método definido na classe pai:

```python
class Pipeline:
    def extract(self):
        print("Extração padrão")

class PipelineCliente(Pipeline):
    @override
    def extract(self):
        print("Extração de clientes")
```

---

## ⚡ Funções Lambda

Estrutura declarativa para criação de funções anônimas em uma única linha:

``` python
# Sintaxe: lambda <args> : <exp>
my_function = lambda x: x * 2
my_function(2)  # resultado: 4 
```
