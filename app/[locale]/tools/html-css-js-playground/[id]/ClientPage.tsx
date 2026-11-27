"use client";
import React, { useEffect, useState } from 'react';
import { getPlaygroundPen } from '@/lib/playgroundService';
import { HtmlCssJsPlaygroundToolBase } from '@/app/components/tools/HtmlCssJsPlaygroundTool';

export default function PlaygroundPenClient({ initialId }: { initialId: string }) {
  const [penId, setPenId] = useState(initialId);
  const [pen, setPen] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = initialId === '__shell__' ? (window.location.pathname.split('/').filter(Boolean).pop() || '') : initialId;
    setPenId(id);
    if (!id || id === '__shell__') { setLoading(false); return; }
    getPlaygroundPen(id).then((res) => { setPen(res); setLoading(false); }).catch(() => setLoading(false));
  }, [initialId]);

  if (loading) return <div className="container mx-auto px-4 py-16 text-center text-slate-500">Loading Playground Pen...</div>;
  if (!pen) return <div className="container mx-auto px-4 py-16 text-center text-slate-500">Playground pen not found.</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-4">{pen.title || 'Nexus Playground Pen'}</h1>
        <p className="text-slate-600 dark:text-slate-400">View and edit this shared code snippet.</p>
      </div>
      <HtmlCssJsPlaygroundToolBase initialData={pen} penId={penId} />
    </div>
  );
}
