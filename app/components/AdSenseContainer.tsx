'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { isAdSenseBlockedPath } from './AdSenseScriptLoader';

interface AdSenseContainerProps {
  className?: string;
  style?: React.CSSProperties;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal' | 'vertical';
  layout?: string;
  layoutKey?: string;
  slot?: string;
  responsive?: boolean;
}

interface ResolvedSlotConfig {
  numericSlot?: string;
  minHeight: string;
  defaultFormat: 'auto' | 'rectangle' | 'horizontal' | 'vertical';
}

const DEFAULT_ADSENSE_CLIENT = 'ca-pub-9824094207004107';

/**
 * Maps symbolic layout placement keys to numeric Google AdSense ad-unit slot IDs
 * configured via NEXT_PUBLIC_ADSENSE_SLOT_* Cloudflare Build Variables.
 * - While unset, every container collapses to null (0px height, zero empty whitespace).
 * - Once numeric slot IDs are configured, each placement activates automatically with
 *   CLS-safe min-height reservations and clear "Advertisement" policy separation.
 */
const NAMED_SLOT_MAP: Record<string, ResolvedSlotConfig> = {
  calculator_content_top: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALC_TOP,
    minHeight: '100px',
    defaultFormat: 'horizontal',
  },
  calculator_content_bottom: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALC_BOTTOM,
    minHeight: '100px',
    defaultFormat: 'auto',
  },
  calculator_sidebar_1: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALC_SIDEBAR,
    minHeight: '250px',
    defaultFormat: 'vertical',
  },
  guide_content_bottom: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_BOTTOM,
    minHeight: '100px',
    defaultFormat: 'auto',
  },
  guide_sidebar: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_SIDEBAR,
    minHeight: '250px',
    defaultFormat: 'vertical',
  },
  tools_content_middle: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOLS_MIDDLE,
    minHeight: '100px',
    defaultFormat: 'horizontal',
  },
  tools_sidebar: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOLS_SIDEBAR,
    minHeight: '250px',
    defaultFormat: 'vertical',
  },
};

function resolveAdSlot(slot?: string): ResolvedSlotConfig {
  if (!slot) return { numericSlot: undefined, minHeight: '100px', defaultFormat: 'auto' };
  const trimmed = slot.trim();
  if (/^\d+$/.test(trimmed)) {
    return { numericSlot: trimmed, minHeight: '100px', defaultFormat: 'auto' };
  }
  const mapped = NAMED_SLOT_MAP[trimmed];
  if (mapped?.numericSlot && /^\d+$/.test(mapped.numericSlot.trim())) {
    return {
      numericSlot: mapped.numericSlot.trim(),
      minHeight: mapped.minHeight,
      defaultFormat: mapped.defaultFormat,
    };
  }
  return {
    numericSlot: undefined,
    minHeight: mapped?.minHeight || '100px',
    defaultFormat: mapped?.defaultFormat || 'auto',
  };
}

/**
 * Clean, policy-compliant, CLS-safe Google AdSense container.
 * - Properly initializes window.adsbygoogle so queued pushes execute once adsbygoogle.js loads.
 * - Guards against duplicate pushes and uses a route+slot key so SPA navigations refresh ads cleanly.
 * - Includes an unobtrusive "Advertisement" micro-label to prevent accidental clicks near tools.
 */
export function AdSenseContainer({
  className = '',
  style,
  format,
  layout,
  layoutKey,
  slot,
  responsive = true,
}: AdSenseContainerProps) {
  const pathname = usePathname();
  const adRef = useRef<HTMLModElement>(null);
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || DEFAULT_ADSENSE_CLIENT;
  const { numericSlot, minHeight, defaultFormat } = resolveAdSlot(slot);
  const resolvedFormat = format || defaultFormat;
  const isBlocked = isAdSenseBlockedPath(pathname);

  useEffect(() => {
    if (!clientId || !numericSlot || isBlocked) return;
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (document.querySelector('[data-nexus-404="true"]')) return;

    const el = adRef.current;
    if (!el || el.getAttribute('data-adsbygoogle-status')) return;

    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // Ignore AdSense push errors when ad blocker or script load delay is active
    }
  }, [clientId, numericSlot, isBlocked, pathname]);

  if (!clientId || !numericSlot || isBlocked) {
    return null;
  }

  const mergedStyle: React.CSSProperties = {
    minHeight,
    ...(style || {}),
  };

  return (
    <aside
      className={`adsense-unit-wrapper my-6 w-full overflow-hidden flex flex-col items-center justify-center ${className}`}
      aria-label="Advertisement"
    >
      <span className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-slate-400 dark:text-slate-500 select-none">
        Advertisement
      </span>
      <div className="w-full flex items-center justify-center" style={mergedStyle}>
        <ins
          key={`${pathname}-${numericSlot}`}
          ref={adRef}
          className="adsbygoogle w-full"
          style={{ display: 'block', minHeight, ...(style || {}) }}
          data-ad-client={clientId}
          data-ad-slot={numericSlot}
          data-ad-format={resolvedFormat}
          {...(layout ? { 'data-ad-layout': layout } : {})}
          {...(layoutKey ? { 'data-ad-layout-key': layoutKey } : {})}
          data-full-width-responsive={responsive ? 'true' : 'false'}
        />
      </div>
    </aside>
  );
}
