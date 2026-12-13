'use strict';
// formato.js — formatação determinística de números.
function f6(v) {
  const s = v.toFixed(6);
  return s === '-0.000000' ? '0.000000' : s;
}
function ponto(p) { return `(${f6(p[0])}, ${f6(p[1])})`; }
module.exports = { f6, ponto };
