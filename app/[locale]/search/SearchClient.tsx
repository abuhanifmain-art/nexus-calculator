"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { searchTools } from '@/lib/registry';
import { Link, resolveIntlHref } from '@/i18n/routing';
import { Search } from 'lucide-react';

export default function SearchClient({ locale }: { locale: string }) {
  const [inputVal, setInputVal] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQ = (params.get('q') || '').trim();
    if (initialQ) {
      setInputVal(initialQ);
      setQuery(initialQ.toLowerCase());
    }
  }, []);

  const results = useMemo(() => (query ? searchTools(query, 50) : []), [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    setQuery(trimmed.toLowerCase());
    const url = new URL(window.location.href);
    if (trimmed) url.searchParams.set('q', trimmed);
    else url.searchParams.delete('q');
    window.history.replaceState({}, '', url.toString());
  };

  return (
    <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-white dark:bg-slate-950 min-h-[60vh]">
      <div className="mb-8 border-b border-slate-200 dark:border-slate-800 pb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
          Search Tools &amp; Calculators
        </h1>
        <form action={`/${locale}/search`} method="GET" onSubmit={handleSubmit} className="relative max-w-xl group">
          <div className="absolute inset-y-0 start-0 ps-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          </div>
          <input
            type="text"
            name="q"
            value={inputVal}
            onChange={(e) => {
              setInputVal(e.target.value);
              setQuery(e.target.value.trim().toLowerCase());
            }}
            placeholder="Search calculators and developer tools..."
            className="w-full ps-12 pe-4 py-4 text-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm text-slate-900 dark:text-white"
            required
            autoFocus
          />
          <button
            type="submit"
            className="absolute inset-y-2 end-2 bg-[#518231] hover:bg-[#436a28] text-white px-6 font-medium rounded-lg transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      <div>
        {query ? (
          results.length > 0 ? (
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-slate-700 dark:text-slate-300">
                Found {results.length} result{results.length === 1 ? '' : 's'} for &quot;{query}&quot;
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((tool) => (
                  <Link
                    key={`${tool.type}-${tool.slug}`}
                    href={resolveIntlHref(tool.href)}
                    className="block border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-blue-200 dark:hover:border-blue-800 transition-colors hover:shadow-sm bg-white dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-slate-900 dark:text-white">{tool.title}</h3>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                          tool.type === 'developer-tool'
                            ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                            : tool.type === 'comparison'
                            ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
                            : tool.type === 'collection'
                            ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                            : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        {tool.type === 'developer-tool'
                          ? 'Tool'
                          : tool.type === 'comparison'
                          ? 'Compare'
                          : tool.type === 'collection'
                          ? 'Kit'
                          : 'Calc'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                      {tool.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Search className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h2 className="text-xl font-medium text-slate-800 dark:text-white mb-2">No results found</h2>
              <p className="text-slate-500 dark:text-slate-400">
                We couldn&apos;t find any tools matching &quot;{query}&quot;.
              </p>
            </div>
          )
        ) : (
          <div className="text-center py-16 text-slate-500 dark:text-slate-400">
            Enter a search term above to find calculators and developer tools.
          </div>
        )}
      </div>
    </main>
  );
}
