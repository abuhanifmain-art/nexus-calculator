/// <reference lib="webworker" />

import {
  parseCSV,
  buildColumnInfo,
  analyzeCSV,
  validateCSV,
  ParseOptions,
} from '@/app/components/tools/csv-viewer/utils';

export interface CsvWorkerParseRequest {
  type: 'parse';
  jobId: number;
  text?: string;
  buffer?: ArrayBuffer;
  encoding?: string;
  options?: ParseOptions;
}

self.onmessage = (e: MessageEvent<CsvWorkerParseRequest>) => {
  const msg = e.data;
  if (msg.type !== 'parse') return;

  const t0 = performance.now();
  try {
    let text = msg.text ?? '';
    let rawByteLength = text.length;

    if (msg.buffer) {
      rawByteLength = msg.buffer.byteLength;
      const enc = msg.encoding || 'utf-8';
      try {
        text = new TextDecoder(enc, { fatal: false }).decode(new Uint8Array(msg.buffer));
      } catch {
        text = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(msg.buffer));
      }
    }

    const parsed = parseCSV(text, msg.options);
    const columns = buildColumnInfo(parsed.headers, parsed.rows);
    const analytics = analyzeCSV(parsed.headers, parsed.rows, columns, rawByteLength);
    const validationErrors = validateCSV(parsed.headers, parsed.rows, parsed.errors);
    const elapsedMs = Math.round(performance.now() - t0);

    self.postMessage({
      type: 'parsed',
      jobId: msg.jobId,
      text: text.length <= 2_000_000 ? text : undefined, // Avoid duplicating giant >2MB strings across structured clone if unneeded
      rawByteLength,
      parsed,
      columns,
      analytics,
      validationErrors,
      elapsedMs,
    });
  } catch (err: unknown) {
    self.postMessage({
      type: 'error',
      jobId: msg.jobId,
      error: err instanceof Error ? err.message : 'Failed to parse CSV in worker.',
    });
  }
};
