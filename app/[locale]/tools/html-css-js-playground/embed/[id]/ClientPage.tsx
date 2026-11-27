"use client";
import React, { useEffect, useState } from 'react';
import { getPlaygroundPen } from '@/lib/playgroundService';
import { PlaygroundEmbedClient } from '@/app/components/tools/html-css-js-playground/PlaygroundEmbedClient';

export default function PlaygroundEmbedShell({ initialId }: { initialId: string }) {
  const [penId, setPenId] = useState(initialId);
  const [pen, setPen] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = initialId === '__shell__' ? (window.location.pathname.split('/').filter(Boolean).pop() || '') : initialId;
    setPenId(id);
    if (!id || id === '__shell__') { setLoading(false); return; }
    getPlaygroundPen(id).then((res) => { setPen(res); setLoading(false); }).catch(() => setLoading(false));
  }, [initialId]);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading embed...</div>;
  if (!pen) return <div className="p-8 text-center text-slate-500">Embed pen not found.</div>;
  return <PlaygroundEmbedClient pen={pen} penId={penId} />;
}
