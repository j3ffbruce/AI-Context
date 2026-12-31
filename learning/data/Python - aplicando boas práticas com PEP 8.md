# Python: aplicando boas práticas com PEP 8

---

## Trabalhando com PEP 8

O Python possui uma documentação específica sobre isso. Ela nos orientará quanto às boas práticas no uso da linguagem, estabelecendo algumas convenções importantes para nós, como pessoas desenvolvedoras. O nome dessa documentação é [PEP 8](https://peps.python.org/pep-0008/).

Acessamos a PEP 8, que é um guia de estilos para a programação em Python ("Style Guide for Python Code"). Este documento fornece informações sobre o autor, o status e outros pontos relevantes, como a data de criação, que ocorreu em 2001, entre outros detalhes.

Dentro da PEP 8, encontramos diversos tópicos importantes, como a introdução. No menu à esquerda, há uma série de conteúdos sobre boas práticas. Por exemplo, a documentação aborda temas como indentação ("Indentation"), o uso de tab ou espaços ("Tabs or Spaces?"), o tamanho mínimo e máximo das linhas, quebras de linha, comentários, entre outros. Todos esses aspectos são detalhados na convenção e são amplamente adotados por pessoas desenvolvedoras Python atualmente.

Para trabalhar e aprimorar nosso projeto, utilizaremos a PEP 8 como guia de estilo, além de outras convenções e práticas comuns que não estão explicitamente definidas nela.

É importante ressaltar que, assim como outras boas práticas, essas diretrizes são relativas. Embora a PEP 8 sugira determinadas abordagens, não somos obrigados a segui-las rigidamente, e o código continuará funcionando da mesma forma, independentemente de cumprirmos ou não essas recomendações.

Em muitos casos, a PEP 8 propõe uma solução, mas empresas ou projetos específicos podem adotar outras convenções ou documentações que definem o que consideram ser as melhores práticas.

---

## Guia PEP 8

A PEP 8, ou Python Enhancement Proposal 8, é um guia de estilo amplamente adotado que estabelece convenções para escrever código Python. Esse guia foi criado em julho de 2001 por Guido van Rossum, o criador da linguagem Python, em colaboração com outros membros da comunidade Python. Seu objetivo principal é fornecer um guia de estilo para codificação em Python, visando promover a legibilidade e a consistência do código.

Sua criação foi motivada pela necessidade de estabelecer um conjunto comum de convenções que pudessem ser seguidas por pessoas desenvolvedoras que trabalham com Python.

Antes da PEP 8, havia pouca padronização no estilo de codificação, o que resultava em uma grande diversidade de estilos e convenções entre diferentes projetos e devs. Isso tornava difícil a colaboração e a manutenção do código, especialmente em projetos maiores ou em equipes com várias pessoas envolvidas.

Ao estabelecer diretrizes claras e abrangentes, a PEP 8 busca:

- **Melhorar a legibilidade:** Código mais legível é mais fácil de entender e de modificar, o que é fundamental para a colaboração em equipe.
- **Promover a consistência:** Um estilo de codificação consistente entre diferentes projetos facilita a transição de desenvolvedores entre projetos e ajuda a manter a qualidade do código.
- **Facilitar a aprendizagem:** Novas pessoas desenvolvedoras podem aprender com exemplos claros e bem estruturados, seguindo um guia estabelecido que ajuda a entender as melhores práticas.

A PEP 8 se tornou um componente essencial da cultura Python e é adotada em projetos de todos os tamanhos, sendo uma referência fundamental para desenvolvedores que buscam escrever código Python de forma profissional e eficiente.

Trabalhar com a PEP 8 não é apenas uma questão de estética. Esse guia aborda diferentes aspectos da escrita de código, como: nomenclatura, espaçamento e indentação, quebra de linhas, documentação, estrutura de códigos, organização de imports, estruturas de controles, consistência, erros e exceções, dentre diversos outros temas.

Esses aspectos abrangem uma variedade de práticas que ajudam a garantir que o código seja limpo, legível e fácil de manter.

Ao longo do curso, aplicaremos os princípios da PEP 8 em nosso projeto utilizando ferramentas e técnicas que ajudarão a garantir que nosso código esteja em conformidade com essas diretrizes. Essa prática não apenas aprimora a qualidade do nosso trabalho, mas também prepara o terreno para um desenvolvimento mais colaborativo e sustentável no futuro.

Portanto, prepare-se para mergulhar no mundo da PEP 8 e descobrir como essas diretrizes podem transformar a maneira como escrevemos código em Python!

---

## Convenções de Nomenclatura

### Conferindo a nomenclatura atual do projeto

O primeiro detalhe notável, especialmente para quem já trabalhou com a linguagem Python, é a nomenclatura de certas funções, classes e variáveis presentes no projeto.

Por exemplo, na linha 10, temos a classe `ProdutoBase`, um modelo de produto, onde cada palavra começa com letra maiúscula e as demais estão em letras minúsculas, seguindo o padrão de nomenclatura conhecido como **PascalCase**.

`app.py`:

```python
# Modelo base para produto
class ProdutoBase(BaseModel):
    nome: str
    categoria: str
    tags: List[str]
```

Mais abaixo, as variáveis também seguem essa mesma convenção:

```python
Produtos = []
ContadorProduto = 1
```

No entanto, as funções não seguem nenhuma nomenclatura específica. Elas estão apenas em letras minúsculas, sem separação de palavras — o que dificulta a compreensão, como em `criarproduto()`, `listarprodutos()` e assim por diante:

```python
# Rota para cadastrar produtos
@app.post("/produtos/", response_model=Produto)
def criarproduto(produto: CriarProduto):
    global ContadorProduto
    NovoProduto = Produto(id=ContadorProduto, **produto.model_dump())
    Produtos.append(NovoProduto)
    ContadorProduto += 1
    return NovoProduto
```

Além disso, na linha 100, temos algumas variáveis seguindo o padrão **snake_case**, com todas as letras minúsculas e separadas por underscore, como em `produtos_recomendados`:

```python
produtos_recomendados = []
```

Portanto, temos classes, variáveis, constantes e funções, mas qual convenção cada uma delas deve seguir?

### Conhecendo as convenções de nomenclatura da PEP 8

Vamos consultar a parte de [convenções de nomenclaturas da PEP 8](https://peps.python.org/pep-0008/#naming-conventions). Basta buscar a seção **"Naming Conventions"**, no menu à esquerda da página. Nessa seção, são apresentadas várias possibilidades de nomenclatura:

- **Package and Module Names:** define que os nomes dos arquivos Python devem seguir o padrão de letras minúsculas separadas por underscore, ou seja, `snake_case`.
- **Classes:** o nome de classe deve seguir o padrão `PascalCase`, com a primeira letra de cada palavra em maiúscula.
- **Variáveis globais, funções e nomes de variáveis:** todas devem estar em letras minúsculas e separadas por underscore (`snake_case`).

Podemos perceber que isso difere do que o projeto atual apresenta. Para resumir, temos um [artigo da Alura sobre as convenções Python](https://www.alura.com.br/artigos/convencoes-nomenclatura-camel-pascal-kebab-snake-case) de acordo com a PEP 8.

No Python, usamos:
- `snake_case` para variáveis, funções e métodos;
- `PascalCase` para classes;
- `SCREAMING_SNAKE_CASE` para constantes (no Python, não há uma definição clara de constante, mas existe a convenção de usar o `snake_case` em caixa alta para defini-las).

### Ajustando o projeto

Agora podemos ajustar nosso projeto. Vamos voltar ao início do código para verificar a partir de que ponto ele será alterado.

As classes já estão de acordo, seguindo o padrão de letra maiúscula na primeira letra e minúscula no restante, sem separação. No entanto, as variáveis criadas seguem o padrão `PascalCase`, mas precisam ser `snake_case`.

#### Variáveis e constantes

Por exemplo, `Produtos` deve ter o `"P"` maiúsculo substituído por minúsculo. Ao fazer isso, o editor identifica os pontos onde essa variável é usada como não definida, pois o nome não foi atualizado.

Em vez de fazê-lo manualmente, vamos renomear a variável `produtos`, clicando com o botão direito do mouse e escolhendo a opção **"Renomear símbolo"** (atalho `F2`) para substituir o `"P"` maiúsculo para minúsculo. Isso renomeia a variável em todo o projeto, como nas linhas 82 e 73:

```python
produtos = []
```

Faremos o mesmo para outras variáveis. Assim, `ContadorProduto` será renomeada para `contador_produto`; `Usuarios` será `usuarios`; `ContadorUsuario` será `contador_usuario`:

```python
contador_produto = 1
usuarios = []
contador_usuario = 1
```

Para constantes, como `ConstanteMensagemHome`, usaremos `SCREAMING_SNAKE_CASE`, ficando `MENSAGEM_HOME`. Enquanto a variável `HistoricoDeCompras` se tornará `historico_de_compras`:

```python
MENSAGEM_HOME = "Bem-vindo à API de Recomendação de Produtos"

# Histórico de compras em memória
historico_de_compras = {}
```

#### Funções

As funções, que estavam difíceis de compreender, também precisam ser ajustadas. Elas devem ser mantidas em minúsculas, mas separadas por underscore.

Na linha 70, ajustaremos para `criar_produto()`; na linha 81 para `listar_produtos()`; na linha 87 para `adicionar_historico_compras()`; e na linha 96 para `recomendar_produtos()`. Para as rotas de usuários, ajustaremos para `criar_usuario()` e `listar_usuarios()`:

```python
# Iniciando o servidor
@app.get("/")
def home():
    global MENSAGEM_HOME
    return {"mensagem": MENSAGEM_HOME}


# Rota para cadastrar produtos
@app.post("/produtos/", response_model=Produto)
def criar_produto(produto: CriarProduto):
    global contador_produto
    NovoProduto = Produto(id=contador_produto, **produto.model_dump())
    produtos.append(NovoProduto)
    contador_produto += 1
    return NovoProduto


# Rota para listar todos os produtos
@app.get("/produtos/", response_model=List[Produto])
def listar_produtos():
    return produtos


# Rota para simular a criação do histórico de compras de um usuário
@app.post("/historico_compras/{usuario_id}")
def adicionar_historico_compras(usuario_id: int, compras: HistoricoCompras):
    if usuario_id not in [usuario.id for usuario in usuarios]:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    historico_de_compras[usuario_id] = compras.produtos_ids
    return {"mensagem": "Histórico de compras atualizado"}


# Rota para recomendações de produtos
@app.post("/recomendacoes/{usuario_id}", response_model=List[Produto])
def recomendar_produtos(usuario_id: int, preferencias: Preferencias):
    if usuario_id not in historico_de_compras:
        raise HTTPException(
            status_code=404, detail="Histórico de compras não encontrado"
        )
    produtos_recomendados = []
    # Buscar produtos com base no histórico de compras do usuário
    produtos_recomendados = [
        produto
        for produto_id in historico_de_compras[usuario_id]
        for produto in produtos
        if produto.id == produto_id
    ]
    # Filtrar as recomendações com base nas preferências
    produtos_recomendados = [
        p for p in produtos_recomendados if p.categoria in preferencias.categorias
    ]  # Preferencias de categorias
    produtos_recomendados = [
        p
        for p in produtos_recomendados
        if any(tag in preferencias.tags for tag in p.tags)
    ]  # Preferencias de tags
    return produtos_recomendados


# Rota para cadastrar usuários
@app.post("/usuarios/", response_model=Usuario)
def criar_usuario(nome: str):
    global contador_usuario
    NovoUsuario = Usuario(id=contador_usuario, nome=nome)
    usuarios.append(NovoUsuario)
    contador_usuario += 1
    return NovoUsuario


# Rota para listar usuários
@app.get("/usuarios/", response_model=List[Usuario])
def listar_usuarios():
    return usuarios
```

Com isso, definimos todas as classes, funções, variáveis e constantes do projeto de acordo com o formato esperado.

---

## Informação Adicional

É importante sempre lembrar das principais convenções de nomenclatura em Python:

- `snake_case`: usado para nomes de variáveis, funções e métodos;
- `PascalCase`: utilizado para nomes de classes;
- `SCREAMING_SNAKE_CASE`: reservado para constantes.

Se você deseja se aprofundar nessas convenções, acesse o artigo [Convenções de nomenclatura: Camel, Pascal, Kebab e Snake case](https://www.alura.com.br/artigos/convencoes-nomenclatura-camel-pascal-kebab-snake-case), onde você encontrará uma explicação detalhada sobre cada estilo e suas melhores práticas nas linguagens de programação mais utilizadas no mercado.

---

## Tipagem

Agora que organizamos a nomenclatura de variáveis e funções no nosso código, vamos adicionar tipagem, que também é uma boa prática.

Na linha 2, temos `from typing import List`. Esse `List` é um tipo de variável que indica, por exemplo, que a variável `tags` é uma lista de strings.

`app.py`:

```python
from typing import List

# Modelo base para produto
class ProdutoBase(BaseModel):
    nome: str
    categoria: str
    tags: List[str]
```

Nesse momento, esses parâmetros estão sendo tipados, ou seja, determinando que tipo estão retornando ou recebendo. Por exemplo, `nome` e `categoria` são do tipo string, enquanto `tags` é uma lista de strings.

Podemos aplicar isso a todo o nosso projeto, ou seja, todas as variáveis e funções que criamos podem ter seu tipo determinado.

### Conhecendo a convenção de tipagem

Para fazer isso, utilizamos a mesma forma que está sendo determinada nesses modelos: basta colocar dois-pontos (`:`) e passar a informação do tipo daquela variável ou função.

Na variável `produtos`, podemos simplesmente colocar `: List[Produto]`, pois será uma lista do tipo `Produto`. Ela terá vários objetos armazenados dentro dessa lista, que serão do tipo `Produto`.

Voltando à [documentação da PEP 8](https://peps.python.org/pep-0008/#variable-annotations), em **"Variable Annotations"** na seção de **"Programming Recommendations"**, podemos conferir o modo correto e incorreto de organizar o espaçamento.

No modo correto, uma variável é seguida sem espaçamento por dois-pontos (`:`), um espaço, e então o tipo:

```python
# Exemplo de espaçamento correto:
code: int
```

Não devemos deixar, por exemplo, sem espaçamento entre esses dois parâmetros, ou com espaçamento antes e depois dos dois-pontos:

```python
# Exemplo de espaçamento incorreto:
code:int  # Sem espaço depois de dois-pontos
code : int  # Espaço antes de dois-pontos
```

### Adicionando tipagem

#### Variáveis e constantes

Na variável `produtos`, o nome deve ser seguido por dois-pontos, espaço e seu tipo.

`app.py`:

```python
produtos: List[Produto] = []
```

Podemos aplicar o mesmo processo nas demais variáveis: `contador_produto` será do tipo `int`; `usuarios` será uma lista que armazenará objetos do tipo `Usuario`; e `contador_usuario` será do tipo `int` também:

```python
contador_produto: int = 1
usuarios: List[Usuario] = []
contador_usuario: int = 1
```

Para a constante `MENSAGEM_HOME`, ela passará apenas uma string, então será do tipo `str`:

```python
MENSAGEM_HOME: str = "Bem-vindo à API de Recomendação de Produtos"
```

O `historico_de_compras` será um dicionário com uma chave do tipo inteiro, e armazenará uma lista contendo esses IDs, que também serão inteiros. Para isso, precisamos importar `Dict` no início do código, junto com `List`:

```python
from typing import List, Dict
```

Voltando à variável, o dicionário será do tipo `Dict[int, List[int]]`. No caso do espaçamento, a vírgula fica junto ao primeiro parâmetro, enquanto há um espaço antes do segundo parâmetro. O mesmo processo se aplica aos dois-pontos:

```python
# Histórico de compras em memória
historico_de_compras: Dict[int, List[int]] = {}
```

#### Funções

Podemos também tipar as funções, indicando o que elas estão retornando. Por exemplo, a função `home()` retornará um dicionário com duas strings.

Para determinar o tipo de uma função, damos um espaço, colocamos uma seta (`->`), e indicamos o tipo. Nesse caso, será `Dict[str, str]`:

```python
@app.get("/")
def home() -> Dict[str, str]:
    # código omitido...
```

Podemos fazer isso para `criar_produto()` também. Essa função retornará um novo produto, que será um objeto da classe `Produto`. Passamos esse operador de seta logo após os parênteses e antes dos dois-pontos. Entre eles, passamos a informação de `Produto`.

Também percebemos que esquecemos de renomear `NovoProduto` de acordo com a convenção de nomenclatura de `snake_case`. Com o botão direito, escolhemos **"Renomear símbolo"** (ou `F2`) e renomeamos a variável para `novo_produto`, todo em minúsculo:

```python
@app.post("/produtos/", response_model=Produto)
def criar_produto(produto: CriarProduto) -> Produto:
    global contador_produto
    novo_produto = Produto(id=contador_produto, **produto.model_dump())
    produtos.append(novo_produto)
    contador_produto += 1
    return novo_produto
```

Logo abaixo, podemos retornar à função `listar_produtos()`. Após os parênteses, passamos a seta e indicamos que o retorno será uma lista que armazenará objetos do tipo `Produto`:

```python
@app.get("/produtos/", response_model=List[Produto])
def listar_produtos() -> List[Produto]:
    return produtos
```

Já `adicionar_historico_compras()` recebe dois parâmetros: um do tipo inteiro e outro de `HistoricoCompras`, mas retornará apenas um dicionário de mensagem, assim como `home()`. Nesse caso, colocamos a seta e passamos um dicionário `Dict[str, str]`:

```python
@app.post("/historico_compras/{usuario_id}")
def adicionar_historico_compras(
    usuario_id: int, compras: HistoricoCompras
) -> Dict[str, str]:
    # código omitido...
```

Nas recomendações, o que está sendo passado no final são os `produtos_recomendados`, que serão uma lista que armazenará objetos do tipo `Produto`. Após os parâmetros da função `recomendar_produtos()`, passamos `List[Produto]`:

```python
@app.post("/recomendacoes/{usuario_id}", response_model=List[Produto])
def recomendar_produtos(
    usuario_id: int, preferencias: Preferencias
) -> List[Produto]:
    # código omitido...
```

Além disso, temos as funções que lidam com usuários. Em `criar_usuario()`, o retorno também não está seguindo a nomenclatura correta. Por isso, renomeamos `NovoUsuario` para `novo_usuario` com todas as letras minúsculas. Essa função retornará um objeto do tipo `Usuario`:

```python
@app.post("/usuarios/", response_model=Usuario)
def criar_usuario(nome: str) -> Usuario:
    global contador_usuario
    novo_usuario = Usuario(id=contador_usuario, nome=nome)
    usuarios.append(novo_usuario)
    contador_usuario += 1
    return novo_usuario
```

Da mesma forma que com `recomendar_produtos()`, a função `listar_usuarios()` retornará `List[Usuario]`:

```python
@app.get("/usuarios/", response_model=List[Usuario])
def listar_usuarios() -> List[Usuario]:
    return usuarios
```

Em questão de tipagem, passamos todos os parâmetros, tanto para variáveis globais quanto para outras funções. No entanto, há outras variáveis criadas no processo, como `novo_usuario` na função `criar_usuario()` e `produtos_recomendados` na função `recomendar_produtos()`, que não foram fortemente tipadas.

O Python não exige tipagem forte, mas ela é recomendada para melhorar a legibilidade do código, além de organização e colaboração, caso outras pessoas acessem o código.

Quando devemos fazer essa tipagem? Depende do que definimos como necessário. Neste caso, definimos que variáveis globais e funções deveriam ser fortemente tipadas. Variáveis criadas dentro das rotas não precisam de tipagem forte e podem ficar sem tipagem, o que ainda é uma boa prática.

---

## Organizando Models

Adicionamos a tipagem e organizamos a nomenclatura das variáveis e funções. No entanto, há uma questão importante para quem já trabalhou com Python: a organização do projeto. O código está todo concentrado em um único arquivo, o que não é uma boa prática.

Antes de decidirmos como dividir este arquivo, é importante entender que temos duas funcionalidades distintas: os modelos e as rotas. Além disso, trabalhamos com duas estruturas principais: produtos e usuários.

No contexto atual, consideramos que o histórico de compras e as preferências estão vinculados aos produtos. No entanto, caso você queira adicionar outras estruturas, isso será possível, desde que a organização dos arquivos seja feita de maneira adequada.

### Organizando os arquivos

Para organizar esses arquivos, acessaremos o explorador e abriremos o arquivo `README.md`. Nele, encontramos a estrutura de projeto recomendada, enquanto a estrutura atual ainda é apenas inicial.

`README.md`:

```text
.
├── app
│   ├── main.py              # Arquivo principal que inicia o FastAPI
│   ├── models               # Modelos Pydantic usados pela API
│   │   ├── models_produtos.py
│   │   └── models_usuarios.py
│   ├── routers              # Arquivos contendo os roteadores de usuários e produtos
│   │   ├── routers_produtos.py
│   │   └── routers_usuarios.py
├── tests
│   └── test_api.py          # Testes para a API
├── venv                     # Ambiente virtual
├── README.md                # Instruções sobre o projeto
└── requirements.txt         # Dependências do projeto
```

No momento, estamos com o arquivo `main.py`, que é responsável por iniciar o FastAPI.

Também temos uma pasta de modelos (`models`), que contém os modelos utilizados pela API, além dos `routers` de usuários e produtos, e os testes, que analisaremos posteriormente. Todos esses arquivos estão organizados dentro de uma pasta chamada `app`, localizada no diretório inicial em que estamos trabalhando.

### Criando o arquivo `__init__.py`

A primeira ação é criar o diretório com o `app.py`. Para isso, criamos uma nova pasta e, para indicar que ela é um módulo Python, precisamos adicionar um arquivo `__init__.py`. Esse arquivo não precisa conter nenhum código; sua única função é sinalizar que a pasta é um módulo Python. Após essa etapa, podemos direcionar nossa atenção para a parte de modelos.

### Criando a pasta `models`

Precisamos criar uma pasta chamada `models`. Embora seja comum utilizar esse nome em inglês por padrão, podemos optar por padronizar o projeto todo em português, caso prefiramos. Dentro da pasta `app`, criaremos a nova pasta `models`.

Vale lembrar que, de acordo com as convenções do Python, todo módulo deve ser nomeado em letras minúsculas e, se necessário, separado por underscore.

Como a pasta `models` também será um módulo Python, devemos incluir nela o arquivo `__init__.py`:

```text
app/
└── models/
    └── __init__.py
```

Dentro de `models`, criaremos os modelos de produtos e usuários. Criamos um novo arquivo chamado `models_produtos.py`:

```text
app/
└── models/
    ├── models_produtos.py
    └── __init__.py
```

Por padrão, colocamos o tipo da estrutura antes do nome, mas, como já estamos na pasta de modelos, podemos usar apenas `produtos`. Esse padrão é definido por nós ou pela empresa em que trabalhamos.

Agora, vamos adicionar o modelo de produtos. O modelo base, que vai da linha 9 até a linha 33 do arquivo `app.py`, onde estão as preferências, deve ser recortado com `Ctrl + X` e colado no arquivo de modelos de produtos:

`models_produtos.py`:

```python
# Modelo base para produto
class ProdutoBase(BaseModel):
    nome: str
    categoria: str
    tags: List[str]


# Modelo para criar um produto
class CriarProduto(ProdutoBase):
    pass


# Modelo de produto com ID
class Produto(ProdutoBase):
    id: int


# Modelo para histórico de compras do usuário
class HistoricoCompras(BaseModel):
    produtos_ids: List[int]


# Modelo para preferências do usuário
class Preferencias(BaseModel):
    categorias: List[str] | None = None
    tags: List[str] | None = None
```

Em seguida, vamos fazer os imports necessários para que o modelo funcione corretamente. Precisamos importar o `BaseModel` e o `typing`. Vamos copiar esses dois do arquivo `app.py` e inseri-los no arquivo de modelos. O `typing` de dicionário não será necessário neste momento, pois ele só será utilizado nas variáveis e nas rotas, então podemos remover `Dict`:

`models_produtos.py`:

```python
from pydantic import BaseModel
from typing import List


# Modelo base para produto
class ProdutoBase(BaseModel):
    nome: str
    categoria: str
    tags: List[str]


# Modelo para criar um produto
class CriarProduto(ProdutoBase):
    pass


# Modelo de produto com ID
class Produto(ProdutoBase):
    id: int


# Modelo para histórico de compras do usuário
class HistoricoCompras(BaseModel):
    produtos_ids: List[int]


# Modelo para preferências do usuário
class Preferencias(BaseModel):
    categorias: List[str] | None = None
    tags: List[str] | None = None
```

Na mesma pasta `models`, vamos criar os modelos de usuários no arquivo `models_usuarios.py`:

```text
app/
└── models/
    ├── models_produtos.py
    ├── models_usuarios.py
    └── __init__.py
```

O processo será semelhante ao anterior: vamos recortar com `Ctrl + X` o trecho que vai da linha 12 até a linha 15 do arquivo `app.py`, onde está a informação do modelo, e colá-lo no arquivo de modelos de usuários:

`models_usuarios.py`:

```python
# Modelo base para um usuário
class Usuario(BaseModel):
    id: int
    nome: str
```

Neste caso, precisaremos fazer o import apenas do `BaseModel`. Podemos copiar a linha `from pydantic` diretamente do modelo de produtos e colá-la no modelo de usuários:

`models_usuarios.py`:

```python
from pydantic import BaseModel


# Modelo base para um usuário
class Usuario(BaseModel):
    id: int
    nome: str
```

---

## Organizando os Routers

Nós organizamos os modelos e agora falta organizar as rotas e o servidor do nosso projeto.

Na parte de estrutura do projeto no arquivo `README.md`, podemos conferir quais são os `routers` (roteadores) do nosso projeto. Os arquivos `routers_produtos.py` e `routers_usuarios.py`, localizados no caminho `app/routers/`, conterão os roteadores de usuários e produtos.

Os roteadores funcionarão de modo semelhante ao `app = FastAPI()`, que é uma instância do aplicativo. O `router` será um roteador que salvará as rotas por módulos e depois passará essa informação para o `app`. Isso nos permite dividir as rotas dentro da aplicação por módulos, sem precisar colocá-las todas em um único arquivo.

### Organizando `routers`

Antes de começar, precisamos criar uma pasta para essa organização, assim como fizemos com os `models`. Na pasta `app`, criaremos uma nova pasta chamada `routers`.

Dentro dessa pasta, criaremos um arquivo chamado `__init__.py` para indicar que é um módulo Python. Agora, podemos criar os roteadores.

### Roteadores de usuários

Vamos iniciar pela rota de `/usuarios`, já que é a mais curta. Primeiro, vamos criar um arquivo chamado `routers_usuarios.py` dentro da pasta `routers`.

Em seguida, vamos recortar da linha 85 até a linha 99 do arquivo `app.py`, ou seja, recortamos as funções `criar_usuario()` e `listar_usuarios()` com o atalho `Ctrl + X` e colamos com `Ctrl + V` em `routers_usuarios.py`:

`routers_usuarios.py`:

```python
# Rota para cadastrar usuários
@app.post("/usuarios/", response_model=Usuario)
def criar_usuario(nome: str) -> Usuario:
    global contador_usuario
    novo_usuario = Usuario(id=contador_usuario, nome=nome)
    usuarios.append(novo_usuario)
    contador_usuario += 1
    return novo_usuario


# Rota para listar usuários
@app.get("/usuarios/", response_model=List[Usuario])
def listar_usuarios() -> List[Usuario]:
    return usuarios
```

Precisamos fazer algumas importações, começando pelo principal, que é o de routers. Essa importação está no início do `app.py`, na linha `from fastapi import APIRouter`. Vamos copiá-la e colá-la dentro do arquivo `routers_usuarios.py`.

O `APIRouter` será o roteador de rotas para o módulo específico de usuários. Para criar isso, precisamos definir um nome de variável, que será `router`. Esse `router` será uma instância do `APIRouter()` — assim como fizemos com `app` como uma instância do `FastAPI()`:

```python
from fastapi import APIRouter

router = APIRouter()
```

No lugar de `@app.post()` e `@app.get()` nas rotas, passaremos a usar `@router`. Infelizmente, a renomeação precisa ser manual. Então, é necessário apagar a palavra `app` e escrever `router`, tanto para `post()` quanto para `get()`:

```python
# Rota para cadastrar usuários
@router.post("/usuarios/", response_model=Usuario)
def criar_usuario(nome: str) -> Usuario:
    global contador_usuario
    novo_usuario = Usuario(id=contador_usuario, nome=nome)
    usuarios.append(novo_usuario)
    contador_usuario += 1
    return novo_usuario


# Rota para listar usuários
@router.get("/usuarios/", response_model=List[Usuario])
def listar_usuarios() -> List[Usuario]:
    return usuarios
```

Para projetos em inglês, é uma boa prática usar a palavra `router`, pois é o termo padrão em inglês. Mas se você quiser padronizar o projeto em português, é possível usar o termo `roteador`.

Além disso, precisamos fazer algumas importações de modelos e variáveis. Voltaremos ao `app` para copiar as variáveis `usuarios` e `contador_usuario`, recortando e colando após criar a instância de `router`.

Precisamos também importar a tipagem. Abaixo da importação de `APIRouter`, faremos `from typing import List`. Ainda falta importar o `Usuario`, que será o modelo. Precisamos importá-lo da pasta de modelos que criamos através de `from app.models.models_usuarios import Usuario`:

```python
from fastapi import APIRouter
from typing import List
from app.models.models_usuarios import Usuario

router = APIRouter()

usuarios: List[Usuario] = []
contador_usuario: int = 1
```

Com isso, organizamos os roteadores de usuários.

### Roteadores de produtos

Agora, precisamos criar os roteadores de produtos. Vamos criar um novo arquivo dentro de `routers`, chamado `routers_produtos.py`.

Vamos repetir o processo feito com usuários. No arquivo `app.py`, copiaremos todas as rotas de `/produtos`. Nesse caso, serão todas as rotas desde `criar_produto()` até `recomendar_produtos()`, exceto a rota da função `home()` que é a principal. Vamos colá-las no `routers_produtos.py`.

Agora, precisamos recortar as variáveis `produtos`, `contador_produto` e `historico_de_compras` e colar no arquivo `routers_produtos.py` antes das funções:

`routers_produtos.py`:

```python
produtos: List[Produto] = []
contador_produto: int = 1

# Histórico de compras em memória
historico_de_compras: Dict[int, List[int]] = {}
```

Também faremos as importações necessárias. No `app.py`, copiaremos a importação de `APIRouter` e `HTTPException`, além da tipagem de `List` e `Dict`:

```python
from fastapi import APIRouter, HTTPException
from typing import List, Dict
```

Além disso, precisamos importar os modelos. Para isso, digitamos `from app.models.models_produtos import Produto, CriarProduto, HistoricoCompras, Preferencias`. Todos esses modelos foram chamados nas funções.

Por fim, ainda precisamos importar `usuarios`, que está no arquivo de routers de usuários. Por isso, fazemos um `from .routers_usuarios import usuarios`. Usamos o ponto para indicar que esse arquivo está na mesma pasta:

```python
from app.models.models_produtos import (
    Produto,
    CriarProduto,
    HistoricoCompras,
    Preferencias,
)
from .routers_usuarios import usuarios
```

Com o router de produtos pronto, precisamos fazer o mesmo processo que no router de usuários: criar uma instância do `APIRouter`. Antes de todas as variáveis, vamos criar um `router = APIRouter()` e substituímos manualmente `@app` por `@router` em todas as rotas:

```python
# Rota para cadastrar produtos
@router.post("/produtos/", response_model=Produto)
def criar_produto(produto: CriarProduto) -> Produto:
    global contador_produto
    novo_produto = Produto(id=contador_produto, **produto.model_dump())
    produtos.append(novo_produto)
    contador_produto += 1
    return novo_produto


# Rota para listar todos os produtos
@router.get("/produtos/", response_model=List[Produto])
def listar_produtos() -> List[Produto]:
    return produtos


# Rota para simular a criação do histórico de compras de um usuário
@router.post("/historico_compras/{usuario_id}")
def adicionar_historico_compras(
    usuario_id: int, compras: HistoricoCompras
) -> Dict[str, str]:
    if usuario_id not in [usuario.id for usuario in usuarios]:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    historico_de_compras[usuario_id] = compras.produtos_ids
    return {"mensagem": "Histórico de compras atualizado"}


# Rota para recomendações de produtos
@router.post("/recomendacoes/{usuario_id}", response_model=List[Produto])
def recomendar_produtos(
    usuario_id: int, preferencias: Preferencias
) -> List[Produto]:
    if usuario_id not in historico_de_compras:
        raise HTTPException(
            status_code=404, detail="Histórico de compras não encontrado"
        )
    produtos_recomendados = []
    # Buscar produtos com base no histórico de compras do usuário
    produtos_recomendados = [
        produto
        for produto_id in historico_de_compras[usuario_id]
        for produto in produtos
        if produto.id == produto_id
    ]
    # Filtrar as recomendações com base nas preferências
    produtos_recomendados = [
        p for p in produtos_recomendados if p.categoria in preferencias.categorias
    ]  # Preferencias de categorias
    produtos_recomendados = [
        p
        for p in produtos_recomendados
        if any(tag in preferencias.tags for tag in p.tags)
    ]  # Preferencias de tags
    return produtos_recomendados
```

Dessa forma, armazenamos todas as rotas de usuários e produtos em seus respectivos arquivos.

### Criando o arquivo principal (`main.py`)

Agora, precisamos passar essa informação para o aplicativo. Como estruturado no `README.md`, precisamos criar um arquivo `main.py` para iniciar o FastAPI. Dentro da pasta `app`, vamos criar um arquivo chamado `main.py`. Como já colocamos o `__init__.py`, não precisamos criá-lo novamente.

Nesse momento, vamos recortar todo o código restante de `app.py`. Vamos usar o atalho `Ctrl + A` para selecionar todas as informações do arquivo `app.py`, `Ctrl + X` para recortar e `Ctrl + V` para colar no `main.py`.

Também podemos apagar as importações que não estão sendo utilizadas, como a importação do `APIRouter`, `HTTPException` e `BaseModel`, que só é usado nos modelos. Além disso, no `typing`, vamos apagar a importação de `List`, pois só usaremos a tipagem de `Dict`:

`main.py`:

```python
from typing import Dict
from fastapi import FastAPI

MENSAGEM_HOME: str = "Bem-vindo à API de Recomendação de Produtos"

# Criando o App
app = FastAPI()


# Iniciando o servidor
@app.get("/")
def home() -> Dict[str, str]:
    global MENSAGEM_HOME
    return {"mensagem": MENSAGEM_HOME}
```

Após a instância `app = FastAPI()`, precisamos indicar que essa instância já tem algumas rotas. Para passar as rotas armazenadas no `router` para o `app`, devemos usar o comando `app.include_router()`, passando os roteadores.

Para isso, no início do arquivo, precisamos importar `from app.routers import routers_produtos, routers_usuarios`. Assim, importamos os roteadores tanto de produtos quanto de usuários.

Em `app.include_router()`, vamos passar `routers_usuarios.router`. Logo abaixo, vamos fazer outro `app.include_router()` para incluir o `routers_produtos.router`. Lembrando que `router` é o nome padrão do roteador que estabelecemos nesses arquivos:

```python
from app.routers import routers_produtos, routers_usuarios

# código omitido...

app.include_router(routers_usuarios.router)
app.include_router(routers_produtos.router)
```

Por fim, podemos apagar o arquivo `app.py` com o atalho `Delete`, que estava no diretório principal, pois não precisamos mais dele.

### Subindo o servidor

Agora, podemos subir o servidor para verificar se está tudo correto. Para isso, usamos o servidor `uvicorn`, especificamos o caminho `app.main:app` onde está criada a instância do FastAPI (chamada `app`), e finalizamos com a flag `--reload`:

```bash
uvicorn app.main:app --reload
```

---

## Faça como eu fiz: nomenclatura, tipagem e organização

Abordamos a importância das convenções em Python, fundamentais para a consistência e legibilidade do código. Aprendemos que funções, variáveis e classes seguem convenções de nomenclatura diferentes e, para manter o código organizado, aplicamos as práticas recomendadas em cada caso.

Além disso, exploramos a adição de tipagem ao código. Como o projeto inicial não incluía tipagem, discutimos a importância de adicionar esses tipos para melhorar a clareza, a prevenção de erros e a eficiência na manutenção do código. Com isso, o código se torna mais explícito quanto aos tipos de dados esperados, facilitando a leitura e entendimento para toda a equipe.

Além disso, observamos que todas as funcionalidades do projeto estavam concentradas em um único arquivo, o que prejudica a organização e dificulta a manutenção. Dividimos essas funcionalidades em arquivos específicos, discutindo a importância de separar o código em módulos e arquivos para melhorar a escalabilidade e a estrutura geral do projeto.

Agora é a sua vez de praticar! Execute as tarefas realizadas nos vídeos, seguindo estes passos:

1. **Reorganize as nomenclaturas do projeto:** Aplique as convenções de acordo com o tipo de dado (funções, variáveis e classes), seguindo as diretrizes da PEP 8.
2. **Adicione tipagem:** Insira tipagem nas funções e variáveis para tornar o código mais explícito e robusto.
3. **Organize o código em arquivos:** Divida as funcionalidades do projeto em arquivos separados, garantindo uma estrutura mais limpa e de fácil manutenção.

---

## Melhorando a Formatação

Nós organizamos o projeto em módulos, por modelos, routers e principal, além de organizarmos a nomenclatura e tipagem de variáveis e funções. No entanto, precisamos nos concentrar na questão da formatação. Por exemplo: o espaçamento necessário em cada uma das variáveis ao defini-las, ou como organizar os `import`, entre outros aspectos. Todos esses pontos são abordados na PEP 8.

### Acessando a documentação da PEP 8

Consultando a [documentação da PEP 8](https://peps.python.org/pep-0008/), encontramos várias diretrizes sobre essas questões.

Por exemplo: ao clicarmos em "[Imports](https://peps.python.org/pep-0008/#imports)", que é o primeiro ponto do nosso projeto, identificamos que imports devem ser separados em linhas. Se for o import de um sistema completo, o correto é que cada um seja separado por linha, não por vírgulas. Além disso, deve haver um espaço após a vírgula antes de chamar outro import.

### Ajustando a separação das importações em `main.py`

No VS Code, os imports do arquivo `main.py` não importam uma biblioteca ou módulo completo, mas pontos específicos. Portanto, seguimos o padrão estabelecido, separando-os por linha. Porém, no terceiro import, precisamos adicionar um espaço antes de `routers_usuarios`.

`main.py`:

```python
from typing import Dict
from fastapi import FastAPI
from app.routers import routers_produtos, routers_usuarios
# código omitido
```

### Verificando a ordem de agrupamento das importações

De volta à documentação da PEP 8, há um ponto importante a ser considerado: a ordem de agrupamento das importações. A ordem correta é a seguinte:

1. Primeiro, as bibliotecas padrão do Python, como `import os` ou `typing`;
2. Depois, as importações de terceiros;
3. Por último, importações locais ou específicas de arquivos da própria aplicação.

No arquivo `main.py`, seguimos essa estrutura: primeiro, temos um import típico do Python, que é o `Dict` do `typing`; seguido de `FastAPI`; e, por último, a rota de um arquivo do próprio projeto. Já no arquivo `routers_produtos.py`, essa ordem ainda não é seguida, mas vamos organizá-la em breve:

`routers_produtos.py`:

```python
from fastapi import APIRouter, HTTPException
from typing import List, Dict
from app.models.models_produtos import (
    Produto,
    CriarProduto,
    HistoricoCompras,
    Preferencias,
)
from .routers_usuarios import usuarios
```

### Corrigindo formatações de variáveis e constantes em `main.py`

No arquivo `main.py`, podemos verificar alguns pontos interessantes sobre formatação.

Após os `import`, precisamos ajustar variáveis e constantes. Por exemplo: em `MENSAGEM_HOME`, há quatro espaçamentos antes do igual (`=`) e após o `str`, e nenhum espaçamento ao definir a constante. Além disso, a formatação dos comentários também é importante.

Na [seção de comentários da documentação](https://peps.python.org/pep-0008/#comments), são estabelecidas diretrizes sobre como e quando fazer comentários. Em "[Inline Comments](https://peps.python.org/pep-0008/#inline-comments)", há exemplos de como organizar variáveis. Devemos deixar um espaço antes e depois do igual, assim como antes e depois de qualquer outro operador:

```python
x = x + 1  # Compensate for border
```

Na constante `MENSAGEM_HOME`, precisamos deixar apenas um espaço após `str`, então vamos remover três espaços entre `str` e `=`. Feito isso, adicionaremos um espaço para separar o `=` da string.

`main.py`:

```python
# código omitido
MENSAGEM_HOME: str = "Bem-vindo à API de Recomendação de Produtos"
# código omitido
```

### Corrigindo formatações de comentários em `main.py`

Os comentários também precisam seguir uma estrutura, com espaçamento antes da mensagem começar. No VS Code, temos o espaçamento em `# Criando o App` e `# Iniciando o servidor`:

```python
# código omitido

# Criando o App
app = FastAPI()

app.include_router(routers_usuarios.router)
app.include_router(routers_produtos.router)


# Iniciando o servidor
@app.get("/")
def home() -> Dict[str, str]:
    global MENSAGEM_HOME
    return {"mensagem": MENSAGEM_HOME}
```

> **Lembre-se!** Devemos comentar no código somente quando for necessário. Comentários devem agregar valor ao projeto e ser explicativos. Assim, evitamos comentários óbvios ou sem sentido.

Além disso, há diferentes tipos de comentários e devemos escolher um padrão. Por exemplo: se usarmos aspas simples triplas para comentários em bloco, devemos manter essa estrutura em todo o projeto, evitando misturar com aspas duplas triplas. A escolha depende de nós ou de alguma circunstância definida, mas é importante padronizar o uso de aspas simples ou duplas.

### Ajustando a indentação do código

Por último, há outras questões de formatação, como a indentação. Na seção "[Indentation](https://peps.python.org/pep-0008/#indentation)", é recomendado usar quatro espaços para iniciar uma nova linha e indentar por nível.

Embora seja possível usar `Tab`, a PEP 8 recomenda espaços. No entanto, se usarmos `Tab`, devemos manter a consistência em todo o projeto.

No VS Code, ao apagarmos a indentação da variável `global MENSAGEM_HOME`, por exemplo, notamos que ela foi feita com `Tab`. Podemos substituir por quatro espaços para manter a indentação:

```python
# código omitido
@app.get("/")
def home() -> Dict[str, str]:
    global MENSAGEM_HOME
    return {"mensagem": MENSAGEM_HOME}
```

Conforme dito anteriormente, se todo o projeto foi construído com `Tab`, devemos continuar usando `Tab` para manter a padronização.

---

## Preparando o ambiente: Black Formatter

Nesta aula, vamos explorar o uso do **Black Formatter**, uma ferramenta essencial para garantir que nosso código Python siga padrões de formatação consistentes.

O Black é conhecido por sua capacidade de otimizar e automatizar o processo de formatação, permitindo que você se concentre no desenvolvimento de funcionalidades sem se preocupar com detalhes de estilo.

Ao utilizar o Black, você pode transformar rapidamente seu código para que ele atenda às melhores práticas de legibilidade e organização, resultando em um código mais limpo e fácil de manter. Isso é especialmente útil em projetos colaborativos, onde manter um padrão de formatação uniforme é fundamental para a eficácia da equipe.

### Download da Extensão no VS Code

Para aproveitar ao máximo o Black Formatter, é recomendável instalar a extensão correspondente no Visual Studio Code (VS Code). Siga estas etapas para realizar a instalação:

1. Abra o VS Code.
2. Vá para a aba de extensões clicando no ícone de quadrados no lado esquerdo ou pressionando `Ctrl + Shift + X`.
3. Na barra de pesquisa, digite `"Black Formatter"`.
4. Clique em **"Instalar"** na extensão Black para Python.

Se preferir, você pode baixar a extensão diretamente pelo link: [Black Formatter - Visual Studio Code Marketplace](https://marketplace.visualstudio.com/items?itemName=ms-python.black-formatter).

### Instalando a Biblioteca

Caso você esteja utilizando outra IDE ou não queira trabalhar com a extensão no VS Code, você pode adicionar a [biblioteca Black](https://pypi.org/project/black/) ao seu ambiente de desenvolvimento. Você pode fazer isso executando o seguinte comando no terminal:

```bash
pip install black
```

Com a biblioteca instalada, você terá acesso a todas as funcionalidades do Black diretamente no seu projeto, basta seguir o passo a passo da [Documentação Oficial](https://black.readthedocs.io/en/stable/).

Durante a aula, utilizaremos a extensão do VS Code para realizar o procedimento de formatação.

---

## Trabalhando com Black Formatter

Adicionamos algumas formatações no projeto, focando, por exemplo, em espaçamento, indentação, estruturação de `import`, entre outros detalhes variados para aprendermos e decorarmos sempre.

Por exemplo: se adicionarmos dois espaçamentos entre os parênteses de `app.include_router(routers_usuarios.router)` por questão de boas práticas, isso estaria incorreto:

`main.py`:

```python
# código omitido
app.include_router(  routers_usuarios.router  )
app.include_router(routers_produtos.router)
# código omitido
```

Imagine se fizermos isso ao longo de todo o código e for necessário apagar esses espaços manualmente toda vez. Para facilitar o processo, assim como é feito com muitas coisas em Python, podemos usar uma biblioteca que automatiza esse processo de formatação.

### Instalando a extensão Black Formatter

No VS Code, especificamente, a extensão se chama **Black Formatter**. Podemos pesquisar na aba de extensões à esquerda, onde instalaremos a extensão da Microsoft (`Black Formatter`), que realiza o processo de formatação de forma automatizada.

### Utilizando a extensão Black Formatter no arquivo `main.py`

Para utilizar a extensão, vamos voltar ao arquivo `main.py`.

> **Importante!** A extensão está disponibilizada na atividade *Preparando o ambiente*. Lembre-se de reiniciar o VS Code caso tenha acabado de instalá-la para garantir que ela seja carregada corretamente.

Clicaremos sobre a tela com o botão direito e selecionaremos **"Formatar Documento Com…"**. Ao fazer isso, surge um menu no canto superior da tela, onde podemos escolher entre as opções **"Black Formatter"** ou **"Configurar Formatador Padrão…"**. Vamos selecionar **"Black Formatter"**.

Feito isso, a ferramenta formata a indentação e a organização, removendo espaços desnecessários. Podemos apagar comentários, adicionar espaços, repetir o processo de formatação (`Formatar Documento Com… > Black Formatter`), e o Black Formatter corrigirá novamente o espaçamento:

`main.py`:

```python
from typing import Dict
from fastapi import FastAPI
from app.routers import routers_produtos, routers_usuarios

MENSAGEM_HOME: str = "Bem-vindo à API de Recomendação de Produtos"

# Criando o App
app = FastAPI()

app.include_router(routers_usuarios.router)
app.include_router(routers_produtos.router)


# Iniciando o servidor
@app.get("/")
def home() -> Dict[str, str]:
    global MENSAGEM_HOME
    return {"mensagem": MENSAGEM_HOME}
```

### Formatando o arquivo `routers_produtos.py`

Podemos aplicar esse processo em todos os arquivos estabelecidos. Em `routers_produtos.py`, por exemplo, clicamos com o botão direito, escolhemos `Formatar Documento Com… > Black Formatter`, e ele realiza toda a formatação, incluindo quebras de linha:

`routers_produtos.py`:

```python
from fastapi import APIRouter, HTTPException
from typing import List, Dict
from app.models.models_produtos import (
    Produto,
    CriarProduto,
    HistoricoCompras,
    Preferencias,
)
from .routers_usuarios import usuarios

router = APIRouter()

produtos: List[Produto] = []
contador_produto: int = 1

# Histórico de compras em memória
historico_de_compras: Dict[int, List[int]] = {}


# Rota para cadastrar produtos
@router.post("/produtos/", response_model=Produto)
def criar_produto(produto: CriarProduto) -> Produto:
    # código omitido
```

No entanto, a organização das importações não é feita automaticamente, pois a ordem não é obrigatória, mas sim uma convenção. Sendo assim, precisamos alterá-la manualmente.

> **Observação:** ao criar um novo código, é importante realizar essa formatação para evitar correções manuais frequentes.

### Reorganizando as importações em `routers_produtos.py`

Devemos seguir padrões estabelecidos como boas práticas, como a ordenação das importações.

Por exemplo: o `import` de `typing`, que está na segunda linha do código, pode ser recortado com o atalho `Ctrl + X` e movido para a primeira linha. A ordem correta seria `typing`, `fastapi`, seguido por `app.models.models_produtos` e `.routers_usuarios`, que são locais:

```python
from typing import List, Dict
from fastapi import APIRouter, HTTPException
from app.models.models_produtos import (
    Produto,
    CriarProduto,
    HistoricoCompras,
    Preferencias,
)
from .routers_usuarios import usuarios
# código omitido
```

### Formatando o arquivo `routers_usuarios.py`

Podemos aplicar o mesmo processo ao arquivo `routers_usuarios.py`, clicando com o botão direito e selecionando `Formatar Documento Com… > Black Formatter`. Assim, ajustamos a indentação.

Além disso, vamos alterar a ordem do `typing`, colocando-o em primeiro lugar. Por fim, podemos formatar novamente para verificar se as alterações estão corretas e com as separações adequadas:

`routers_usuarios.py`:

```python
from typing import List
from fastapi import APIRouter
from app.models.models_usuarios import Usuario

router = APIRouter()

usuarios: List[Usuario] = []
contador_usuario: int = 1


@router.post("/usuarios/", response_model=Usuario)
def criar_usuario(nome: str) -> Usuario:
    """
    Cria um novo usuário.

    Args:
        nome (str): O nome do usuário a ser criado.

    Returns:
        Usuario: O objeto do usuário recém-criado com um ID gerado.
    """
    global contador_usuario
    novo_usuario = Usuario(id=contador_usuario, nome=nome)
    usuarios.append(novo_usuario)
    contador_usuario += 1
    return novo_usuario


# código omitido
```

### Formatando o arquivo `models_usuarios.py`

Após formatar os routers, podemos formatar os modelos. No explorador à esquerda, vamos acessar o arquivo `models_usuarios.py`, clicar com o botão direito e formatar com o Black Formatter:

`models_usuarios.py`:

```python
from pydantic import BaseModel


# Modelo base para um usuário
class Usuario(BaseModel):
    id: int
    nome: str
```

Nesse caso, não houve muitas alterações, pois o projeto já estava bem organizado.

### Formatando o arquivo `models_produtos.py`

Repetiremos o processo em `models_produtos.py`, onde algumas indentações serão ajustadas.

A PEP 8 determina que todo arquivo Python termine com uma linha em branco para evitar problemas de carregamento. Além disso, o `import` de `typing` deve estar em primeiro lugar. Usaremos `Ctrl + X` para recortar e mover para o primeiro lugar.

Ao final, podemos formatar novamente para garantir que tudo está correto:

`models_produtos.py`:

```python
from typing import List
from pydantic import BaseModel


# Modelo base para produto
class ProdutoBase(BaseModel):
    nome: str
    categoria: str
    tags: List[str]


# Modelo para criar um produto
class CriarProduto(ProdutoBase):
    pass


# Modelo de produto com ID
class Produto(ProdutoBase):
    id: int


# Modelo para histórico de compras do usuário
class HistoricoCompras(BaseModel):
    produtos_ids: List[int]


# Modelo para preferências do usuário
class Preferencias(BaseModel):
    categorias: List[str] | None = None
    tags: List[str] | None = None
```

### Conclusão

Dessa forma, conseguimos formatar o projeto mais facilmente. É uma boa prática formatar o projeto ao criá-lo. Com o tempo e a prática, entenderemos que certos pontos devem ser organizados, como espaçamento entre variáveis e operadores, ou não colocar espaços entre parênteses.

A ordem das importações também é importante, conforme dito anteriormente. Porém, para não nos preocuparmos com isso durante o desenvolvimento, é interessante automatizar o processo.

Caso você não tenha o VS Code, é possível acessar uma biblioteca própria do formatador [Black Formatter Python](https://pypi.org/project/black/). Essa biblioteca realiza o mesmo processo que a extensão; basta instalá-la. No tutorial de instalação e uso da documentação, é informado que podemos usar os comandos `python -m black` ou `black` para indicar o arquivo ou diretório a ser formatado.

De volta ao VS Code, observamos um novo ponto de atenção: os comentários. Eles devem ser necessários e pertinentes, contendo somente informações importantes.

---

## Adicionando Docstrings

Aplicamos as formatações do projeto tanto de forma manual quanto de forma automatizada com o Black Formatter, e percebemos que há comentários pertinentes ao nosso projeto.

No entanto, comentários não são a melhor forma de documentar um projeto, pois, muitas vezes, eles não são eficientes e podem atrapalhar mais do que ajudar o processo. Além disso, quando se trata de funções, precisamos formatar e documentar de uma forma mais específica.

### O que são docstrings?

Acessando, por exemplo, o arquivo `README.md`, temos a documentação completa, explicando como o projeto funciona, quais são as rotas, que tecnologias são utilizadas no projeto, e assim por diante.

Por ser um projeto em código aberto, ou seja, que será disponibilizado para outras pessoas, ele precisa ter uma documentação que explique seu funcionamento, e comentários não são a melhor forma de fazer isso; em vez disso, utilizamos **docstrings**.

As docstrings são um modo de comentar em que aplicamos um comentário em bloco abaixo da função. Para o nosso projeto, aplicaremos docstrings nos routers, tanto de produtos (`routers_produtos.py`) quanto de usuários (`routers_usuarios.py`).

### Como funcionam as docstrings?

Em `routers_usuarios.py`, encontramos duas funções, cada uma equivalente à sua própria rota. Ao passar o cursor sobre `criar_usuario()`, é indicado que se trata de uma função `def criar_usuario()`, mostrando qual parâmetro recebe (`nome`) e o que retorna (`Usuario`).

`routers_usuarios.py`:

```python
# código omitido
# Rota para cadastrar usuários
@router.post("/usuarios/", response_model=Usuario)
def criar_usuario(nome: str) -> Usuario:
    global contador_usuario
    novo_usuario = Usuario(id=contador_usuario, nome=nome)
    usuarios.append(novo_usuario)
    contador_usuario += 1
    return novo_usuario
# código omitido
```

Note que essa função é determinada e informada por um comentário que indica `"Rota para cadastrar usuários"`. Esse comentário é genérico, mas está presente para indicar o funcionamento.

Para aplicar uma docstring, vamos abrir e fechar três aspas duplas logo após a criação da função.

> **Lembre-se!** Se escolhermos abrir com três aspas simples, devemos continuar com três aspas simples ao longo de todo o projeto. Da mesma forma, seguimos o padrão com três aspas duplas.

Feito isso, entre as aspas, vamos comentar `"oi"`, por exemplo. Agora, ao passar o cursor novamente sobre a função `criar_usuario()`, a mensagem `"oi"` aparece logo abaixo dela:

```python
# código omitido
# Rota para cadastrar usuários
@router.post("/usuarios/", response_model=Usuario)
def criar_usuario(nome: str) -> Usuario:
    """oi"""
    global contador_usuario
    novo_usuario = Usuario(id=contador_usuario, nome=nome)
    usuarios.append(novo_usuario)
    contador_usuario += 1
    return novo_usuario
# código omitido
```

A docstring explica a função entre aspas para indicar qual é o processo e o funcionamento dela, principalmente se for uma função que realiza várias tarefas diferentes.

### Como criar uma docstring importante?

Para criar uma docstring importante, que realmente faça sentido, devemos aplicar certas informações. Nesse caso, podemos mover o comentário para a docstring e apagar a hashtag, ficando `"""Rota para cadastrar usuários"""`. Ao passar o cursor sobre a função, esse texto é exibido:

```python
# código omitido
@router.post("/usuarios/", response_model=Usuario)
def criar_usuario(nome: str) -> Usuario:
    """Rota para cadastrar usuários"""
    global contador_usuario
    novo_usuario = Usuario(id=contador_usuario, nome=nome)
    usuarios.append(novo_usuario)
    contador_usuario += 1
    return novo_usuario
# código omitido
```

No entanto, em vez de colocar apenas a informação óbvia de que é uma rota para cadastrar pessoas usuárias, devemos passar informações adicionais, apenas corrigindo a indentação:

```python
# código omitido
@router.post("/usuarios/", response_model=Usuario)
def criar_usuario(nome: str) -> Usuario:
    """
    Cria um novo usuário.

    Args:
        nome (str): O nome do usuário a ser criado.

    Returns:
        Usuario: O objeto do usuário recém-criado com um ID gerado.
    """
    global contador_usuario
    novo_usuario = Usuario(id=contador_usuario, nome=nome)
    usuarios.append(novo_usuario)
    contador_usuario += 1
    return novo_usuario
# código omitido
```

Na docstring, primeiro passamos a informação sobre o que a função faz, que é criar uma nova pessoa usuária. Depois, indicamos o que ela recebe, como o `nome`, que precisa ser uma string (`str`) e será o nome da pessoa usuária a ser criada. O retorno da função é o `Usuario`, objeto da pessoa usuária recém-criada com ID gerado. Essas informações devem estar de acordo com as funções definidas.

> **Observação:** se criarmos mais variáveis, podemos adicioná-las à docstring, desde que fiquem diretas e explicativas a respeito da ação que o elemento realiza.

Além disso, vamos adicionar a docstring para `listar_usuarios()` logo abaixo da criação da função:

```python
# código omitido
@router.get("/usuarios/", response_model=List[Usuario])
def listar_usuarios() -> List[Usuario]:
    """
    Lista todos os usuários cadastrados.

    Returns:
        List[Usuario]: Uma lista de objetos de usuários cadastrados.
    """
    return usuarios
```

Nesse caso, a função lista todas as pessoas usuárias cadastradas, e o retorno será uma lista de objetos de pessoas usuárias cadastradas. Ao passar o cursor sobre a função, isso é exibido.

### Aplicando docstrings em `routers_produtos.py`

Faremos o mesmo processo em `routers_produtos.py`. Para `criar_produto()`, adicionaremos uma docstring que contém `"Cria um novo produto."`, os argumentos e os retornos da função:

`routers_produtos.py`:

```python
# código omitido
@router.post("/produtos/", response_model=Produto)
def criar_produto(produto: CriarProduto) -> Produto:
    """
    Cria um novo produto.

    Args:
        produto (CriarProduto): O objeto contendo os dados do produto a ser criado.

    Returns:
        Produto: O objeto do produto recém-criado com um ID gerado.
    """
    global contador_produto
    novo_produto = Produto(id=contador_produto, **produto.model_dump())
    produtos.append(novo_produto)
    contador_produto += 1
    return novo_produto
# código omitido
```

Para a função `listar_produtos()`, adicionaremos uma docstring diferente:

```python
# código omitido
@router.get("/produtos/", response_model=List[Produto])
def listar_produtos() -> List[Produto]:
    """
    Lista todos os produtos cadastrados.

    Returns:
        List[Produto]: Uma lista de objetos de produtos cadastrados.
    """
    return produtos
# código omitido
```

Por fim, adicionaremos as docstrings de `adicionar_historico_compras()` e `recomendar_produtos()`:

```python
# código omitido
@router.post("/historico_compras/{usuario_id}")
def adicionar_historico_compras(
    usuario_id: int, compras: HistoricoCompras
) -> Dict[str, str]:
    """
    Adiciona ou atualiza o histórico de compras de um usuário.

    Args:
        usuario_id (int): O ID do usuário para o qual o histórico de compras será atualizado.
        compras (HistoricoCompras): O objeto contendo os IDs dos produtos comprados.

    Returns:
        dict: Mensagem indicando que o histórico de compras foi atualizado.
    """
    if usuario_id not in [usuario.id for usuario in usuarios]:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    historico_de_compras[usuario_id] = compras.produtos_ids
    return {"mensagem": "Histórico de compras atualizado"}


@router.post("/recomendacoes/{usuario_id}", response_model=List[Produto])
def recomendar_produtos(
    usuario_id: int, preferencias: Preferencias
) -> List[Produto]:
    """
    Recomenda produtos com base no histórico de compras e preferências do usuário.

    Args:
        usuario_id (int): O ID do usuário para o qual as recomendações serão feitas.
        preferencias (Preferencias): O objeto contendo as preferências do usuário, como categorias e tags.

    Raises:
        HTTPException: Se o histórico de compras não for encontrado para o usuário.

    Returns:
        List[Produto]: Uma lista de produtos recomendados com base no histórico de compras e preferências.
    """
    if usuario_id not in historico_de_compras:
        raise HTTPException(
            status_code=404, detail="Histórico de compras não encontrado"
        )
# código omitido
```

Observe que tanto a função `recomendar_produtos()` quanto a `adicionar_historico_compras()` possuem um `raise HTTPException()`. Essas informações podem ser passadas para uma docstring. Na função `recomendar_produtos()`, por exemplo, indicamos que haverá um `raise HTTPException()`, caso o histórico de compras não seja encontrado para a pessoa usuária.

> **Observação:** se você trabalha em uma empresa com documentação bem estabelecida, não é uma boa prática colocar muitas docstrings. Elas são mais úteis em códigos abertos ou bibliotecas. Algumas bibliotecas disponibilizam docstrings nas funções para evitar a necessidade de uma documentação externa detalhada para explicar o código.

### Conclusão

O uso de docstrings é relativo ao local e ao projeto em que trabalhamos. Nesse caso específico, não houve necessidade de aplicar docstrings detalhadas para os modelos, mas optamos por adicionar para as rotas, indicando o que cada uma faz. Se o projeto já estivesse bem documentado no arquivo `README.md`, não precisaríamos aplicar essas docstrings.

Agora que aplicamos a documentação no nosso projeto, podemos trabalhar a questão de tratamento de erros, como o `HTTPException`. Este será o próximo ponto a ser melhorado no projeto!

---

## Faça como eu fiz: formatação e Docstrings

Abordamos a importância de manter uma formatação consistente no código Python, essencial para a legibilidade e manutenção do projeto, exploramos as principais questões de boas práticas e organizamos a formatação de acordo com o padrão PEP 8.

Além disso, identificamos que formatar o código manualmente, especialmente em projetos maiores, é um processo trabalhoso e sujeito a erros. Por isso, discutimos o uso de ferramentas e extensões automatizadas, como o Black Formatter, que facilitam e agilizam o processo, garantindo que todo o código siga as mesmas diretrizes de formatação com apenas um comando.

Para melhorar ainda mais a documentação e clareza do projeto, adicionamos docstrings em funções e classes, incluindo descrições e explicações dos parâmetros e retornos. Isso facilita o entendimento do código e melhora a colaboração, pois cada funcionalidade está detalhada de forma acessível.

Agora é a sua vez de praticar! Execute as tarefas mostradas nos vídeos, seguindo estes passos:

1. **Aplique a Formatação do Código:** Utilize uma ferramenta de formatação automática, como o Black Formatter, para garantir que todo o código siga as diretrizes recomendadas.
2. **Implemente docstrings nas Funções e Classes:** Adicione descrições às funções e classes para documentar o funcionamento e os parâmetros de cada uma.
3. **Organize o Código Consistentemente:** Aplique as convenções da PEP 8 e utilize a extensão de formatação para manter um padrão de formatação em todos os arquivos do projeto.

---

## Tratamento de erros

Adicionamos certos pontos, como docstrings e uma formatação mais adequada para o nosso projeto. Ele está bem estruturado agora, dividido em módulos, de acordo com suas estruturas de dados. Podemos partir para um ponto importante a ser considerado, que é o tratamento de erros.

Se observarmos a rota de adicionar histórico de compras no arquivo `routers_produtos.py`, visualizamos que há um tratamento de erro com o `raise HTTPException`:

`routers_produtos.py`:

```python
# código omitido
@router.post("/historico_compras/{usuario_id}")
def adicionar_historico_compras(
    usuario_id: int, compras: HistoricoCompras
) -> Dict[str, str]:
    """
    Adiciona ou atualiza o histórico de compras de um usuário.

    Args:
        usuario_id (int): O ID do usuário para o qual o histórico de compras será atualizado.
        compras (HistoricoCompras): O objeto contendo os IDs dos produtos comprados.

    Returns:
        dict: Mensagem indicando que o histórico de compras foi atualizado.
    """
    if usuario_id not in [usuario.id for usuario in usuarios]:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    historico_de_compras[usuario_id] = compras.produtos_ids
    return {"mensagem": "Histórico de compras atualizado"}
# código omitido
```

O que acontece nesse caso é que, se o `usuario_id` (ou seja, o ID do usuário) não for encontrado, um erro de `HTTPException` é levantado com o status code `404`, indicando que o usuário não foi encontrado. Isso impede o funcionamento correto do projeto, pois não seria possível adicionar o histórico de compras de um usuário que não existe.

Também encontramos o `raise HTTPException` nas recomendações. Se o `usuario_id` existir, mas o usuário não tiver um histórico de compras, será levantada uma `HTTPException` com status code `404`, indicando que o histórico de compras não foi encontrado.

Esse tratamento de erro é adequado para o nosso projeto, pois impede seu funcionamento caso não haja histórico de compras, o que tornaria impossível fazer recomendações de produtos.

É preciso saber onde e quando implementar esse tipo de tratamento de erro.

### Usando o `try-except`

Um outro tratamento possível é o `try-except`, que tenta executar um bloco de código e, caso não consiga, levanta um erro específico. Para isso, colocamos um `try` antes de todo o processo, selecionando desde o `if usuario_id` até o `return produtos_recomendados` e indentamos o código com `Tab`:

`routers_produtos.py`:

```python
# código omitido
    try:
        if usuario_id not in historico_de_compras:
            raise HTTPException(
                status_code=404, detail="Histórico de compras não encontrado"
            )
        produtos_recomendados = []
        # Buscar produtos com base no histórico de compras do usuário
        produtos_recomendados = [
            produto
            for produto_id in historico_de_compras[usuario_id]
            for produto in produtos
            if produto.id == produto_id
        ]
        # Filtrar as recomendações com base nas preferências
        produtos_recomendados = [
            p for p in produtos_recomendados if p.categoria in preferencias.categorias
        ]  # Preferencias de categorias
        produtos_recomendados = [
            p
            for p in produtos_recomendados
            if any(tag in preferencias.tags for tag in p.tags)
        ]  # Preferencias de tags
        return produtos_recomendados
```

Abaixo desse bloco `try`, colocamos um `except ValueError as e:`, levantando um `raise HTTPException()` com `status_code=404` e detalhando com `detail=str(e)`:

```python
# código omitido
        return produtos_recomendados
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
```

Em casos de parâmetros, não precisamos separar o operador `=`.

Podemos adicionar diversas outras exceções, como `ValueError`, erro de servidor ou erro de entrada de dados incorreta. Para isso, incluímos outro bloco `except Exception as e:`, levantando um `raise HTTPException` com `status_code=500` e detalhando com a mensagem `"erro não identificado"`.

### Boas práticas de tratamento de erros

No entanto, se precisarmos de muitos tratamentos de erro, nosso projeto precisará ser aprimorado. Em vez de permitir que a pessoa usuária envie informações incorretas, devemos criar um processo de validação para garantir que as informações fornecidas estejam corretas.

O uso de tratamento de erros deve ser reservado para situações em que o erro realmente cause um impedimento no funcionamento do projeto. Por exemplo, se a pessoa usuária não tiver um histórico, devemos informar que não é possível recomendar produtos sem essa informação.

O uso de `raise HTTPException` é adequado para esse tipo de situação. No entanto, utilizar `try-except` com vários erros aleatórios não é uma boa prática. A prática recomendada é usar `try-except` quando o erro vier de uma aplicação externa, fora do nosso controle, como uma API externa que deixou de funcionar.

A regra é clara: se precisarmos de muitos tratamentos de erro, nosso código precisa ser aprimorado, em vez de tentar corrigir a situação apenas capturando exceções.

---

## Utilizando List Comprehensions

Anteriormente, abordamos o tratamento de erros e, a seguir, podemos analisar a questão da **list comprehension** ("compreensão de listas"). Este conceito envolve o uso das estruturas `for` e `if` dentro de uma lista gerada em uma única linha de código. No entanto, é importante observar que, ao trabalhar com essas listas, algumas delas acabaram sendo fragmentadas.

### Entendendo a limitação de caracteres (PEP 8)

Inicialmente, as listas estavam em uma única linha, mas foram quebradas. Esse padrão também pode ser observado em outras formatações do arquivo `routers_produtos.py`:

```python
# código omitido
# Buscar produtos com base no histórico de compras do usuário
produtos_recomendados = [
    produto
    for produto_id in historico_de_compras[usuario_id]
    for produto in produtos
    if produto.id == produto_id
]
# Filtrar as recomendações com base nas preferências
produtos_recomendados = [
    p for p in produtos_recomendados if p.categoria in preferencias.categorias
]  # Preferencias de categorias
produtos_recomendados = [
    p
    for p in produtos_recomendados
    if any(tag in preferencias.tags for tag in p.tags)
]  # Preferencias de tags
return produtos_recomendados
# código omitido
```

Esse processo também ocorreu no início da página, quando realizamos o `import`:

```python
# código omitido
from typing import List, Dict
from fastapi import APIRouter, HTTPException
from app.models.models_produtos import (
    Produto,
    CriarProduto,
    HistoricoCompras,
    Preferencias,
)
from .routers_usuarios import usuarios
# código omitido
```

Isso aconteceu devido à recomendação da PEP 8, que estabelece um limite de **79 caracteres por linha**. Podemos observar isso voltando à [documentação](https://peps.python.org/pep-0008/#maximum-line-length) na seção **"Maximum Line Length"** ("Comprimento máximo da linha").

Esse limite é uma boa prática para melhorar a legibilidade e a organização do código, evitando linhas excessivamente longas que exigem rolagem horizontal no editor, como observamos no VS Code.

Ao criarmos as list comprehensions dentro da recomendação de produtos, elas estavam em uma única linha que ultrapassava o limite de caracteres. Por esse motivo, ao formatar o código com o Black Formatter, as linhas foram quebradas para se ajustarem ao limite de 79 caracteres, garantindo maior organização.

De acordo com a documentação PEP 8, na seção **"Should a Line Break Before or After a Binary Operator?"**, é recomendado quebrar a linha **antes** do operador, como `+`, `=`, `for`, `if`, entre outros.

### Analisando o código no VS Code

No VS Code, ao visualizarmos o projeto, observamos que, por exemplo, um produto é seguido por um `for`, e a linha é quebrada antes do `for` e do `if`. Isso permite que o operador inicie a segunda linha.

Quando realizamos a formatação manual, é possível verificar a quantidade de caracteres em uma linha selecionando uma variável ou a linha inteira. No VS Code, ao selecionar `produtos_recomendados = []`, a quantidade de caracteres selecionados é exibida na parte inferior da página (26 caracteres). Da mesma forma, `for produto_id in historico_de_compras[usuario_id]` tem 50 caracteres, e `p for p in produtos_recomendados if p.categoria in preferencias.categorias` tem 74 caracteres.

### Limitação de caracteres e boa prática

Por padronização, utilizamos um máximo de **79 caracteres por linha**. Para comentários e docstrings, recomenda-se limitar a **72 caracteres por linha**, embora isso possa variar dependendo do projeto e do contexto, como requisitos específicos de uma empresa.

Embora a PEP 8 não estabeleça um limite fixo para o número de linhas de um arquivo, caso a empresa defina um limite, como 180 linhas, devemos ajustar o projeto para atender a essa especificação.

### Entendendo a list comprehension

Agora que entendemos esse ponto, podemos passar para a compreensão de listas (*list comprehension*). É importante saber quando utilizá-las e por que estamos adotando este formato neste momento. Observamos que todas as compreensões de lista estão sendo utilizadas para filtrar e salvar produtos recomendados.

Tradicionalmente, poderíamos usar vários blocos `for` e `if`, mas optamos por aplicar o *inline*, ou seja, o `for` e o `if` diretamente na mesma linha.

A boa prática é garantir coesão e clareza no projeto. Se a ação dentro da list comprehension for simples e fácil de entender, podemos utilizá-la. No entanto, se a funcionalidade for mais complexa, é recomendado optar por blocos tradicionais.

### Analisando a list comprehension no código

Analisaremos o que cada list comprehension está fazendo para avaliar se é adequado mantê-las nesse formato. Por exemplo, no primeiro caso, estamos filtrando produtos com base no histórico da pessoa usuária:

```python
# código omitido
# Buscar produtos com base no histórico de compras do usuário
produtos_recomendados = [
    produto
    for produto_id in historico_de_compras[usuario_id]
    for produto in produtos
    if produto.id == produto_id
]
# código omitido
```

Para cada `produto_id` presente no histórico, verificamos na lista de produtos e, caso o `produto_id` corresponda ao `id` do produto, ele é adicionado aos produtos recomendados. Como essa lógica é simples e clara, é uma boa prática utilizarmos list comprehension nesse caso!

No segundo caso, filtramos recomendações com base nas preferências da pessoa usuária:

```python
# código omitido
# Filtrar as recomendações com base nas preferências
produtos_recomendados = [
    p for p in produtos_recomendados if p.categoria in preferencias.categorias
]  # Preferencias de categorias
produtos_recomendados = [
    p
    for p in produtos_recomendados
    if any(tag in preferencias.tags for tag in p.tags)
]  # Preferencias de tags
return produtos_recomendados
# código omitido
```

Para cada produto em `produtos_recomendados`, se a categoria estiver nas preferências, o produto (`p`) é mantido na lista. Essa abordagem é uma boa prática, pois a lógica é simples e direta. No entanto, no terceiro caso, que trata das preferências de tags, a situação já se torna mais complexa.

Para cada produto dentro de `produtos_recomendados`, verificamos se qualquer tag nas preferências corresponde a uma tag do produto. Caso positivo, o produto é adicionado aos produtos recomendados. Como essa lógica é mais específica e envolve uma comparação mais elaborada, não é uma boa prática utilizar list comprehension nesse caso. O ideal é substituir essa implementação por blocos tradicionais de `for` e `if`, que tornam o código mais legível e fácil de entender.

### Alterando para blocos tradicionais

Para realizar a alteração, começamos mudando o nome da variável para filtrar por categorias. Em vez de utilizarmos `produtos_recomendados`, passamos a adotar `produtos_recomendados_categorias`. Além disso, alteramos a variável `p` para `produto`, pois `p` não é uma nomeação adequada. A nomenclatura das variáveis precisa ser clara e compreensível, facilitando a leitura e o entendimento do código:

```python
# código omitido
# Filtrar as recomendações com base nas preferências
produtos_recomendados_categorias = [
    produto
    for produto in produtos_recomendados
    if produto.categoria in preferencias.categorias
]  # Preferencias de categorias
# código omitido
```

Agora, alteramos o processo para um bloco. Criamos a variável `produtos_recomendados_filtrados` após `"Preferencias de categorias"` para indicar que esses produtos já terão o filtro de categoria e tag. Esse filtro de tag partirá a partir do filtro de categoria.

Portanto, para cada `produto` dentro de `produtos_recomendados_categorias` e para cada `tag` dentro de `produto.tags`, se `tag` estiver em `preferencias.tags`, adicionamos o produto a `produtos_recomendados_filtrados` com `.append(produto)`.

Dado que desejamos que, para qualquer tag que a pessoa usuária inseriu como preferência, o sistema já insira o produto, quebramos o laço com `break` e continuamos o processo. No final, retornamos `produtos_recomendados_filtrados` em vez de `produtos_recomendados`:

```python
# código omitido
produtos_recomendados_filtrados = []
for produto in produtos_recomendados_categorias:
    for tag in produto.tags:
        if tag in preferencias.tags:
            produtos_recomendados_filtrados.append(produto)
            break

return produtos_recomendados_filtrados
```

Com isso, temos os `produtos_recomendados_filtrados` pelo histórico, categoria e, por fim, por tag. Como o filtro por tag se mostrou mais complexo, optamos por usar o método tradicional com blocos de `for` e `if`.
