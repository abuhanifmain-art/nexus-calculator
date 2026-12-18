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
  /**
   * When true, defers `adsbygoogle.push({})` until the ad container scrolls within
   * `lazyRootMargin` of the viewport. Prevents 0%–3% Active View unviewed requests
   * from dragging down domain-wide RTB eCPM bids.
   */
  lazy?: boolean;
  lazyRootMargin?: string;
}

interface ResolvedSlotConfig {
  numericSlot?: string;
  minHeight: string;
  defaultFormat: 'auto' | 'rectangle' | 'horizontal' | 'vertical';
  defaultLazy: boolean;
}

const DEFAULT_ADSENSE_CLIENT = 'ca-pub-9824094207004107';

/**
 * Maps symbolic layout placement keys to numeric Google AdSense ad-unit slot IDs.
 * Reads from NEXT_PUBLIC_ADSENSE_SLOT_* Cloudflare Build Variables with verified
 * production fallbacks so every placement renders reliably with zero missing slots.
 *
 * Below-the-fold units default to `defaultLazy: true` (IntersectionObserver) so
 * AdSense never counts dead 0%-viewability impressions when visitors don't scroll.
 */
const NAMED_SLOT_MAP: Record<string, ResolvedSlotConfig> = {
  home_content_top: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP || '8657542538',
    minHeight: '100px',
    defaultFormat: 'horizontal',
    defaultLazy: false,
  },
  calculator_content_top: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALC_TOP || '8657542538',
    minHeight: '100px',
    defaultFormat: 'horizontal',
    defaultLazy: false,
  },
  calculator_content_bottom: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALC_BOTTOM || '7384643919',
    minHeight: '100px',
    defaultFormat: 'auto',
    defaultLazy: true,
  },
  calculator_sidebar_1: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALC_SIDEBAR || '9674360679',
    minHeight: '250px',
    defaultFormat: 'rectangle',
    defaultLazy: false,
  },
  calculator_sidebar_sticky: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALC_SIDEBAR_STICKY || '9674360679',
    minHeight: '250px',
    defaultFormat: 'vertical',
    defaultLazy: true,
  },
  guide_content_bottom: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_BOTTOM || '6034498562',
    minHeight: '100px',
    defaultFormat: 'auto',
    defaultLazy: true,
  },
  guide_sidebar: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_SIDEBAR || '8277518521',
    minHeight: '250px',
    defaultFormat: 'vertical',
    defaultLazy: false,
  },
  tools_content_top: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOLS_TOP || '4202542142',
    minHeight: '90px',
    defaultFormat: 'horizontal',
    defaultLazy: false,
  },
  tools_content_middle: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOLS_MIDDLE || '4202542142',
    minHeight: '100px',
    defaultFormat: 'horizontal',
    defaultLazy: true,
  },
  tools_sidebar: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOLS_SIDEBAR || '2677707481',
    minHeight: '250px',
    defaultFormat: 'rectangle',
    defaultLazy: false,
  },
  tools_sidebar_sticky: {
    numericSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOLS_SIDEBAR_STICKY || '2677707481',
    minHeight: '250px',
    defaultFormat: 'vertical',
    defaultLazy: true,
  },
};

export function resolveAdSlot(slot?: string): ResolvedSlotConfig {
  if (!slot) {
    return { numericSlot: undefined, minHeight: '100px', defaultFormat: 'auto', defaultLazy: false };
  }
  const trimmed = slot.trim();
  if (/^\d+$/.test(trimmed)) {
    return { numericSlot: trimmed, minHeight: '100px', defaultFormat: 'auto', defaultLazy: false };
  }
  const mapped = NAMED_SLOT_MAP[trimmed];
  if (mapped?.numericSlot && /^\d+$/.test(mapped.numericSlot.trim())) {
    return {
      numericSlot: mapped.numericSlot.trim(),
      minHeight: mapped.minHeight,
      defaultFormat: mapped.defaultFormat,
      defaultLazy: mapped.defaultLazy,
    };
  }
  return {
    numericSlot: undefined,
    minHeight: mapped?.minHeight || '100px',
    defaultFormat: mapped?.defaultFormat || 'auto',
    defaultLazy: mapped?.defaultLazy || false,
  };
}

