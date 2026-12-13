'use strict';
// demo.js — demonstração determinística do ARA 353.
const morse = require('./morse');
const { f6, ponto } = require('./formato');

function executar() {
  const linhas = [];
  linhas.push('ARA 353 — Teoria de Morse em JavaScript');
  linhas.push('"A topologia, ponto crítico a ponto crítico."');
  linhas.push('');

  linhas.push('== Pontos críticos e índice de Morse ==');
  for (const nome of ['minimo', 'sela', 'maximo', 'monkey']) {
    const f = morse.FUNCOES[nome];
    const c = morse.pontosCriticos(nome)[0];
    const extra = c.degenerado ? ' (degenerado!)' : '';
    linhas.push(`  ${f.formula}: crítico ${ponto(c.ponto)}, índice ${c.indice}${extra}`);
  }
  const duplo = morse.pontosCriticos('duplo');
  linhas.push('  poço duplo (x²-1)²+y²: ' + duplo.map((c) => `${ponto(c.ponto)} índice ${c.indice}`).join(' · '));
  linhas.push('');

  linhas.push('== Superfícies: altura, Betti e Euler ==');
  for (const chave of ['esfera', 'toro']) {
    const a = morse.analisarSuperficie(morse.SUPERFICIES[chave]);
    linhas.push(`  ${a.nome}: críticos (${a.criticos.join(', ')}), χ = ${a.euler}, M(t) = ${a.morse}`);
  }
  const g2 = morse.analisarSuperficie(morse.superficieGenero(2));
  linhas.push(`  gênero 2: críticos (${g2.criticos.join(', ')}), χ = ${g2.euler}, M(t) = ${g2.morse}`);
  linhas.push('  desigualdades de Morse c_k >= b_k: ok nas três; M(t)-P(t) = (1+t)Q(t), Q >= 0');
  linhas.push('');

  linhas.push('== Fluxo do gradiente (descida) ==');
  const fimMin = morse.fluxoGradiente('minimo', [1, 1], 3);
  linhas.push(`  mínimo x²+y²: (1, 1) -> ${ponto(fimMin)}`);
  const estavel = morse.fluxoGradiente('sela', [1, 0], 3);
  linhas.push(`  sela x²-y², variedade estável (eixo x): (1, 0) -> ${ponto(estavel)}`);
  const instavel = morse.fluxoGradiente('sela', [0, 0.5], 1);
  linhas.push(`  sela x²-y², variedade instável (eixo y): (0, 0.5) -> ${ponto(instavel)}`);
  linhas.push('');

  linhas.push('== Conjuntos de subnível {f <= a} (poço duplo) ==');
  for (const a of [-0.5, 0.5, 1.5]) {
    linhas.push(`  a = ${f6(a)}: ${morse.componentesSubnivel('duplo', a)} componente(s)`);
  }
  linhas.push('  cruzar a sela (valor 1) funde as duas componentes numa só');
  linhas.push('');

  linhas.push('== Morse discreto ==');
  const ciclo = morse.discretoCiclo();
  const esfera = morse.discretoEsfera();
  linhas.push(`  ciclo C4: críticas (${ciclo.contagens.join(', ')}), χ = ${ciclo.euler}`);
  linhas.push(`  esfera (tetraedro): críticas (${esfera.contagens.join(', ')}), χ = ${esfera.euler}`);
  return linhas.join('\n') + '\n';
}

module.exports = { executar };
