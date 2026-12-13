<p align="center">
  <img src="assets/logo.svg" alt="Logo do ARA 353" width="180">
</p>

<h1 align="center">ARA 353 — Teoria de Morse em JavaScript</h1>

<p align="center"><em>"A topologia, ponto crítico a ponto crítico."</em></p>

<p align="center">
  <img src="assets/print.png" alt="Terminal executando o demo do ARA 353" width="820">
</p>

<p align="center">
  <img src="assets/demo.gif" alt="Animação do demo do ARA 353" width="820">
</p>

Agente de **teoria de Morse** da família ARA, de **allyxzs**, escrito
em **JavaScript** (Node 20+) com **zero dependências** — sem
`node_modules`, só a biblioteca padrão do Node e um harness de
testes próprio.

A teoria de Morse lê a topologia de uma variedade a partir dos
pontos críticos de uma função suave: cada mínimo, sela e máximo
conta como uma "alça" é colada ao conjunto de subnível
`{f <= a}` quando `a` cruza o valor crítico. Daí nascem as
desigualdades de Morse, que ligam o número de pontos críticos de
cada índice aos números de Betti — e, somando com sinais
alternados, a característica de Euler.

## O que ele calcula

- **Pontos críticos e índice de Morse**: Newton para `grad f = 0`,
  Hessiana e seus autovalores (fórmula fechada 2x2, método de
  Jacobi 3x3). Mínimo `x²+y²` índice 0, sela `x²-y²` índice 1,
  máximo `-x²-y²` índice 2 — e a sela do macaco `x³-3xy²`,
  **degenerada** (Hessiana nula), fora das hipóteses de Morse.
- **Poço duplo** `(x²-1)²+y²`: dois mínimos `(±1,0)` e a sela na
  origem, com os conjuntos de subnível mudando de topologia —
  0 componentes abaixo de 0, **2 componentes** entre 0 e 1, e
  **1 componente** acima do valor da sela (contagem por grade
  determinística + BFS).
- **Função altura nas superfícies**: esfera S² (críticos 1, 0, 1),
  toro T² (1, 2, 1), superfície de gênero g (1, 2g, 1) e RP² com
  coeficientes em Z/2 (1, 1, 1).
- **Desigualdades de Morse**: `c_k >= b_k` e as somas alternadas
  parciais, com igualdade total na característica de Euler;
  polinômios `M(t) = Σ c_k t^k` e `P(t) = Σ b_k t^k` satisfazendo
  `M(t) - P(t) = (1+t)Q(t)` com `Q` de coeficientes `>= 0` —
  inclusive num exemplo não perfeito, com um par extra
  mínimo+sela (`Q = [1]`).
- **Característica de Euler**: `χ = Σ (-1)^k c_k = Σ (-1)^k b_k`;
  esfera 2, toro 0, gênero g: `2 - 2g`.
- **Fluxo do gradiente** (descida, RK4): trajetórias convergindo
  ao mínimo e as variedades estável (eixo x) e instável (eixo y)
  da sela de `x²-y²`, conferidas contra as soluções exatas
  `e^-6` e `0.5·e²`.
- **Morse discreto**: emparelhamentos de células (campos vetoriais
  discretos) no ciclo C4 — críticas (1, 1, 0), χ = 0 — e na esfera
  triangulada mínima (tetraedro) — críticas (1, 0, 1), χ = 2.

Tudo é **determinístico**: contagens exatas, doubles com
tolerância de `1e-9` documentada.

<p align="center">
  <img src="assets/grafico.svg" alt="Curvas de nível da sela e resumo das superfícies" width="760">
</p>

## Demonstração

