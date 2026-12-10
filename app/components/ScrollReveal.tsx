'use client';

import React from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * ScrollReveal — zero-CLS, zero-flicker section wrapper.
 * Renders content visible immediately on SSR and client hydration so crawlers
 * never read opacity-0 content and visitors never see already-visible sections
 * blink invisible when entering the viewport.
 */
export function ScrollReveal({ children, className = '' }: ScrollRevealProps) {
  return <div className={className}>{children}</div>;
}
