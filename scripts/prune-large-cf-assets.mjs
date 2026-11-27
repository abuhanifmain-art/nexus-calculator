import fs from 'node:fs';
import path from 'node:path';

const MAX_BYTES = 24.5 * 1024 * 1024;
const roots = [
  path.join(process.cwd(), '.next', 'static'),
  path.join(process.cwd(), '.next', 'server', 'chunks', 'static'),
];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (/^ort-wasm.*\.wasm$/i.test(entry.name)) {
      const sizeMiB = (fs.statSync(full).size / (1024 * 1024)).toFixed(2);
      fs.unlinkSync(full);
      console.log(`[cf-prune] Removed unused ONNX WASM asset (${sizeMiB} MiB): ${path.relative(process.cwd(), full)}`);
    } else {
      const size = fs.statSync(full).size;
      if (size > MAX_BYTES) {
        const sizeMiB = (size / (1024 * 1024)).toFixed(2);
        console.warn(`[cf-prune] WARNING: Large static asset (${sizeMiB} MiB > 24.5 MiB): ${path.relative(process.cwd(), full)}`);
      }
    }
  }
}

for (const root of roots) {
  walk(root);
}
