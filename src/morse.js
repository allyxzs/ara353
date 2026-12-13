'use strict';
// morse.js — núcleo matemático do ARA 353 (teoria de Morse).
// Double com tolerância 1e-9; contagens (índices, Betti, Euler) exatas.

const TOL = 1e-9;

// ---------- álgebra linear simétrica ----------

// Autovalores de matriz simétrica 2x2 pela fórmula fechada.
function autovalores2(m) {
  const a = m[0][0], b = m[0][1], d = m[1][1];
  const meio = (a + d) / 2;
  const raio = Math.sqrt(((a - d) / 2) ** 2 + b * b);
  return [meio - raio, meio + raio];
}

// Autovalores de matriz simétrica 3x3 pelo método de Jacobi (rotações
// cíclicas até anular os elementos fora da diagonal).
function autovalores3(m0) {
  const m = m0.map((linha) => linha.slice());
  for (let varredura = 0; varredura < 100; varredura++) {
    let fora = 0;
    for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) fora += m[p][q] * m[p][q];
    if (Math.sqrt(fora) < 1e-14) break;
    for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
      if (Math.abs(m[p][q]) < 1e-15) continue;
      const theta = 0.5 * Math.atan2(2 * m[p][q], m[q][q] - m[p][p]);
      const c = Math.cos(theta), s = Math.sin(theta);
      for (let k = 0; k < 3; k++) {
        const mkp = m[k][p], mkq = m[k][q];
        m[k][p] = c * mkp - s * mkq;
        m[k][q] = s * mkp + c * mkq;
      }
      for (let k = 0; k < 3; k++) {
        const mpk = m[p][k], mqk = m[q][k];
        m[p][k] = c * mpk - s * mqk;
        m[q][k] = s * mpk + c * mqk;
      }
    }
  }
  return [m[0][0], m[1][1], m[2][2]].sort((a, b) => a - b);
}

function autovalores(m) {
  if (m.length === 2) return autovalores2(m);
  if (m.length === 3) return autovalores3(m);
  throw new Error('só matrizes 2x2 e 3x3');
}

// Índice de Morse: nº de autovalores negativos da Hessiana.
// Nulidade > 0 => ponto crítico degenerado (fora das hipóteses de Morse).
function classificar(hessiana) {
  const valores = autovalores(hessiana);
  let indice = 0, nulidade = 0;
  for (const v of valores) {
    if (v < -TOL) indice++;
    else if (Math.abs(v) <= TOL) nulidade++;
  }
  return { autovalores: valores, indice, nulidade, degenerado: nulidade > 0 };
}

// ---------- funções modelo em R² ----------

const FUNCOES = {
  minimo: {
    nome: 'minimo', formula: 'f(x,y) = x² + y²',
    f: (x, y) => x * x + y * y,
    grad: (x, y) => [2 * x, 2 * y],
    hess: () => [[2, 0], [0, 2]],
    sementes: [[0.3, -0.2]],
  },
  sela: {
    nome: 'sela', formula: 'f(x,y) = x² - y²',
    f: (x, y) => x * x - y * y,
    grad: (x, y) => [2 * x, -2 * y],
    hess: () => [[2, 0], [0, -2]],
    sementes: [[0.4, 0.1]],
  },
  maximo: {
    nome: 'maximo', formula: 'f(x,y) = -x² - y²',
    f: (x, y) => -x * x - y * y,
    grad: (x, y) => [-2 * x, -2 * y],
    hess: () => [[-2, 0], [0, -2]],
    sementes: [[-0.2, 0.5]],
  },
  monkey: {
    nome: 'monkey', formula: 'f(x,y) = x³ - 3xy² (sela do macaco)',
    f: (x, y) => x ** 3 - 3 * x * y * y,
    grad: (x, y) => [3 * x * x - 3 * y * y, -6 * x * y],
    hess: (x, y) => [[6 * x, -6 * y], [-6 * y, -6 * x]],
    sementes: [[0, 0]],
  },
  duplo: {
    nome: 'duplo', formula: 'f(x,y) = (x² - 1)² + y² (poço duplo)',
    f: (x, y) => (x * x - 1) ** 2 + y * y,
    grad: (x, y) => [4 * x * (x * x - 1), 2 * y],
    hess: (x) => [[12 * x * x - 4, 0], [0, 2]],
    sementes: [[1.4, 0.3], [-1.4, -0.3], [0.1, 0.2]],
  },
};

