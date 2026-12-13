'use strict';
// gerar-svg.js — regenera assets/grafico.svg a partir do código.
// Rode com `make grafico`; o CI regenera e confere com git diff.
const fs = require('node:fs');
const path = require('node:path');
const svg = require('../src/svg');

const destino = path.join(__dirname, '..', 'assets', 'grafico.svg');
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(destino, svg.grafico());
console.log('assets/grafico.svg regenerado.');
