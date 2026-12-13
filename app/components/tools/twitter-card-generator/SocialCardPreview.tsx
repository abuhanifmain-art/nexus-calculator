"use client";

import React, { useState } from "react";
import {
  Monitor,
  Smartphone,
  Play,
  AppWindow,
  Image as ImageIcon,
  Sun,
  Moon,
  Sparkles,
  Scan,
  Download,
  MessageCircle,
  Repeat2,
  Heart,
  Share,
} from "lucide-react";
import {
  ImageMetrics,
  TwitterCardState,
  extractDomainName,
  sanitizeFilenameSegment,
} from "../../../../lib/utils/twitterCard";

export type XThemeMode = "light" | "dim" | "dark";
export type PreviewStyleMode = "x-modern" | "og-classic";

interface SocialCardPreviewProps {
  fields: TwitterCardState;
  previewImageSrc: string; // Supports local objectURL preview OR remote HTTPS twitter:image
  onRemoteImageMeasured?: (metrics: ImageMetrics) => void;
  onBannerPngDownloaded?: () => void;
}

const THEME_TOKENS: Record<
  XThemeMode,
  {
    shellBg: string;
    cardBg: string;
    border: string;
    text: string;
    muted: string;
    avatarBg: string;
    avatarText: string;
  }
> = {
  light: {
    shellBg: "#ffffff",
    cardBg: "#f7f9f9",
    border: "#cfd9de",
    text: "#0f1419",
    muted: "#536471",
    avatarBg: "#0f1419",
    avatarText: "#ffffff",
  },
  dim: {
    shellBg: "#15202b",
    cardBg: "#192734",
    border: "#38444d",
    text: "#f7f9f9",
    muted: "#8b98a5",
    avatarBg: "#1d9bf0",
    avatarText: "#ffffff",
  },
  dark: {
    shellBg: "#000000",
    cardBg: "#16181c",
    border: "#2f3336",
    text: "#e7e9ea",
    muted: "#71767b",
    avatarBg: "#e7e9ea",
    avatarText: "#000000",
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const test = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = word;
      if (lines.length >= maxLines - 1) break;
    } else {
      cur = test;
    }
  }
  if (cur) {
    const remainingIdx = words.join(" ").indexOf(cur);
    let last = lines.length >= maxLines - 1 && remainingIdx >= 0 ? words.join(" ").slice(remainingIdx) : cur;
    while (ctx.measureText(last).width > maxWidth && last.length > 4) {
      last = last.slice(0, -2).trimEnd() + "…";
    }
    lines.push(last);
  }
  return lines.slice(0, maxLines);
}

/**
 * Generates a crisp retina 1200x628 (Large/Player) or 800x800 (Summary) PNG social card
 * completely client-side via HTML5 Canvas 2D — zero uploads, instant download.
 */
