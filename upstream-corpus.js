/**
 * Runs upstream's OWN test corpus — the ~60 C/C++ programs in unit-tests/ with
 * the inputs and expected outputs recorded in unit-tests/test.yaml — against
 * the built interpreter. Nothing here is our expected value; it is theirs.
 *   node upstream-corpus.js            # against lib/, i.e. whatever is built
 *   node upstream-corpus.js --quiet    # totals only
 */
const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

const JSCPP = require(path.join(__dirname, "lib", "commonjs.js"));
const FOLDER = path.join(__dirname, "unit-tests");
const quiet = process.argv.includes("--quiet");

const tidy = (s) => (s == null ? "" : String(s)
  .replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\s+$/, ""));

function runOne(code, input, config) {
  return new Promise((resolve) => {
    let out = "";
    let fed = false;
    let done = false;
    const finish = (err, exitCode) => {
      if (!done) { done = true; resolve({ out, err: err || null, exitCode }); }
    };
    try {
      JSCPP.run(code, () => (fed ? "" : ((fed = true), input || "")), Object.assign({
        stdio: {
          write: (s) => { out += s; },
          finishCallback: (code) => finish(null, code),
          promiseError: (m) => finish(String(m)),
        },
        maxTimeout: 10000,
      }, config || {}));
    } catch (e) { finish(String((e && e.message) || e)); }
    setTimeout(() => finish("timed out"), 12000);
  });
}

(async () => {
  const spec = yaml.load(fs.readFileSync(path.join(FOLDER, "test.yaml"), "utf8"));
  const tests = spec.tests || {};
  let pass = 0;
  let fail = 0;
  const failures = [];

  for (const name of Object.keys(tests)) {
    const entry = tests[name];
    const cases = Array.isArray(entry.cases) ? entry.cases : [entry.cases];
    for (let i = 0; i < cases.length; i++) {
      const c = cases[i] || {};
      if (!c.cpp) continue;
      const file = path.join(FOLDER, c.cpp);
      if (!fs.existsSync(file)) continue;
      const code = fs.readFileSync(file, "utf8");
      const r = await runOne(code, c.in, c.config);

      let ok;
      let detail = "";
      if (c.exception !== undefined) {
        // Upstream expects a refusal; any error message counts, as it does there.
        ok = r.err != null;
        detail = ok ? "" : `expected an exception, got ${JSON.stringify(tidy(r.out)).slice(0, 60)}`;
      } else if (c.exitcode !== undefined) {
        ok = r.err == null && Number(r.exitCode) === Number(c.exitcode);
        detail = ok ? "" : `exit ${r.exitCode} (want ${c.exitcode})${r.err ? " err: " + r.err.slice(0, 50) : ""}`;
      } else {
        ok = r.err == null && tidy(r.out) === tidy(c.out);
        detail = ok ? "" : (r.err ? `ERROR: ${r.err.split("\n")[0].slice(0, 70)}`
          : `got ${JSON.stringify(tidy(r.out)).slice(0, 70)} want ${JSON.stringify(tidy(c.out)).slice(0, 70)}`);
      }

      const label = `${name}${cases.length > 1 ? `[${i}]` : ""}  (${c.cpp})`;
      if (ok) { pass++; if (!quiet) console.log(`   PASS  ${label}`); }
      else { fail++; failures.push(`${label}\n         ${detail}`); if (!quiet) console.log(`   FAIL  ${label}\n         ${detail}`); }
    }
  }

  console.log(`\n   ${pass} pass / ${fail} fail  (of ${pass + fail}) — upstream's own corpus\n`);
  if (fail && quiet) failures.forEach((f) => console.log("   " + f));
  process.exit(fail ? 1 : 0);
})();
