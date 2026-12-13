import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.join(process.cwd(), 'out');
const ROUTING_PATH = path.join(process.cwd(), 'i18n', 'routing.ts');
const MAX_ASSET_BYTES = 24.5 * 1024 * 1024;
const MAX_FILES_LIMIT = 20000;

if (!fs.existsSync(OUT_DIR)) {
  console.error('[cf-static] ERROR: out/ directory not found. Run next build first.');
  process.exit(1);
}

// 1. Remove any unused >20 MiB ort-wasm*.wasm emitted by onnxruntime-web
let prunedWasm = 0;
function pruneWasm(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) pruneWasm(full);
    else if (/^ort-wasm.*\.wasm$/i.test(entry.name)) {
      fs.unlinkSync(full);
      prunedWasm++;
    }
  }
}
pruneWasm(path.join(OUT_DIR, '_next'));
if (prunedWasm) console.log(`[cf-static] Pruned ${prunedWasm} unused ONNX WASM asset(s).`);

// 2. Parse i18n/routing.ts pathnames block for exact localized route mappings
const routingSrc = fs.readFileSync(ROUTING_PATH, 'utf8');
const exactMap = { es: new Map(), fr: new Map(), de: new Map() };
const blockRegex = /'([^']+)':\s*\{\s*en:\s*'([^']+)',\s*es:\s*'([^']+)',\s*fr:\s*'([^']+)',\s*de:\s*'([^']+)'\s*,?\s*\}/g;
let m;
while ((m = blockRegex.exec(routingSrc)) !== null) {
  const [, internal, , es, fr, de] = m;
  if (!internal.includes('[')) {
    if (es !== internal) exactMap.es.set(internal, es);
    if (fr !== internal) exactMap.fr.set(internal, fr);
    if (de !== internal) exactMap.de.set(internal, de);
  }
}
console.log(
  `[cf-static] Loaded localized pathname rules: es=${exactMap.es.size}, fr=${exactMap.fr.size}, de=${exactMap.de.size}`
);

// Prefix-based localized mappings (matches i18n/routing.ts pattern routes)
const PREFIX_RULES = {
  es: [
    ['/calculators/category/', '/calculadoras/categoria/'],
    ['/calculators/', '/calculadoras/'],
    ['/tools/', '/herramientas/'],
    ['/guides/', '/guias/'],
    ['/collections/', '/colecciones/'],
    ['/compare/', '/comparar/'],
    ['/community/category/', '/comunidad/categoria/'],
    ['/community/messages/', '/comunidad/mensajes/'],
    ['/community/', '/comunidad/'],
  ],
  fr: [
    ['/calculators/category/', '/calculatrices/categorie/'],
    ['/calculators/', '/calculatrices/'],
    ['/tools/', '/outils/'],
    ['/compare/', '/comparer/'],
    ['/community/category/', '/communaute/categorie/'],
    ['/community/', '/communaute/'],
  ],
  de: [
    ['/calculators/category/', '/rechner/kategorie/'],
    ['/calculators/', '/rechner/'],
    ['/tools/', '/werkzeuge/'],
    ['/guides/', '/anleitungen/'],
    ['/collections/', '/sammlungen/'],
    ['/compare/', '/vergleichen/'],
    ['/community/category/', '/gemeinschaft/kategorie/'],
    ['/community/messages/', '/gemeinschaft/nachrichten/'],
    ['/community/', '/gemeinschaft/'],
  ],
};

function resolveLocalizedPath(locale, internalPath) {
  const exact = exactMap[locale]?.get(internalPath);
  if (exact) return exact;
  for (const [fromPrefix, toPrefix] of PREFIX_RULES[locale] || []) {
    if (internalPath.startsWith(fromPrefix)) {
      return toPrefix + internalPath.slice(fromPrefix.length);
    }
  }
  return internalPath;
}

// 3. Relocate localized HTML & RSC .txt files under out/{es,fr,de} to their canonical localized paths
let movedCount = 0;
function collectFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

