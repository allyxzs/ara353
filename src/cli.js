'use strict';
// cli.js — interface de linha de comando do ARA 353.
const morse = require('./morse');
const demo = require('./demo');
const web = require('./web');
const { f6, ponto } = require('./formato');

function ajuda() {
  console.error('ARA 353 — Teoria de Morse em JavaScript');
  console.error('Uso: ./bin/ara353 <comando> [argumentos]');
  console.error('Comandos:');
  console.error('  --version            mostra a versão');
  console.error('  demo                 demonstração determinística');
  console.error('  criticos [funcao]    pontos críticos (minimo|sela|maximo|monkey|duplo)');
  console.error('  esfera               função altura na esfera S²');
  console.error('  toro                 função altura no toro T²');
  console.error('  genero <g>           superfície de gênero g');
  console.error('  fluxo                fluxo do gradiente da sela');
  console.error('  euler                característica de Euler das superfícies');
  console.error('  subnivel             componentes de {f <= a} no poço duplo');
  console.error('  discreto             Morse discreto: ciclo e esfera');
  console.error('  serve [--port 3530]  interface web em 127.0.0.1');
  return 1;
}

function mostrarSuperficie(superficie) {
  const a = morse.analisarSuperficie(superficie);
  console.log(`${a.nome} — ${a.nota}`);
  console.log(`  críticos por índice c_k: (${a.criticos.join(', ')})`);
  console.log(`  números de Betti b_k:    (${a.betti.join(', ')})`);
  console.log(`  polinômio de Morse M(t) = ${a.morse}`);
  console.log(`  polinômio de Poincaré P(t) = ${a.poincare}`);
  console.log(`  M(t) - P(t) = (1+t)Q(t), Q = [${a.quociente.join(', ')}] (coeficientes >= 0: ${a.quocienteOk})`);
  console.log(`  desigualdades de Morse: fracas ${a.desigualdades.fracas}, fortes ${a.desigualdades.fortes}`);
  console.log(`  característica de Euler χ = ${a.euler}`);
  return 0;
}

function executar(args) {
  const [comando, ...resto] = args;
  switch (comando) {
    case '--version':
      console.log('ARA 353 1.0.0');
      return 0;
    case 'demo':
      process.stdout.write(demo.executar());
      return 0;
    case 'criticos': {
      const nome = resto[0] || 'sela';
      const criticos = morse.pontosCriticos(nome);
      if (!criticos) return ajuda();
      console.log(morse.FUNCOES[nome].formula);
      for (const c of criticos) {
        console.log(`  crítico ${ponto(c.ponto)}, valor ${f6(c.valor)}, índice ${c.indice}` +
          `, autovalores (${c.autovalores.map(f6).join(', ')})` +
          (c.degenerado ? ' — DEGENERADO' : ''));
      }
      return 0;
    }
    case 'esfera':
      return mostrarSuperficie(morse.SUPERFICIES.esfera);
    case 'toro':
      return mostrarSuperficie(morse.SUPERFICIES.toro);
    case 'genero': {
      const g = Number(resto[0]);
      if (!Number.isInteger(g) || g < 0 || g > 1000) return ajuda();
      return mostrarSuperficie(morse.superficieGenero(g));
    }
    case 'fluxo': {
      console.log('Fluxo de descida do gradiente (RK4, t=3):');
      console.log(`  mínimo: (1, 1) -> ${ponto(morse.fluxoGradiente('minimo', [1, 1], 3))}`);
      console.log(`  sela estável: (1, 0) -> ${ponto(morse.fluxoGradiente('sela', [1, 0], 3))}`);
      console.log(`  sela instável (t=1): (0, 0.5) -> ${ponto(morse.fluxoGradiente('sela', [0, 0.5], 1))}`);
      console.log(`  poço duplo: (2, 1) -> ${ponto(morse.fluxoGradiente('duplo', [2, 1], 3))}`);
      return 0;
    }
    case 'euler': {
      for (const chave of ['esfera', 'toro', 'rp2']) {
        const s = morse.SUPERFICIES[chave];
        console.log(`${s.nome}: χ = ${morse.eulerDeContagens(s.betti)}`);
      }
      for (const g of [0, 1, 2, 3, 5]) {
        console.log(`gênero ${g}: χ = ${morse.eulerDeContagens(morse.superficieGenero(g).betti)} (= 2 - 2g)`);
      }
      return 0;
    }
    case 'subnivel': {
      console.log('Poço duplo f(x,y) = (x²-1)² + y², componentes de {f <= a}:');
      for (const a of [-0.5, 0, 0.5, 0.99, 1.5, 4]) {
        console.log(`  a = ${f6(a)}: ${morse.componentesSubnivel('duplo', a)} componente(s)`);
      }
      console.log('Valores críticos: 0 (mínimos, nascimento) e 1 (sela, fusão).');
      return 0;
    }
    case 'discreto': {
      const ciclo = morse.discretoCiclo();
      const esfera = morse.discretoEsfera();
      console.log(`ciclo C4: críticas (${ciclo.contagens.join(', ')}), χ = ${ciclo.euler}, emparelhamento válido: ${ciclo.emparelhamentoValido}`);
      console.log(`esfera (tetraedro): críticas (${esfera.contagens.join(', ')}), χ = ${esfera.euler}, emparelhamento válido: ${esfera.emparelhamentoValido}`);
      return 0;
    }
    case 'serve': {
      let porta = 3530;
      if (resto.length === 2 && resto[0] === '--port') porta = Number(resto[1]);
      else if (resto.length !== 0) return ajuda();
      if (!Number.isInteger(porta) || porta < 1 || porta > 65535) return ajuda();
      web.servir(porta);
      return 0;
    }
    default:
      return ajuda();
  }
}

module.exports = { executar };
