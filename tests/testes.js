'use strict';
// testes.js — harness próprio do ARA 353 (sem framework externo).
// Rode com `make test`. Sai com 0 se tudo passar, 1 se algo falhar.
const fs = require('node:fs');
const morse = require('../src/morse');
const demo = require('../src/demo');
const svg = require('../src/svg');

let total = 0, falhas = 0;
function verifica(descricao, condicao) {
  total++;
  if (!condicao) { falhas++; console.log(`FALHOU: ${descricao}`); }
}
function aprox(descricao, obtido, esperado, tol = 1e-9) {
  verifica(`${descricao} (obtido=${obtido}, esperado=${esperado})`,
    Math.abs(obtido - esperado) <= tol);
}
function listaIgual(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

// autovalores
let v = morse.autovalores([[2, 0], [0, -2]]);
aprox('autovalores sela: -2', v[0], -2); aprox('autovalores sela: 2', v[1], 2);
v = morse.autovalores([[2, 1], [1, 2]]);
aprox('autovalores [[2,1],[1,2]]: 1', v[0], 1); aprox('autovalores [[2,1],[1,2]]: 3', v[1], 3);
v = morse.autovalores([[2, 0, 0], [0, 3, 0], [0, 0, -1]]);
aprox('autovalores 3x3 diagonal: -1', v[0], -1);
aprox('autovalores 3x3 diagonal: 2', v[1], 2);
aprox('autovalores 3x3 diagonal: 3', v[2], 3);
v = morse.autovalores([[0, 1, 0], [1, 0, 1], [0, 1, 0]]);
aprox('autovalores caminho P3: -√2', v[0], -Math.SQRT2, 1e-9);
aprox('autovalores caminho P3: 0', v[1], 0, 1e-9);
aprox('autovalores caminho P3: √2', v[2], Math.SQRT2, 1e-9);
v = morse.autovalores([[4, 1, 0], [1, 4, 1], [0, 1, 4]]);
aprox('autovalores tridiagonal: 4-√2', v[0], 4 - Math.SQRT2, 1e-9);
aprox('autovalores tridiagonal: 4', v[1], 4, 1e-9);
aprox('autovalores tridiagonal: 4+√2', v[2], 4 + Math.SQRT2, 1e-9);

// classificação / índice
verifica('índice do mínimo = 0', morse.classificar([[2, 0], [0, 2]]).indice === 0);
verifica('índice da sela = 1', morse.classificar([[2, 0], [0, -2]]).indice === 1);
verifica('índice do máximo = 2', morse.classificar([[-2, 0], [0, -2]]).indice === 2);
verifica('Hessiana nula é degenerada', morse.classificar([[0, 0], [0, 0]]).degenerado);
verifica('nulidade da Hessiana nula = 2', morse.classificar([[0, 0], [0, 0]]).nulidade === 2);

// pontos críticos dos modelos
const minimo = morse.pontosCriticos('minimo');
verifica('mínimo: 1 crítico', minimo.length === 1);
verifica('mínimo: índice 0', minimo[0].indice === 0);
aprox('mínimo: valor 0', minimo[0].valor, 0);
const sela = morse.pontosCriticos('sela');
verifica('sela: índice 1', sela[0].indice === 1);
verifica('sela: não degenerada', !sela[0].degenerado);
const maximo = morse.pontosCriticos('maximo');
verifica('máximo: índice 2', maximo[0].indice === 2);
const monkey = morse.pontosCriticos('monkey');
verifica('monkey saddle: degenerado', monkey[0].degenerado);
verifica('monkey saddle: nulidade 2', monkey[0].nulidade === 2);
aprox('monkey saddle: valor 0', monkey[0].valor, 0);
const duplo = morse.pontosCriticos('duplo');
verifica('poço duplo: 3 críticos', duplo.length === 3);
verifica('poço duplo: índices 0,1,0', listaIgual(duplo.map((c) => c.indice), [0, 1, 0]));
aprox('poço duplo: mínimo esquerdo x=-1', duplo[0].ponto[0], -1);
aprox('poço duplo: sela na origem, valor 1', duplo[1].valor, 1);
aprox('poço duplo: mínimo direito x=1', duplo[2].ponto[0], 1);
verifica('função desconhecida devolve null', morse.pontosCriticos('nada') === null);

// superfícies, Euler, polinômios
const esfera = morse.analisarSuperficie(morse.SUPERFICIES.esfera);
verifica('esfera: χ = 2', esfera.euler === 2);
verifica('esfera: χ pelos críticos = 2', esfera.eulerCriticos === 2);
verifica('esfera: M(t) = 1 + t²', esfera.morse === '1 + t²');
verifica('esfera: P(t) = 1 + t²', esfera.poincare === '1 + t²');
const toro = morse.analisarSuperficie(morse.SUPERFICIES.toro);
verifica('toro: χ = 0', toro.euler === 0);
verifica('toro: críticos (1,2,1)', listaIgual(toro.criticos, [1, 2, 1]));
verifica('toro: M(t) = 1 + 2t + t²', toro.morse === '1 + 2t + t²');
const rp2 = morse.analisarSuperficie(morse.SUPERFICIES.rp2);
verifica('RP² (Z/2): χ = 1', rp2.euler === 1);
for (const g of [0, 1, 2, 3, 5, 10]) {
  const a = morse.analisarSuperficie(morse.superficieGenero(g));
  verifica(`gênero ${g}: χ = 2-2g`, a.euler === 2 - 2 * g);
  verifica(`gênero ${g}: 2g selas`, a.criticos[1] === 2 * g);
  verifica(`gênero ${g}: desigualdades ok`, a.desigualdades.fracas && a.desigualdades.fortes);
  verifica(`gênero ${g}: Q >= 0`, a.quocienteOk);
}
verifica('polinômio [1,4,1]', morse.polinomioTexto([1, 4, 1]) === '1 + 4t + t²');
verifica('polinômio zero', morse.polinomioTexto([0, 0]) === '0');

// desigualdades com função de Morse não perfeita (críticos a mais):
// esfera com um par extra mínimo+sela: c = (2,1,1), b = (1,0,1), Q = [1]
const extra = morse.analisarSuperficie({ nome: 'esfera extra', betti: [1, 0, 1], criticos: [2, 1, 1], nota: '' });
verifica('par extra: Q = [1]', listaIgual(extra.quociente, [1]));
verifica('par extra: desigualdades ok', extra.desigualdades.fracas && extra.desigualdades.fortes);
verifica('par extra: χ continua 2', extra.eulerCriticos === 2);
// contagens impossíveis violam as desigualdades
const impossivel = morse.desigualdadesMorse([0, 0, 1], [1, 0, 1]);
verifica('c_0 < b_0 viola desigualdade fraca', !impossivel.fracas);

// fluxo do gradiente
let fim = morse.fluxoGradiente('minimo', [1, 1], 3);
aprox('fluxo mínimo: x -> e^-6', fim[0], Math.exp(-6), 1e-6);
aprox('fluxo mínimo: y -> e^-6', fim[1], Math.exp(-6), 1e-6);
fim = morse.fluxoGradiente('sela', [1, 0], 3);
aprox('variedade estável: x -> e^-6', fim[0], Math.exp(-6), 1e-6);
aprox('variedade estável: y = 0', fim[1], 0);
fim = morse.fluxoGradiente('sela', [0, 0.5], 1);
aprox('variedade instável: x = 0', fim[0], 0);
aprox('variedade instável: y -> 0.5 e²', fim[1], 0.5 * Math.exp(2), 1e-5);
fim = morse.fluxoGradiente('duplo', [2, 1], 3);
aprox('fluxo poço duplo: converge ao mínimo (1,0), x', fim[0], 1, 1e-4);
aprox('fluxo poço duplo: converge ao mínimo (1,0), y', fim[1], Math.exp(-6), 1e-6);
fim = morse.fluxoGradiente('duplo', [-2, 1], 3);
aprox('fluxo poço duplo esquerdo: x -> -1', fim[0], -1, 1e-4);

// subníveis
verifica('subnível duplo a=-0.5: 0 componentes', morse.componentesSubnivel('duplo', -0.5) === 0);
verifica('subnível duplo a=0.5: 2 componentes', morse.componentesSubnivel('duplo', 0.5) === 2);
verifica('subnível duplo a=1.5: 1 componente (fusão na sela)', morse.componentesSubnivel('duplo', 1.5) === 1);
verifica('subnível mínimo a=-1: 0 componentes', morse.componentesSubnivel('minimo', -1) === 0);
verifica('subnível mínimo a=1: 1 componente', morse.componentesSubnivel('minimo', 1) === 1);
verifica('subnível sela a=0: 1 componente (cruz)', morse.componentesSubnivel('sela', 0) === 1);

// Morse discreto
const ciclo = morse.discretoCiclo();
verifica('ciclo: emparelhamento válido', ciclo.emparelhamentoValido);
verifica('ciclo: críticas (1,1,0)', listaIgual(ciclo.contagens, [1, 1, 0]));
verifica('ciclo: χ = 0', ciclo.euler === 0);
const esferaD = morse.discretoEsfera();
verifica('esfera discreta: emparelhamento válido', esferaD.emparelhamentoValido);
verifica('esfera discreta: críticas (1,0,1)', listaIgual(esferaD.contagens, [1, 0, 1]));
verifica('esfera discreta: χ = 2', esferaD.euler === 2);

// grafico e demo determinísticos
const grafico = svg.grafico();
verifica('grafico começa com <svg', grafico.startsWith('<svg'));
verifica('grafico termina com </svg> e quebra de linha', grafico.endsWith('</svg>\n'));
verifica('grafico determinístico', grafico === svg.grafico());
const commitado = fs.existsSync('assets/grafico.svg')
  ? fs.readFileSync('assets/grafico.svg', 'utf8') : '';
verifica('assets/grafico.svg é byte a byte o gerador', commitado === grafico);
const textoDemo = demo.executar();
verifica('demo menciona ARA 353', textoDemo.includes('ARA 353'));
verifica('demo menciona índice 1 da sela', textoDemo.includes('índice 1'));
verifica('demo determinístico', textoDemo === demo.executar());

console.log(`${total - falhas}/${total} testes passaram`);
if (falhas > 0) { console.log(`${falhas} falha(s)!`); process.exit(1); }
