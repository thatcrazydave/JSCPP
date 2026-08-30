/**
 * Bundles this interpreter into one ES module for the browser.
 *   npm run build && npm run build:browser
 * Nothing here touches a filesystem at runtime; the Node builtins printf
 * reaches for are shimmed rather than polyfilled, so they stay out of the
 * package's own dependencies where a browser-only shim would be dead weight.
 */
import { build } from "esbuild";
import { writeFileSync, readFileSync, existsSync, mkdirSync, mkdtempSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";

const argv = process.argv.slice(2);
const outArg = argv.indexOf("--out");
const OUT = outArg !== -1 ? argv[outArg + 1] : "dist/jscpp.browser.js";
const ENTRY_POINT = resolve("lib/commonjs.js");

if (!existsSync(ENTRY_POINT)) {
  console.error(`\n  No build at ${ENTRY_POINT}. Run ./rebuild.sh first.\n`);
  process.exit(1);
}

const scratch = mkdtempSync(join(tmpdir(), "jscpp-browser-"));

const entry = join(scratch, "entry.js");
writeFileSync(entry, `const JSCPP = require(${JSON.stringify(ENTRY_POINT)});\nexport const run = JSCPP.run;\nexport default JSCPP;\n`);

const streamShim = join(scratch, "stream.js");
writeFileSync(streamShim, "export class Stream {}\nexport default { Stream };\n");

const utilShim = join(scratch, "util.js");
writeFileSync(
  utilShim,
  "const inspect = (v) => String(v);\nexport { inspect };\nexport default { inspect, format: (...a) => a.map(String).join(' ') };\n",
);

mkdirSync(dirname(OUT), { recursive: true });

await build({
  entryPoints: [entry],
  bundle: true,
  format: "esm",
  platform: "browser",
  minify: true,
  target: "es2020",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { stream: streamShim, util: utilShim },
  outfile: OUT,
  logLevel: "warning",
});

const raw = statSync(OUT).size;
const gz = gzipSync(readFileSync(OUT), { level: 9 }).length;
console.log(`\n  ${OUT}`);
console.log(`  raw   ${(raw / 1024).toFixed(0)} KB`);
console.log(`  gzip  ${(gz / 1024).toFixed(0)} KB\n`);
