'use client';

import React, { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';
import { MimeRecord } from './mime-db';

interface ServerConfigSnippetsProps {
  record: MimeRecord;
  onCopy: (text: string, actionId: string) => void;
  copiedAction: string | null;
}

type SnippetTab = 'nginx' | 'apache' | 'cloudflare' | 'node' | 'html';

export function ServerConfigSnippets({ record, onCopy, copiedAction }: ServerConfigSnippetsProps) {
  const [snippetTab, setSnippetTab] = useState<SnippetTab>('nginx');
  const bareExt = record.extension.replace(/^\./, '');
  const isTextLike = record.category === 'text' || record.mime.includes('json') || record.mime.includes('xml');
  const fullContentType = isTextLike ? `${record.mime}; charset=utf-8` : record.mime;
  const shouldForceDownload = record.riskLevel === 'high' && record.extension !== '.js' && record.extension !== '.mjs' && record.extension !== '.cjs';

  const snippets: Record<SnippetTab, { label: string; filename: string; code: string }> = {
    nginx: {
      label: 'Nginx',
      filename: 'mime.types / nginx.conf',
      code: `# Add inside http { types { ... } }
types {
    ${record.mime.padEnd(42)} ${bareExt};
}

# Security header (prevents MIME sniffing)
location ~* \\.${bareExt}$ {
    add_header X-Content-Type-Options "nosniff" always;${
      shouldForceDownload ? '\n    add_header Content-Disposition "attachment" always;' : ''
    }
}`,
    },
    apache: {
      label: 'Apache',
      filename: '.htaccess',
      code: `# Map ${record.extension} to canonical IANA MIME type
AddType ${record.mime} ${record.extension}

<FilesMatch "\\.${bareExt}$">
    Header always set X-Content-Type-Options "nosniff"${
      shouldForceDownload ? '\n    Header always set Content-Disposition "attachment"' : ''
    }
</FilesMatch>`,
    },
    cloudflare: {
      label: 'Cloudflare',
      filename: 'public/_headers',
      code: `/*.${bareExt}
  Content-Type: ${fullContentType}
  X-Content-Type-Options: nosniff${shouldForceDownload ? '\n  Content-Disposition: attachment' : ''}`,
    },
    node: {
      label: 'Node / Next.js',
      filename: 'route.ts / server.js',
      code: `// Web Fetch API (Next.js Route Handler / Cloudflare Worker)
return new Response(payload, {
  headers: {
    'Content-Type': '${fullContentType}',
    'X-Content-Type-Options': 'nosniff',${shouldForceDownload ? "\n    'Content-Disposition': 'attachment'," : ''}
  },
});`,
    },
    html: {
      label: 'HTML / Accept',
      filename: 'Form & Fetch Header',
      code: `<!-- Restrict file upload picker -->
<input type="file" accept="${record.mime},${record.extension}" />

<!-- HTTP Content Negotiation header -->
Accept: ${record.mime}`,
    },
  };

  const active = snippets[snippetTab];
  const copyId = `snippet-${snippetTab}-${record.extension}`;

  return (
    <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-sm">
      <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal size={15} className="text-[#6fa844]" />
          <span className="text-xs font-extrabold text-white uppercase tracking-wider">
            Server &amp; Code Config
          </span>
          <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
            ({active.filename})
          </span>
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          {(Object.keys(snippets) as SnippetTab[]).map((tabKey) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => setSnippetTab(tabKey)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                snippetTab === tabKey
                  ? 'bg-[#518231] text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {snippets[tabKey].label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onCopy(active.code, copyId)}
            className="ml-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors flex items-center gap-1 text-[11px] font-bold cursor-pointer"
          >
            {copiedAction === copyId ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
            <span>{copiedAction === copyId ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
      <div className="p-4 bg-slate-950">
        <pre className="text-xs text-slate-200 font-mono overflow-x-auto leading-relaxed">
          <code>{active.code}</code>
        </pre>
      </div>
    </div>
  );
}
