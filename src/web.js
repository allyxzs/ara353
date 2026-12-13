'use strict';
// web.js — servidor HTTP nativo do Node, só em 127.0.0.1.
const http = require('node:http');
const morse = require('./morse');
const svg = require('./svg');

function responder(res, codigo, tipo, corpo) {
  res.writeHead(codigo, { 'Content-Type': tipo, 'Content-Length': Buffer.byteLength(corpo) });
  res.end(corpo);
}
function json(res, codigo, objeto) {
  responder(res, codigo, 'application/json; charset=utf-8', JSON.stringify(objeto) + '\n');
}
function erro(res, codigo, mensagem) { json(res, codigo, { erro: mensagem }); }

function paginaInicial() {
  return [
    '<!DOCTYPE html>',
    '<html lang="pt-BR">',
    '<head><meta charset="utf-8"><title>ARA 353 — Teoria de Morse</title></head>',
    '<body style="background:#0d1117;color:#e6edf3;font-family:monospace;text-align:center">',
    '<h1>ARA 353 — Teoria de Morse em JavaScript</h1>',
    '<p><em>"A topologia, ponto crítico a ponto crítico."</em></p>',
    '<img src="/api/grafico.svg" alt="Curvas de nível da sela" width="760">',
    '<p>API: /api/criticos?funcao=sela · /api/superficie?nome=toro · /api/fluxo?funcao=sela&amp;x=1&amp;y=0</p>',
    '</body></html>',
    '',
  ].join('\n');
}

function numero(url, nome) {
  const v = url.searchParams.get(nome);
  if (v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function servir(porta) {
  const servidor = http.createServer((req, res) => {
    if (req.method !== 'GET') return erro(res, 405, 'método não permitido');
    const url = new URL(req.url, 'http://127.0.0.1');
    switch (url.pathname) {
      case '/':
        return responder(res, 200, 'text/html; charset=utf-8', paginaInicial());
      case '/api/grafico.svg':
        return responder(res, 200, 'image/svg+xml; charset=utf-8', svg.grafico());
      case '/api/criticos': {
        const nome = url.searchParams.get('funcao');
        const criticos = nome ? morse.pontosCriticos(nome) : null;
        if (!criticos) return erro(res, 400, 'funcao inválida (use minimo, sela, maximo, monkey, duplo)');
        return json(res, 200, {
          funcao: nome, formula: morse.FUNCOES[nome].formula,
          criticos: criticos.map((c) => ({
            ponto: c.ponto, valor: c.valor, indice: c.indice,
            degenerado: c.degenerado, autovalores: c.autovalores,
          })),
        });
      }
      case '/api/superficie': {
        const nome = url.searchParams.get('nome');
        const genero = numero(url, 'genero');
        let superficie = null;
        if (nome && morse.SUPERFICIES[nome]) superficie = morse.SUPERFICIES[nome];
        else if (genero !== null && Number.isInteger(genero) && genero >= 0 && genero <= 100) {
          superficie = morse.superficieGenero(genero);
        }
        if (!superficie) return erro(res, 400, 'use ?nome=esfera|toro|rp2 ou ?genero=<inteiro >= 0>');
        const a = morse.analisarSuperficie(superficie);
        return json(res, 200, {
          nome: a.nome, betti: a.betti, criticos: a.criticos, euler: a.euler,
          morse: a.morse, poincare: a.poincare, quociente: a.quociente,
          desigualdades: a.desigualdades,
        });
      }
      case '/api/fluxo': {
        const nome = url.searchParams.get('funcao') || 'sela';
        const x = numero(url, 'x'), y = numero(url, 'y');
        if (!morse.FUNCOES[nome] || x === null || y === null) {
          return erro(res, 400, 'parâmetros: funcao, x, y');
        }
        return json(res, 200, {
          funcao: nome, inicio: [x, y],
          fim: morse.fluxoGradiente(nome, [x, y], 3),
        });
      }
      default:
        return erro(res, 404, `rota não encontrada: ${url.pathname}`);
    }
  });
  servidor.listen(porta, '127.0.0.1', () => {
    console.log(`ARA 353 ouvindo em http://127.0.0.1:${porta}/ (Ctrl+C para parar)`);
  });
}

module.exports = { servir };
