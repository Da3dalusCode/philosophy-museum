import {readFileSync, readdirSync, statSync} from 'node:fs';
import {basename, join} from 'node:path';
import {createHash} from 'node:crypto';
import {brotliCompressSync, gunzipSync, gzipSync} from 'node:zlib';

const distDir = join(process.cwd(), 'dist');
const assetsDir = join(distDir, 'assets');
const indexPath = join(distDir, 'index.html');
const INITIAL_STATIC_JS_BUDGET = Object.freeze({
  raw: 640 * 1024,
  gzip: 200 * 1024,
  brotli: 170 * 1024,
});

const fail = (message) => {
  console.error(`Bundle report failed: ${message}`);
  process.exitCode = 1;
};

try {
  statSync(indexPath);
  statSync(assetsDir);
} catch {
  fail('dist does not exist. Run npm run build first.');
  process.exit();
}

const indexHtml = readFileSync(indexPath, 'utf8');
const assetPath = (url) => {
  const normalized = decodeURIComponent(url.split(/[?#]/, 1)[0]).replaceAll('\\', '/');
  const marker = 'assets/';
  const offset = normalized.lastIndexOf(marker);
  return offset === -1 ? undefined : join(distDir, normalized.slice(offset));
};
const matches = (pattern) => [...indexHtml.matchAll(pattern)].map((match) => match[1]);
const entryUrls = matches(/<script\b[^>]*\btype=["']module["'][^>]*\bsrc=["']([^"']+\.js)["'][^>]*>/gi);
const preloadUrls = matches(/<link\b[^>]*\brel=["']modulepreload["'][^>]*\bhref=["']([^"']+\.js)["'][^>]*>/gi);
const cssUrls = matches(/<link\b[^>]*\brel=["']stylesheet["'][^>]*\bhref=["']([^"']+\.css)["'][^>]*>/gi);
const entryPath = entryUrls.length === 1 ? assetPath(entryUrls[0]) : undefined;

if (!entryPath) {
  fail(`expected one module entry in dist/index.html, found ${entryUrls.length}.`);
  process.exit();
}

// Vite's glob can silently omit an untracked file. The renderer then
// recovers with base finishes, so a successful build alone cannot prove
// that Pages received the lighting for every room and shared wall.
const lighting = join(process.cwd(), 'src/data/museum/lighting');
const readIndex = folder => JSON.parse(readFileSync(join(lighting, folder, 'index.json'), 'utf8'));
const stock = readIndex('').halls;
const route = JSON.parse(readFileSync(join(lighting, '../museumContinuousEnfiladeManifest.json'), 'utf8')).throughRoute.hallOrder;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const emitted = new Set(readdirSync(assetsDir).filter(file => file.endsWith('.bin'))
  .map(file => hash(readFileSync(join(assetsDir, file)))));
for (const hall of route) if (!stock[hall]) fail('Missing base lighting for ' + hall);
let checked = 0;
for (const folder of ['', 'studies', 'collection']) {
  const index = folder ? readIndex(folder) : stock;
  for (const [name, {bytes}] of Object.entries(index)) {
    const hall = folder === 'studies' ? route[name.endsWith('-g01') ? 0 : 1] : name;
    const path = join(folder, name + '.bin');
    const packed = readFileSync(join(lighting, path));
    if (!emitted.has(hash(packed))) fail('Lighting pack missing from dist or stale: ' + path);
    const raw = gunzipSync(packed);
    const header = JSON.parse(raw.toString('utf8', 4, 4 + raw.readUInt32LE()));
    if (raw.length !== bytes || header.version !== 1 || header.id !== hall || !route.includes(hall)) {
      fail('Invalid lighting pack for ' + hall + ' in ' + path);
    }
    checked++;
  }
}
console.log('Verified Museum lighting packs in dist:', checked);

const metric = (path) => {
  const bytes = readFileSync(path);
  return {
    raw: bytes.length,
    gzip: gzipSync(bytes).length,
    brotli: brotliCompressSync(bytes).length,
  };
};
const add = (items) => items.reduce((total, item) => ({
  raw: total.raw + item.raw,
  gzip: total.gzip + item.gzip,
  brotli: total.brotli + item.brotli,
}), {raw: 0, gzip: 0, brotli: 0});
const format = ({raw, gzip, brotli}) => `raw=${raw} gzip=${gzip} brotli=${brotli}`;

const jsFiles = readdirSync(assetsDir)
  .filter((name) => name.endsWith('.js'))
  .map((name) => ({name, path: join(assetsDir, name)}))
  .sort((left, right) => left.name.localeCompare(right.name));
const measuredJs = jsFiles.map((file) => ({...file, ...metric(file.path)}));
const initialPaths = [...new Set([entryPath, ...preloadUrls.map(assetPath).filter(Boolean)])];
const initialMetrics = add(initialPaths.map(metric));
const totalMetrics = add(measuredJs);
const entryMetrics = metric(entryPath);
const initialBudgetFailures = Object.entries(INITIAL_STATIC_JS_BUDGET)
  .filter(([key, budget]) => initialMetrics[key] > budget)
  .map(([key, budget]) => `${key}=${initialMetrics[key]} exceeds ${budget}`);
if (initialBudgetFailures.length) {
  fail(`initial static JS closure exceeds its release budget: ${initialBudgetFailures.join(', ')}.`);
}
const eagerlyLoadedPhilosopherChunks = initialPaths
  .map((path) => basename(path))
  .filter((name) => /^philosophers(?:-|\.|$)/u.test(name));
if (eagerlyLoadedPhilosopherChunks.length) {
  fail(`enriched philosopher data is eagerly loaded: ${eagerlyLoadedPhilosopherChunks.join(', ')}.`);
}

console.log('Philosophy Atlas bundle report');
console.log(`Entry JS: ${basename(entryPath)} ${format(entryMetrics)}`);
console.log(`Initial static JS closure: files=${initialPaths.length} ${format(initialMetrics)}`);
console.log(`Initial static JS budget: ${format(INITIAL_STATIC_JS_BUDGET)}`);
console.log(`Total emitted JS: files=${measuredJs.length} ${format(totalMetrics)}`);
console.log(`JS chunks under 5 KiB: ${measuredJs.filter(({raw}) => raw < 5120).length}`);

for (const cssUrl of cssUrls) {
  const path = assetPath(cssUrl);
  if (path) console.log(`Entry CSS: ${basename(path)} ${format(metric(path))}`);
}

console.log('Largest JS assets:');
for (const file of [...measuredJs].sort((left, right) => right.raw - left.raw).slice(0, 10)) {
  console.log(`  ${file.name} ${format(file)}`);
}