// Newton para grad f = 0 a partir de uma semente (resolve 2x2 à mão).
function newtonCritico(funcao, semente) {
  let [x, y] = semente;
  for (let i = 0; i < 100; i++) {
    const g = funcao.grad(x, y);
    if (Math.hypot(g[0], g[1]) < 1e-13) break;
    const h = funcao.hess(x, y);
    const det = h[0][0] * h[1][1] - h[0][1] * h[1][0];
    if (Math.abs(det) < 1e-14) break; // degenerado: fica onde está
    x -= (h[1][1] * g[0] - h[0][1] * g[1]) / det;
    y -= (-h[1][0] * g[0] + h[0][0] * g[1]) / det;
  }
  // limpa -0 e resíduos minúsculos
  const limpa = (v) => (Math.abs(v) < 1e-12 ? 0 : v);
  return [limpa(x), limpa(y)];
}

function pontosCriticos(nome) {
  const funcao = FUNCOES[nome];
  if (!funcao) return null;
  const achados = [];
  for (const semente of funcao.sementes) {
    const p = newtonCritico(funcao, semente);
    if (achados.some((q) => Math.hypot(q.ponto[0] - p[0], q.ponto[1] - p[1]) < 1e-9)) continue;
    const c = classificar(funcao.hess(p[0], p[1]));
    achados.push({
      ponto: p, valor: funcao.f(p[0], p[1]),
      indice: c.indice, nulidade: c.nulidade, degenerado: c.degenerado,
      autovalores: c.autovalores,
    });
  }
  achados.sort((a, b) => a.ponto[0] - b.ponto[0] || a.ponto[1] - b.ponto[1]);
  return achados;
}

// ---------- superfícies: Betti, críticos, polinômios ----------

const SUPERFICIES = {
  esfera: { nome: 'esfera S²', betti: [1, 0, 1], criticos: [1, 0, 1], nota: 'altura: polo sul (índice 0) e polo norte (índice 2)' },
  toro: { nome: 'toro T²', betti: [1, 2, 1], criticos: [1, 2, 1], nota: 'altura: mínimo, 2 selas, máximo' },
  rp2: { nome: 'plano projetivo RP² (coef. Z/2)', betti: [1, 1, 1], criticos: [1, 1, 1], nota: 'um crítico de cada índice 0, 1, 2' },
};

function superficieGenero(g) {
  return {
    nome: `superfície de gênero ${g}`,
    betti: [1, 2 * g, 1],
    criticos: [1, 2 * g, 1],
    nota: `altura: 1 mínimo, ${2 * g} selas, 1 máximo`,
  };
}

function eulerDeContagens(c) {
  return c.reduce((s, v, k) => s + (k % 2 === 0 ? v : -v), 0);
}

// Polinômio formatado: [1,2,1] -> "1 + 2t + t²"
function polinomioTexto(coef) {
  const expoentes = ['⁰', '¹', '²', '³', '⁴'];
  const partes = [];
  coef.forEach((c, k) => {
    if (c === 0) return;
    if (k === 0) partes.push(String(c));
    else if (k === 1) partes.push(c === 1 ? 't' : `${c}t`);
    else partes.push((c === 1 ? '' : c) + 't' + expoentes[k]);
  });
  return partes.length ? partes.join(' + ') : '0';
}

// M(t) - P(t) = (1+t) Q(t): devolve coeficientes de Q (divisão sintética).
function quocienteMorse(criticos, betti) {
  const n = Math.max(criticos.length, betti.length);
  const dif = [];
  for (let k = 0; k < n; k++) dif.push((criticos[k] || 0) - (betti[k] || 0));
  const q = [];
  let resto = 0;
  for (let k = 0; k < dif.length - 1; k++) {
    resto = dif[k] - resto;
    q.push(resto);
  }
  while (q.length > 1 && q[q.length - 1] === 0) q.pop();
  return q; // último coeficiente confere: dif[n-1] deve ser resto
}

// Desigualdades de Morse: c_k >= b_k e somas alternadas parciais.
function desigualdadesMorse(criticos, betti) {
  const n = Math.max(criticos.length, betti.length);
  let fracas = true, fortes = true;
  for (let k = 0; k < n; k++) {
    if ((criticos[k] || 0) < (betti[k] || 0)) fracas = false;
    let sc = 0, sb = 0;
    for (let i = 0; i <= k; i++) {
      const sinal = (k - i) % 2 === 0 ? 1 : -1;
      sc += sinal * (criticos[i] || 0);
      sb += sinal * (betti[i] || 0);
    }
    if (k < n - 1 && sc < sb) fortes = false;
    if (k === n - 1 && sc !== sb) fortes = false; // igualdade: Euler
  }
  return { fracas, fortes };
}

function analisarSuperficie(s) {
  const q = quocienteMorse(s.criticos, s.betti);
  return {
    ...s,
    euler: eulerDeContagens(s.betti),
    eulerCriticos: eulerDeContagens(s.criticos),
    morse: polinomioTexto(s.criticos),
    poincare: polinomioTexto(s.betti),
    quociente: q,
    quocienteOk: q.every((v) => v >= 0),
    desigualdades: desigualdadesMorse(s.criticos, s.betti),
  };
}

// ---------- fluxo do gradiente (descida, RK4) ----------