/**
 * Clean, policy-compliant, CLS-safe Google AdSense container.
 * - Uses pure block layout (never flex) so AdSense always measures real availableWidth > 0.
 * - Below-the-fold units lazy-load via IntersectionObserver (rootMargin 250px) to protect
 *   Active View Viewability (>70%) and prevent dead 0%-viewable RTB requests.
 * - Uses ResizeObserver recovery so delayed layout paints never drop impressions, while
 *   strictly skipping hidden/zero-width containers (preventing `availableWidth=0` TagError).
 */
export function AdSenseContainer({
  className = '',
  style,
  format,
  layout,
  layoutKey,
  slot,
  responsive = true,
  lazy,
  lazyRootMargin = '250px 0px',
}: AdSenseContainerProps) {
  const pathname = usePathname();
  const wrapperRef = useRef<HTMLElement>(null);
  const adRef = useRef<HTMLModElement>(null);
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || DEFAULT_ADSENSE_CLIENT;
  const { numericSlot, minHeight, defaultFormat, defaultLazy } = resolveAdSlot(slot);
  const resolvedFormat = format || defaultFormat;
  const shouldLazyLoad = typeof lazy === 'boolean' ? lazy : defaultLazy;
  const isBlocked = isAdSenseBlockedPath(pathname);

  useEffect(() => {
    if (!clientId || !numericSlot || isBlocked) return;
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    let cancelled = false;
    let pushed = false;
    let rafId: number | null = null;
    let resizeObs: ResizeObserver | null = null;
    let interObs: IntersectionObserver | null = null;

    const tryPushAd = (): boolean => {
      if (cancelled || pushed) return true;
      if (document.querySelector('[data-nexus-404="true"]')) return true;
      const el = adRef.current;
      if (!el || el.getAttribute('data-adsbygoogle-status')) {
        pushed = true;
        return true;
      }

      // Never push into a display:none or 0px-width container (prevents availableWidth=0 TagError)
      const measuredWidth = el.offsetWidth || el.parentElement?.offsetWidth || 0;
      if (measuredWidth < 120) return false;

      pushed = true;
      try {
        const w = window as unknown as { adsbygoogle?: unknown[] };
        w.adsbygoogle = w.adsbygoogle || [];
        w.adsbygoogle.push({});
      } catch {
        // Ignore AdSense push errors when ad blocker or script delay is active
      }
      return true;
    };

    const armPushWithResizeFallback = () => {
      if (cancelled || pushed) return;
      rafId = window.requestAnimationFrame(() => {
        if (tryPushAd()) return;
        const target = adRef.current?.parentElement || wrapperRef.current;
        if (target && typeof ResizeObserver !== 'undefined') {
          resizeObs = new ResizeObserver(() => {
            if (tryPushAd() && resizeObs) {
              resizeObs.disconnect();
              resizeObs = null;
            }
          });
          resizeObs.observe(target);
        }
      });
    };

    if (shouldLazyLoad && typeof IntersectionObserver !== 'undefined' && wrapperRef.current) {
      interObs = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            interObs?.disconnect();
            interObs = null;
            armPushWithResizeFallback();
          }
        },
        { rootMargin: lazyRootMargin, threshold: 0.01 }
      );
      interObs.observe(wrapperRef.current);
    } else {
      armPushWithResizeFallback();
    }

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (resizeObs) resizeObs.disconnect();
      if (interObs) interObs.disconnect();
    };
  }, [clientId, numericSlot, isBlocked, pathname, shouldLazyLoad, lazyRootMargin]);

  if (!clientId || !numericSlot || isBlocked) {
    return null;
  }

  return (
    <aside
      ref={wrapperRef}
      className={`adsense-unit-wrapper my-6 block w-full text-center overflow-hidden ${className}`}
      aria-label="Advertisement"
    >
      <span className="adsense-label mb-1.5 block text-[10px] font-medium uppercase tracking-widest text-slate-400 dark:text-slate-500 select-none">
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