```
$ ./bin/ara353 demo
ARA 353 — Teoria de Morse em JavaScript
"A topologia, ponto crítico a ponto crítico."

== Pontos críticos e índice de Morse ==
  f(x,y) = x² + y²: crítico (0.000000, 0.000000), índice 0
  f(x,y) = x² - y²: crítico (0.000000, 0.000000), índice 1
  f(x,y) = -x² - y²: crítico (0.000000, 0.000000), índice 2
  f(x,y) = x³ - 3xy² (sela do macaco): crítico (0.000000, 0.000000), índice 0 (degenerado!)
  poço duplo (x²-1)²+y²: (-1.000000, 0.000000) índice 0 · (0.000000, 0.000000) índice 1 · (1.000000, 0.000000) índice 0

== Superfícies: altura, Betti e Euler ==
  esfera S²: críticos (1, 0, 1), χ = 2, M(t) = 1 + t²
  toro T²: críticos (1, 2, 1), χ = 0, M(t) = 1 + 2t + t²
  gênero 2: críticos (1, 4, 1), χ = -2, M(t) = 1 + 4t + t²
  desigualdades de Morse c_k >= b_k: ok nas três; M(t)-P(t) = (1+t)Q(t), Q >= 0

== Fluxo do gradiente (descida) ==
  mínimo x²+y²: (1, 1) -> (0.002479, 0.002479)
  sela x²-y², variedade estável (eixo x): (1, 0) -> (0.002479, 0.000000)
  sela x²-y², variedade instável (eixo y): (0, 0.5) -> (0.000000, 3.694528)

== Conjuntos de subnível {f <= a} (poço duplo) ==
  a = -0.500000: 0 componente(s)
  a = 0.500000: 2 componente(s)
  a = 1.500000: 1 componente(s)
  cruzar a sela (valor 1) funde as duas componentes numa só

== Morse discreto ==
  ciclo C4: críticas (1, 1, 0), χ = 0
  esfera (tetraedro): críticas (1, 0, 1), χ = 2
```

## Comandos

```
./bin/ara353 --version        # ARA 353 1.0.0
./bin/ara353 demo             # demonstração completa
./bin/ara353 criticos sela    # minimo | sela | maximo | monkey | duplo
./bin/ara353 esfera           # altura na esfera S²
./bin/ara353 toro             # altura no toro T²
./bin/ara353 genero 2         # superfície de gênero g
./bin/ara353 fluxo            # fluxo do gradiente
./bin/ara353 euler            # característica de Euler
./bin/ara353 subnivel         # componentes de {f <= a}
./bin/ara353 discreto         # Morse discreto
./bin/ara353 serve            # web local em http://127.0.0.1:3530/
```

## Interface web

`./bin/ara353 serve [--port 3530]` sobe um servidor mínimo
(`http` nativo do Node) ouvindo **só em 127.0.0.1**:

- `/` — página inicial com o gráfico;
- `/api/criticos?funcao=sela` — pontos críticos e índices;
- `/api/superficie?nome=toro` — Betti, críticos, Euler e
  polinômios (também `nome=esfera`, `nome=rp2` ou `genero=2`);
- `/api/fluxo?funcao=sela&x=1&y=0` — fim da trajetória de descida;
- `/api/grafico.svg` — o gráfico acima.

Parâmetros inválidos respondem **400**, rotas desconhecidas **404**
e métodos diferentes de GET **405**.

## Como rodar

Requer **Node 20+**. Zero dependências: nada para instalar. O
lançador acha o Node via `$NODE`, PATH ou caminhos usuais:

```
./bin/ara353 demo
make test      # roda os testes
make grafico   # regenera assets/grafico.svg
```

## Estrutura

```
bin/ara353            lançador (acha o Node)
src/main.js           ponto de entrada
src/morse.js          núcleo: críticos, superfícies, fluxo, discreto
src/demo.js           demonstração determinística
src/cli.js            comandos da linha de comando
src/web.js            servidor local e API JSON
src/svg.js            grafico.svg gerado à mão pelo código
src/formato.js        formatação de números
tests/testes.js       harness próprio de testes
tools/gerar-svg.js    regenera assets/grafico.svg
tools/make_gifs.py    gera assets/demo.gif e assets/print.png
assets/               logo.svg, grafico.svg, demo.gif, print.png
package.json          só metadados/scripts (CommonJS, sem dependências)
```

## Licença

MIT — veja [LICENSE](LICENSE). Projeto de **allyxzs**, família ARA.
