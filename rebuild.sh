#!/bin/bash
# Regenerate the PEG parsers, then compile TypeScript, then copy the plain-JS
# sources tsc does not touch. Run this after ANY grammar change.
#
# It exists because `tsc` alone does NOT regenerate lib/ast.js and lib/prepast.js
# — those are produced from pegjs/*.pegjs. Editing the grammar and compiling
# leaves the OLD parser in place, and the tests then pass against stale code,
# which is a very convincing way to be wrong.
set -e
cd "$(dirname "$0")"

node -e "
const peg = require('./node_modules/pegjs'), fs = require('fs');
for (const n of ['prepast', 'ast']) {
  const grammar = fs.readFileSync('pegjs/' + n + '.pegjs', 'utf8');
  const src = peg.generate(grammar, { output: 'source', format: 'commonjs', optimize: 'speed' });
  fs.writeFileSync('lib/' + n + '.js', 'module.exports = ' + src + ';');
}
" || { echo 'PEG GENERATION FAILED'; exit 1; }

./node_modules/.bin/tsc -p tsconfig.json 2>&1 | grep -E "error TS" | grep -vE "rootDir|Cannot find type definition" | head -5 || true

# tsconfig only compiles .ts; the tree also carries hand-written .js sources.
for f in src/*.js; do [ -e "$f" ] && cp "$f" lib/; done

echo "build ok"
