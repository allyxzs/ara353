'use strict';
// Linguagem principal: JavaScript.
/**
 * ARA 353 — Teoria de Morse em JavaScript.
 * "A topologia, ponto crítico a ponto crítico."
 * Agente da família ARA, de allyxzs. Zero dependências: só Node.
 */
const cli = require('./cli');

process.exitCode = cli.executar(process.argv.slice(2));
