'use strict';
// svg.js — grafico.svg gerado à mão pelo código (determinístico).
// Curvas de nível de f(x,y) = x² - y² (hipérboles), a sela na origem,
// variedades estável (eixo x) e instável (eixo y) do fluxo de descida,
// e o resumo dos índices de Morse das superfícies clássicas.

function grafico() {
  const linhas = [];
  linhas.push('<svg xmlns="http://www.w3.org/2000/svg" width="760" height="420" viewBox="0 0 760 420">');
  linhas.push('  <rect width="760" height="420" fill="#0d1117"/>');
  linhas.push('  <text x="380" y="34" fill="#e6edf3" font-family="monospace" font-size="20" font-weight="bold" text-anchor="middle">A topologia, ponto crítico a ponto crítico</text>');
  linhas.push('  <text x="235" y="62" fill="#8b949e" font-family="monospace" font-size="14" text-anchor="middle">curvas de nível de f(x,y) = x² - y²</text>');

  // painel esquerdo: dados em [-2,2] x [-2,2] -> [60,410] x [380,80]
  const ex = (x) => 60 + (x + 2) / 4 * 350;
  const ey = (y) => 380 - (y + 2) / 4 * 300;
  const num = (v) => v.toFixed(2);

  // eixos (variedades estável/instável)
  linhas.push(`  <line x1="${num(ex(-2))}" y1="${num(ey(0))}" x2="${num(ex(2))}" y2="${num(ey(0))}" stroke="#3fb950" stroke-width="2"/>`);
  linhas.push(`  <line x1="${num(ex(0))}" y1="${num(ey(-2))}" x2="${num(ex(0))}" y2="${num(ey(2))}" stroke="#d29922" stroke-width="2"/>`);

  // hipérboles x² - y² = c
  for (const c of [-3, -2, -1, -0.25, 0.25, 1, 2, 3]) {
    const cor = c > 0 ? '#58a6ff' : '#bc8cff';
    for (const sinal of [1, -1]) {
      const pts = [];
      for (let i = 0; i <= 60; i++) {
        const t = -2 + 4 * i / 60;
        let x, y;
        if (c > 0) { y = t; x = sinal * Math.sqrt(c + y * y); }
        else { x = t; y = sinal * Math.sqrt(-c + x * x); }
        if (Math.abs(x) > 2 || Math.abs(y) > 2) continue;
        pts.push(`${num(ex(x))},${num(ey(y))}`);
      }
      if (pts.length > 1) {
        linhas.push(`  <polyline points="${pts.join(' ')}" fill="none" stroke="${cor}" stroke-width="1.5"/>`);
      }
    }
  }
  // assíntotas y = ±x (nível zero)
  linhas.push(`  <line x1="${num(ex(-2))}" y1="${num(ey(-2))}" x2="${num(ex(2))}" y2="${num(ey(2))}" stroke="#30363d" stroke-width="1" stroke-dasharray="5 4"/>`);
  linhas.push(`  <line x1="${num(ex(-2))}" y1="${num(ey(2))}" x2="${num(ex(2))}" y2="${num(ey(-2))}" stroke="#30363d" stroke-width="1" stroke-dasharray="5 4"/>`);

  // sela na origem
  linhas.push(`  <circle cx="${num(ex(0))}" cy="${num(ey(0))}" r="6" fill="#f85149"/>`);
  linhas.push(`  <text x="${num(ex(0) + 12)}" y="${num(ey(0) - 10)}" fill="#e6edf3" font-family="monospace" font-size="13">sela, índice 1</text>`);
  linhas.push(`  <text x="${num(ex(1.15))}" y="${num(ey(0) - 8)}" fill="#3fb950" font-family="monospace" font-size="12">estável</text>`);
  linhas.push(`  <text x="${num(ex(0) + 8)}" y="${num(ey(1.7))}" fill="#d29922" font-family="monospace" font-size="12">instável</text>`);

  // painel direito: resumo
  const caixa = (y, titulo, corpo, cor) => {
    linhas.push(`  <rect x="450" y="${y}" width="280" height="72" rx="10" fill="#161b22" stroke="${cor}" stroke-width="2"/>`);
    linhas.push(`  <text x="466" y="${y + 26}" fill="#e6edf3" font-family="monospace" font-size="15" font-weight="bold">${titulo}</text>`);
    linhas.push(`  <text x="466" y="${y + 50}" fill="#8b949e" font-family="monospace" font-size="13">${corpo}</text>`);
  };
  caixa(80, 'esfera S²: χ = 2', 'críticos 1, 0, 1 · M(t) = 1 + t²', '#3fb950');
  caixa(166, 'toro T²: χ = 0', 'críticos 1, 2, 1 · M(t) = 1 + 2t + t²', '#58a6ff');
  caixa(252, 'gênero g: χ = 2 - 2g', 'críticos 1, 2g, 1 · desigualdades ok', '#d29922');
  linhas.push('  <text x="590" y="356" fill="#8b949e" font-family="monospace" font-size="13" text-anchor="middle">χ = Σ (-1)^k c_k = Σ (-1)^k b_k</text>');
  linhas.push('  <text x="380" y="408" fill="#8b949e" font-family="monospace" font-size="13" text-anchor="middle">ARA 353 — Teoria de Morse em JavaScript</text>');
  linhas.push('</svg>');
  return linhas.join('\n') + '\n';
}

module.exports = { grafico };