export function downloadCanvasCardPng(fields: TwitterCardState, accentHex = "#10b981"): boolean {
  if (typeof document === "undefined") return false;
  const isSquare = fields.cardType === "summary";
  const W = isSquare ? 800 : 1200;
  const H = isSquare ? 800 : 628;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  // Deep slate gradient background
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#0b1120");
  grad.addColorStop(1, "#111827");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative grid lines
  ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Accent radial glow
  const glow = ctx.createRadialGradient(W * 0.85, H * 0.15, 20, W * 0.85, H * 0.15, W * 0.55);
  glow.addColorStop(0, "rgba(16, 185, 129, 0.28)");
  glow.addColorStop(1, "rgba(16, 185, 129, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Top accent bar
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, W, 12);

  const padX = isSquare ? 72 : 84;
  const domain = extractDomainName(fields.url);

  // Domain pill
  ctx.font = "700 24px system-ui, -apple-system, sans-serif";
  const pillText = (fields.ogSiteName.trim() || domain).toUpperCase();
  const pillW = Math.min(W - padX * 2, ctx.measureText(pillText).width + 44);
  ctx.fillStyle = "rgba(16, 185, 129, 0.18)";
  ctx.beginPath();
  ctx.roundRect(padX, isSquare ? 90 : 78, pillW, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#34d399";
  ctx.fillText(pillText, padX + 22, (isSquare ? 90 : 78) + 32);

  // Main Headline
  const titleText = fields.title.trim() || "Your Headline Goes Here";
  ctx.fillStyle = "#f8fafc";
  ctx.font = isSquare
    ? "800 54px system-ui, -apple-system, sans-serif"
    : "800 60px system-ui, -apple-system, sans-serif";
  const titleLines = wrapCanvasText(ctx, titleText, W - padX * 2, 3);
  let yCursor = isSquare ? 220 : 210;
  for (const line of titleLines) {
    ctx.fillText(line, padX, yCursor);
    yCursor += isSquare ? 68 : 74;
  }

  // Sub-description
  if (fields.description.trim()) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 28px system-ui, -apple-system, sans-serif";
    const descLines = wrapCanvasText(ctx, fields.description.trim(), W - padX * 2, 2);
    yCursor += 18;
    for (const dLine of descLines) {
      ctx.fillText(dLine, padX, yCursor);
      yCursor += 40;
    }
  }

  // Footer attribution (kept clear of bottom-left X overlay badge!)
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 24px ui-monospace, monospace";
  const footerRight = fields.site.trim() || domain;
  const rMetrics = ctx.measureText(footerRight);
  ctx.fillText(footerRight, W - padX - rMetrics.width, H - 54);

  const link = document.createElement("a");
  link.download = `x-card-${sanitizeFilenameSegment(domain)}-${W}x${H}.png`;
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export function SocialCardPreview({
  fields,
  previewImageSrc,
  onRemoteImageMeasured,
  onBannerPngDownloaded,
}: SocialCardPreviewProps) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [theme, setTheme] = useState<XThemeMode>("dark");
  const [styleMode, setStyleMode] = useState<PreviewStyleMode>("x-modern");
  const [showSafeZone, setShowSafeZone] = useState<boolean>(false);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  const tokens = THEME_TOKENS[theme];
  const domain = extractDomainName(fields.url);
  const displayName = fields.ogSiteName.trim() || fields.site.replace(/^@/, "") || "Your Brand";
  const displayHandle = fields.site.trim() || fields.creator.trim() || "@yourbrand";
  const hasImage = Boolean(previewImageSrc && failedImageUrl !== previewImageSrc);

  // Dynamic App Card store resolution
  const hasIos = Boolean(fields.appIdIphone.trim() || fields.appNameIphone.trim());
  const hasAndroid = Boolean(fields.appIdGooglePlay.trim() || fields.appNameGooglePlay.trim());
  const appTitle =
    fields.appNameIphone.trim() ||
    fields.appNameGooglePlay.trim() ||
    fields.appNameIpad.trim() ||
    fields.title.trim() ||
    "Your Mobile App";
  const storeBadge =
    hasIos && hasAndroid
      ? "App Store & Google Play"
      : hasAndroid
        ? "Google Play"
        : "App Store";
  const storeCta = hasAndroid && !hasIos ? "Install" : "Get";

  // Player aspect ratio (clamped safely)
  const pW = Number(fields.playerWidth);
  const pH = Number(fields.playerHeight);
  const playerAspect =
    Number.isFinite(pW) && Number.isFinite(pH) && pW > 0 && pH > 0
      ? Math.max(1, Math.min(2.4, pW / pH))
      : 16 / 9;

  const handleImgLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (
      onRemoteImageMeasured &&
      img.naturalWidth > 0 &&
      img.naturalHeight > 0 &&
      /^https?:\/\//i.test(previewImageSrc)
    ) {
      onRemoteImageMeasured({
        width: img.naturalWidth,
        height: img.naturalHeight,
        aspectRatio: img.naturalWidth / img.naturalHeight,
        source: "url",
      });
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
      {/* Preview Toolbar */}
      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        {/* Render Style Toggle: Modern X vs OG Cross-Platform */}
        <div className="inline-flex bg-slate-200/70 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setStyleMode("x-modern")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
              styleMode === "x-modern"
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            X Feed (2026)
          </button>
          <button
            type="button"
            onClick={() => setStyleMode("og-classic")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
              styleMode === "og-classic"
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            OG / LinkedIn / Classic
          </button>
        </div>

        {/* Device + Theme + Safe-Zone controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex bg-slate-200/70 dark:bg-slate-900 p-0.5 rounded-lg">
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              title="Desktop X Timeline (504px)"
              className={`p-1.5 rounded-md cursor-pointer ${
                device === "desktop" ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-xs" : "text-slate-500"
              }`}
            >
              <Monitor size={13} />
            </button>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              title="Mobile X App (340px)"
              className={`p-1.5 rounded-md cursor-pointer ${
                device === "mobile" ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-xs" : "text-slate-500"
              }`}
            >
              <Smartphone size={13} />
            </button>
          </div>

          <div className="inline-flex bg-slate-200/70 dark:bg-slate-900 p-0.5 rounded-lg text-[10px] font-bold">
            {(
              [
                ["light", Sun, "Light"],
                ["dim", Sparkles, "Dim"],
                ["dark", Moon, "Dark"],
              ] as const
            ).map(([tId, Icon, lbl]) => (
              <button
                key={tId}
                type="button"
                onClick={() => setTheme(tId)}
                title={`X ${lbl} theme`}
                className={`px-2 py-1 rounded-md flex items-center gap-1 cursor-pointer ${
                  theme === tId ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs" : "text-slate-500"
                }`}
              >
                <Icon size={11} />
                <span className="hidden sm:inline">{lbl}</span>
              </button>
            ))}
          </div>

          {fields.cardType !== "app" && (
            <button
              type="button"
              onClick={() => setShowSafeZone((s) => !s)}
              title="Overlay crop safe-zone & X pill guard"
              className={`px-2 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                showSafeZone
                  ? "bg-emerald-600/15 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                  : "border-slate-200 dark:border-slate-700 text-slate-500"
              }`}
            >
              <Scan size={12} /> Safe Zone
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Stage */}
      <div className="p-4 sm:p-5 bg-slate-100/80 dark:bg-slate-950/70 flex justify-center overflow-x-auto">
        <div
          style={{
            width: device === "mobile" ? "340px" : "504px",
            backgroundColor: tokens.shellBg,
            borderColor: tokens.border,
            color: tokens.text,
            transition: "width 0.25s ease",
          }}
          className="shrink-0 rounded-2xl border p-3.5 shadow-md text-left"
        >
          {/* Tweet Author Header */}
          <div className="flex items-start gap-2.5">
            <div
              style={{ backgroundColor: tokens.avatarBg, color: tokens.avatarText }}
              className="w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-sm shrink-0"
            >
              {(displayName[0] || "X").toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs flex-wrap">
                <span className="font-bold truncate">{displayName}</span>
                <span style={{ color: tokens.muted }} className="truncate">
                  {displayHandle} · 2m
                </span>
              </div>
              <p className="text-[13px] leading-snug mt-0.5 mb-2.5 break-words">
                Just shipped our latest update — check out the full walkthrough here:{" "}
                <span className="text-sky-500">{domain}</span>
              </p>

              {/* ── CARD TYPE 1: SUMMARY (Correct LEFT square thumbnail + RIGHT text!) ── */}
              {fields.cardType === "summary" && (
                <div
                  style={{ borderColor: tokens.border, backgroundColor: tokens.cardBg }}
                  className="rounded-2xl border overflow-hidden flex items-stretch min-h-[124px]"
                >
                  <div
                    style={{ borderColor: tokens.border }}
                    className="relative w-[124px] shrink-0 border-r bg-slate-800/40 flex items-center justify-center overflow-hidden"
                  >
                    {hasImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewImageSrc}
                        alt={fields.imageAlt || "Summary thumbnail preview"}
                        onLoad={handleImgLoad}
                        onError={() => setFailedImageUrl(previewImageSrc)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-slate-400">
                        <ImageIcon size={22} />
                        <span className="text-[9px] font-bold uppercase">1:1 Thumb</span>
                      </div>
                    )}
                    {showSafeZone && (
                      <div
                        className="absolute inset-2 border-2 border-dashed border-emerald-400 rounded-md pointer-events-none flex items-end justify-center pb-0.5"
                        aria-hidden="true"
                      >
                        <span className="text-[8px] font-mono bg-black/75 text-emerald-300 px-1 rounded">1:1 Safe</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 flex-1 min-w-0 flex flex-col justify-center gap-0.5">
                    <span style={{ color: tokens.muted }} className="text-[11px] truncate">
                      {domain}
                    </span>
                    <h4 className="text-[13px] font-bold leading-snug line-clamp-2">
                      {fields.title.trim() || "Your Card Title"}
                    </h4>
                    <p style={{ color: tokens.muted }} className="text-[12px] leading-snug line-clamp-2">
                      {fields.description.trim() || "Add a concise description (<= 200 chars) to preview."}
                    </p>
                  </div>
                </div>
              )}

              {/* ── CARD TYPE 2: SUMMARY LARGE IMAGE (Modern X Floating Pill vs Classic/OG Box) ── */}
              {fields.cardType === "summary_large_image" && (
                <div>
                  <div
                    style={{ borderColor: tokens.border, backgroundColor: tokens.cardBg }}
                    className="rounded-2xl border overflow-hidden"
                  >
                    <div className="relative aspect-[1.91/1] bg-slate-800/50 flex items-center justify-center overflow-hidden">
                      {hasImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={previewImageSrc}
                          alt={fields.imageAlt || "Large card preview"}
                          onLoad={handleImgLoad}
                          onError={() => setFailedImageUrl(previewImageSrc)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 text-slate-400 p-4 text-center">
                          <ImageIcon size={28} />
                          <span className="text-[10px] font-bold uppercase tracking-wider">
                            1200 × 628 Recommended (1.91:1)
                          </span>
                        </div>
                      )}

                      {/* Safe-Zone Crop Guide */}
                      {showSafeZone && (
                        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                          <div className="absolute inset-[8%] border-2 border-dashed border-emerald-400/90 rounded-lg">
                            <span className="absolute top-1 right-1.5 text-[9px] font-mono font-bold bg-black/80 text-emerald-300 px-1.5 py-0.5 rounded">
                              Safe Area (8% inset)
                            </span>
                          </div>
                          {styleMode === "x-modern" && (
                            <div className="absolute bottom-2.5 left-2.5 right-12 h-7 border border-amber-400 bg-amber-500/20 rounded-md" />
                          )}
                        </div>
                      )}

                      {/* Modern X 2025/2026 Floating Bottom-Left Overlay Badge */}
                      {styleMode === "x-modern" && (
                        <div className="absolute bottom-2.5 left-2.5 right-3 flex items-center">
                          <span className="inline-block max-w-full truncate px-2 py-0.5 rounded-md bg-black/78 text-white text-[12px] font-semibold backdrop-blur-xs shadow">
                            {fields.title.trim() || domain}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Classic / Open Graph Text Footer (LinkedIn, Facebook, Slack) */}
                    {styleMode === "og-classic" && (
                      <div style={{ borderColor: tokens.border }} className="p-3 border-t space-y-0.5">
                        <div style={{ color: tokens.muted }} className="text-[11px] uppercase tracking-wide truncate">
                          {domain}
                        </div>
                        <h4 className="text-[14px] font-bold leading-snug line-clamp-2">
                          {fields.title.trim() || "Your Card Title"}
                        </h4>
                        <p style={{ color: tokens.muted }} className="text-[12px] leading-snug line-clamp-2">
                          {fields.description.trim() || "Add a description to see Open Graph preview text."}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Modern X domain attribution directly beneath the card */}
                  {styleMode === "x-modern" && (
                    <div style={{ color: tokens.muted }} className="text-[11px] mt-1.5">
                      From {domain}
                    </div>
                  )}
                </div>
              )}

              {/* ── CARD TYPE 3: APP CARD (Dynamic iOS / Google Play) ── */}
              {fields.cardType === "app" && (
                <div
                  style={{ borderColor: tokens.border, backgroundColor: tokens.cardBg }}
                  className="rounded-2xl border p-3.5 flex items-center gap-3"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shrink-0 shadow-md">
                    <AppWindow size={28} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div style={{ color: tokens.muted }} className="text-[10px] font-bold uppercase tracking-wider">
                      {storeBadge}
                    </div>
                    <h4 className="text-sm font-bold truncate">{appTitle}</h4>
                    <p style={{ color: tokens.muted }} className="text-xs line-clamp-2 mt-0.5">
                      {fields.description.trim() || "Mobile app description pulled for your install card."}
                    </p>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-sky-500 text-white text-xs font-bold shrink-0">
                    {storeCta}
                  </span>
                </div>
              )}

              {/* ── CARD TYPE 4: PLAYER CARD (Respects actual playerWidth : playerHeight ratio!) ── */}
              {fields.cardType === "player" && (
                <div
                  style={{ borderColor: tokens.border, backgroundColor: tokens.cardBg }}
                  className="rounded-2xl border overflow-hidden"
                >
                  <div
                    style={{ aspectRatio: String(playerAspect) }}
                    className="relative bg-slate-950 flex items-center justify-center overflow-hidden"
                  >
                    {hasImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewImageSrc}
                        alt={fields.imageAlt || "Player poster preview"}
                        onLoad={handleImgLoad}
                        onError={() => setFailedImageUrl(previewImageSrc)}
                        className="w-full h-full object-cover opacity-70"
                      />
                    )}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                      <div className="w-14 h-14 rounded-full bg-sky-500/95 text-white flex items-center justify-center shadow-xl">
                        <Play size={24} className="ml-0.5 fill-white" />
                      </div>
                      {fields.playerWidth && fields.playerHeight && (
                        <span className="text-[10px] font-mono bg-black/75 text-white px-2 py-0.5 rounded-full">
                          {fields.playerWidth}&times;{fields.playerHeight} HTTPS iframe
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ borderColor: tokens.border }} className="p-3 border-t space-y-0.5">
                    <span style={{ color: tokens.muted }} className="text-[11px] truncate block">
                      {domain}
                    </span>
                    <h4 className="text-[13px] font-bold line-clamp-1">
                      {fields.title.trim() || "Embedded Media Player Title"}
                    </h4>
                    <p style={{ color: tokens.muted }} className="text-[12px] line-clamp-1">
                      {fields.description.trim() || "Embedded media summary."}
                    </p>
                  </div>
                </div>
              )}

              {/* Realistic Subtle Tweet Action Footer */}
              <div style={{ color: tokens.muted }} className="flex items-center justify-between pt-3 pr-4 text-[11px]">
                <span className="flex items-center gap-1"><MessageCircle size={13} /> 24</span>
                <span className="flex items-center gap-1"><Repeat2 size={14} /> 87</span>
                <span className="flex items-center gap-1"><Heart size={13} /> 412</span>
                <span className="flex items-center gap-1"><Share size={13} /></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer: 1-Click Retina PNG Social Card Generator */}
      <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">
          {styleMode === "x-modern" && fields.cardType === "summary_large_image"
            ? "Modern X hides descriptions on Large Image cards; keep key text inside the Safe Zone."
            : "Preview mirrors exact card geometry across X and Open Graph platforms."}
        </span>
        {fields.cardType !== "app" && (
          <button
            type="button"
            onClick={() => {
              if (downloadCanvasCardPng(fields) && onBannerPngDownloaded) {
                onBannerPngDownloaded();
              }
            }}
            className="px-2.5 py-1 rounded-lg bg-emerald-600/12 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
            title="Render and download a crisp PNG banner directly in your browser"
          >
            <Download size={12} />
            Generate {fields.cardType === "summary" ? "800×800" : "1200×628"} PNG Banner
          </button>
        )}
      </div>
    </div>
  );
}
