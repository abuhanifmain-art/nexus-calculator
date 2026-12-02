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
 * Maps symbolic layout placement keys to numeric Google AdSense ad-unit slot IDs.
 * Reads from NEXT_PUBLIC_ADSENSE_SLOT_* Cloudflare Build Variables with verified
 * production fallbacks so every placement renders reliably with zero missing slots.
 */
const NAMED_SLOT_MAP: Record<string, ResolvedSlotConfig> = {
  calculator_content_top: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALC_TOP || '8657542538',
    minHeight: '100px',
    defaultFormat: 'horizontal',
  },
  calculator_content_bottom: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALC_BOTTOM || '7384643919',
    minHeight: '100px',
    defaultFormat: 'auto',
  },
  calculator_sidebar_1: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALC_SIDEBAR || '9674360679',
    minHeight: '250px',
    defaultFormat: 'rectangle',
  },
  calculator_sidebar_sticky: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALC_SIDEBAR_STICKY || '9674360679',
    minHeight: '250px',
    defaultFormat: 'rectangle',
  },
  guide_content_bottom: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_BOTTOM || '6034498562',
    minHeight: '100px',
    defaultFormat: 'auto',
  },
  guide_sidebar: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_SIDEBAR || '8277518521',
    minHeight: '250px',
    defaultFormat: 'vertical',
  },
  tools_content_top: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOLS_TOP || '4202542142',
    minHeight: '90px',
    defaultFormat: 'horizontal',
  },
  tools_content_middle: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOLS_MIDDLE || '4202542142',
    minHeight: '100px',
    defaultFormat: 'horizontal',
  },
  tools_sidebar: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOLS_SIDEBAR || '2677707481',
    minHeight: '250px',
    defaultFormat: 'rectangle',
  },
  tools_sidebar_sticky: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOLS_SIDEBAR_STICKY || '2677707481',
    minHeight: '250px',
    defaultFormat: 'rectangle',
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
 * - Uses pure block layout (never flex) so AdSense always measures real availableWidth > 0.
 * - Skips pushing hidden/zero-width slots (e.g. mobile-hidden sidebars) to prevent
 *   `TagError: No slot size for availableWidth=0` from aborting the adsbygoogle queue.
 * - Guards against duplicate pushes and uses a route+slot key for clean SPA transitions.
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

    const timer = window.setTimeout(() => {
      if (document.querySelector('[data-nexus-404="true"]')) return;
      const el = adRef.current;
      if (!el || el.getAttribute('data-adsbygoogle-status')) return;

      // Never push into a display:none or 0px-width container (prevents availableWidth=0 TagError)
      const measuredWidth = el.offsetWidth || el.parentElement?.offsetWidth || 0;
      if (measuredWidth < 120) return;

      try {
        const w = window as unknown as { adsbygoogle?: unknown[] };
        w.adsbygoogle = w.adsbygoogle || [];
        w.adsbygoogle.push({});
      } catch {
        // Ignore AdSense push errors when ad blocker or script delay is active
      }
    }, 180);

    return () => window.clearTimeout(timer);
  }, [clientId, numericSlot, isBlocked, pathname]);

  if (!clientId || !numericSlot || isBlocked) {
    return null;
  }

  return (
    <aside
      className={`adsense-unit-wrapper my-6 block w-full text-center overflow-hidden ${className}`}
      aria-label="Advertisement"
    >
      <span className="adsense-label mb-1.5 text-[10px] font-medium uppercase tracking-widest text-slate-400 dark:text-slate-500 select-none">
        Advertisement
      </span>
      <div className="block w-full" style={{ minHeight }}>
        <ins
          key={`${pathname}-${slot || 'raw'}-${numericSlot}`}
          ref={adRef}
          className="adsbygoogle"
          style={
            responsive
              ? { display: 'block', width: '100%', minHeight, ...(style || {}) }
              : { display: 'inline-block', ...(style || {}) }
          }
          data-ad-client={clientId}
          data-ad-slot={numericSlot}
          {...(responsive ? { 'data-ad-format': resolvedFormat, 'data-full-width-responsive': 'true' } : {})}
          {...(layout ? { 'data-ad-layout': layout } : {})}
          {...(layoutKey ? { 'data-ad-layout-key': layoutKey } : {})}
        />
      </div>
    </aside>
  );
}