for (const locale of ['es', 'fr', 'de']) {
  const locDir = path.join(OUT_DIR, locale);
  if (!fs.existsSync(locDir)) continue;
  const files = collectFiles(locDir);

  for (const absFile of files) {
    const relFromLoc = '/' + path.relative(locDir, absFile).replace(/\\/g, '/');

    // Match top-level .html or .txt page file (e.g. /calculators/mortgage-calculator.html or .txt)
    const extMatch = relFromLoc.match(/^(.+)\.(html|txt)$/);
    if (!extMatch) continue;
    const [, rawBase, ext] = extMatch;

    // Preserve Next.js internal segment RSC files like /calculators/foo/__next.x.txt by remapping parent dir
    let internalRoute = rawBase;
    let suffix = `.${ext}`;
    const rscSegMatch = rawBase.match(/^(.+?)\/(__next\..+)$/);
    if (rscSegMatch) {
      internalRoute = rscSegMatch[1];
      suffix = `/${rscSegMatch[2]}.${ext}`;
    }

    // Do not touch embed routes or __shell__ or database-privacy
    if (
      internalRoute.startsWith('/embed/') ||
      internalRoute.startsWith('/database-privacy') ||
      internalRoute.includes('__shell__')
    ) {
      continue;
    }

    const localizedRoute = resolveLocalizedPath(locale, internalRoute);
    if (localizedRoute === internalRoute) continue;

    const destFile = path.join(locDir, localizedRoute.slice(1) + suffix);
    fs.mkdirSync(path.dirname(destFile), { recursive: true });
    if (fs.existsSync(absFile)) {
      fs.renameSync(absFile, destFile);
      movedCount++;
    }
  }

  // Clean up empty legacy internal directories (e.g. out/es/calculators) so unlocalized paths 301 via Worker
  function removeEmptyDirs(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) removeEmptyDirs(full);
    }
    if (dir !== locDir && fs.readdirSync(dir).length === 0) {
      fs.rmdirSync(dir);
    }
  }
  removeEmptyDirs(locDir);
}
console.log(`[cf-static] Relocated ${movedCount} localized static HTML/RSC files to canonical es/fr/de paths.`);

// 4. Write Cloudflare Workers Static Assets _headers file (zero Worker invocations!)
const headersContent = `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  X-XSS-Protection: 1; mode=block
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()

/en/embed/*
  ! X-Frame-Options
  Content-Security-Policy: frame-ancestors *

/es/embed/*
  ! X-Frame-Options
  Content-Security-Policy: frame-ancestors *

/fr/embed/*
  ! X-Frame-Options
  Content-Security-Policy: frame-ancestors *

/de/embed/*
  ! X-Frame-Options
  Content-Security-Policy: frame-ancestors *

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable

/icons/*
  Cache-Control: public, max-age=31536000, immutable

/wasm/*
  Content-Type: application/wasm
  Cache-Control: public, max-age=31536000, immutable

/images/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/favicon.ico
  Cache-Control: public, max-age=86400

/manifest.webmanifest
  X-Robots-Tag: noindex, nofollow

/feed.xml
  X-Robots-Tag: noindex, follow

/en/database-privacy*
  X-Robots-Tag: noindex, nofollow

/es/database-privacy*
  X-Robots-Tag: noindex, nofollow

/fr/database-privacy*
  X-Robots-Tag: noindex, nofollow

/de/database-privacy*
  X-Robots-Tag: noindex, nofollow
`;
fs.writeFileSync(path.join(OUT_DIR, '_headers'), headersContent, 'utf8');

// 5. Audit total file count & max asset size
const allOutFiles = collectFiles(OUT_DIR);
let maxSize = 0;
let maxFile = '';
for (const f of allOutFiles) {
  const sz = fs.statSync(f).size;
  if (sz > maxSize) {
    maxSize = sz;
    maxFile = path.relative(OUT_DIR, f);
  }
}
console.log(
  `[cf-static] Export audit: ${allOutFiles.length} / ${MAX_FILES_LIMIT} files | largest: ${(maxSize / 1048576).toFixed(2)} MiB (${maxFile})`
);
if (allOutFiles.length > MAX_FILES_LIMIT) {
  console.error(`[cf-static] ERROR: File count ${allOutFiles.length} exceeds Cloudflare 20,000 asset limit!`);
  process.exit(1);
}
if (maxSize > MAX_ASSET_BYTES) {
  console.error(`[cf-static] ERROR: Asset ${maxFile} exceeds Cloudflare 25 MiB per-file limit!`);
  process.exit(1);
}