function fluxoGradiente(nome, inicio, tempoTotal = 3, passos = 600) {
  const funcao = FUNCOES[nome];
  if (!funcao) return null;
  let [x, y] = inicio;
  const dt = tempoTotal / passos;
  const campo = (px, py) => { const g = funcao.grad(px, py); return [-g[0], -g[1]]; };
  for (let i = 0; i < passos; i++) {
    const [a1, b1] = campo(x, y);
    const [a2, b2] = campo(x + dt / 2 * a1, y + dt / 2 * b1);
    const [a3, b3] = campo(x + dt / 2 * a2, y + dt / 2 * b2);
    const [a4, b4] = campo(x + dt * a3, y + dt * b3);
    x += dt / 6 * (a1 + 2 * a2 + 2 * a3 + a4);
    y += dt / 6 * (b1 + 2 * b2 + 2 * b3 + b4);
  }
  const limpa = (v) => (Math.abs(v) < 1e-12 ? 0 : v);
  return [limpa(x), limpa(y)];
}

// ---------- conjuntos de subnível: nº de componentes (grade + BFS) ----------

function componentesSubnivel(nome, nivel) {
  const funcao = FUNCOES[nome];
  if (!funcao) return null;
  const nx = 161, ny = 121; // grade determinística
  const x0 = -2, x1 = 2, y0 = -1.5, y1 = 1.5;
  const dentro = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const x = x0 + (x1 - x0) * i / (nx - 1);
      const y = y0 + (y1 - y0) * j / (ny - 1);
      dentro[j * nx + i] = funcao.f(x, y) <= nivel ? 1 : 0;
    }
  }
  let componentes = 0;
  const visto = new Uint8Array(nx * ny);
  for (let inicio = 0; inicio < nx * ny; inicio++) {
    if (!dentro[inicio] || visto[inicio]) continue;
    componentes++;
    const pilha = [inicio];
    visto[inicio] = 1;
    while (pilha.length) {
      const atual = pilha.pop();
      const i = atual % nx, j = Math.floor(atual / nx);
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= nx || nj >= ny) continue;
        const viz = nj * nx + ni;
        if (dentro[viz] && !visto[viz]) { visto[viz] = 1; pilha.push(viz); }
      }
    }
  }
  return componentes;
}

// ---------- Morse discreto (combinatorial) ----------

// Emparelhamento de células (campo vetorial discreto). As células não
// emparelhadas são as críticas; contamos e conferimos que é um
// emparelhamento (cada célula em no máximo um par).
function analisarDiscreto(celulas, pares) {
  const usadas = new Set();
  let emparelhamentoValido = true;
  for (const [a, b] of pares) {
    if (usadas.has(a) || usadas.has(b)) emparelhamentoValido = false;
    usadas.add(a); usadas.add(b);
  }
  const criticas = celulas.filter((c) => !usadas.has(c.id));
  const contagens = [0, 0, 0];
  for (const c of criticas) contagens[c.dim]++;
  return { criticas, contagens, emparelhamentoValido, euler: eulerDeContagens(contagens) };
}

// Ciclo C4: 4 vértices, 4 arestas; sobram 1 vértice e 1 aresta críticos.
function discretoCiclo() {
  const celulas = [];
  for (let i = 0; i < 4; i++) celulas.push({ id: `v${i}`, dim: 0 });
  for (let i = 0; i < 4; i++) celulas.push({ id: `e${i}${(i + 1) % 4}`, dim: 1 });
  const pares = [['v1', 'e01'], ['v2', 'e12'], ['v3', 'e23']];
  return { nome: 'ciclo C4', ...analisarDiscreto(celulas, pares) };
}

// Esfera triangulada mínima (tetraedro): 4 vértices, 6 arestas, 4 faces;
// sobram 1 vértice e 1 face críticos — homologia da esfera.
function discretoEsfera() {
  const celulas = [];
  for (let i = 0; i < 4; i++) celulas.push({ id: `v${i}`, dim: 0 });
  const arestas = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  for (const [a, b] of arestas) celulas.push({ id: `e${a}${b}`, dim: 1 });
  const faces = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];
  for (const f of faces) celulas.push({ id: `f${f.join('')}`, dim: 2 });
  const pares = [
    ['v1', 'e01'], ['v2', 'e02'], ['v3', 'e03'],
    ['e12', 'f012'], ['e13', 'f013'], ['e23', 'f023'],
  ];
  return { nome: 'esfera (tetraedro)', ...analisarDiscreto(celulas, pares) };
}

module.exports = {
  TOL, autovalores, classificar, FUNCOES, pontosCriticos,
  SUPERFICIES, superficieGenero, eulerDeContagens, polinomioTexto,
  quocienteMorse, desigualdadesMorse, analisarSuperficie,
  fluxoGradiente, componentesSubnivel, discretoCiclo, discretoEsfera,
};
