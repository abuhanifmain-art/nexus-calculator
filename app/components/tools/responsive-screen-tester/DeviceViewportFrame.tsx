"use client";

import React, { useRef, useState } from "react";
import {
  RotateCw,
  ExternalLink,
  ShieldAlert,
  Eye,
  GripVertical,
  GripHorizontal,
} from "lucide-react";
import {
  BreakpointFrameworkId,
  DEFAULT_DEVICES,
  DevicePreset,
  clampViewportDimension,
  getActiveBreakpointLabel,
  getScaledBoxSize,
  openSizedPopoutWindow,
} from "./presets";
import type { FramePolicyResult } from "../../../../lib/utils/responsiveAudit";

export type SourceMode = "demo" | "url" | "sandbox";

interface DeviceViewportFrameProps {
  slotLabel: string;
  deviceName: string;
  selectedPresetId: string | null;
  width: number;
  height: number;
  pixelRatio: number;
  isRotated: boolean;
  zoom: number;
  frameworkId: BreakpointFrameworkId;
  sourceMode: SourceMode;
  activeUrl: string;
  srcDocHtml: string;
  reloadKey: number;
  iframeFilter?: string;
  showGrid: boolean;
  gridCols: "auto" | "12" | "4";
  showRuler: boolean;
  showBezel: boolean;
  resizable?: boolean;
  isActiveTarget?: boolean;
  framePolicy?: FramePolicyResult | null;
  isMixedContentHttp?: boolean;
  iframeRef?: React.RefObject<HTMLIFrameElement | null>;
  onSelectSlot?: () => void;
  onSelectPreset?: (preset: DevicePreset) => void;
  onRotate: () => void;
  onResize?: (nextW: number, nextH: number) => void;
  onIframeLoad?: () => void;
  onSwitchToDemo?: () => void;
}

function HorizontalRuler({ width, scale }: { width: number; scale: number }) {
  const scaledW = Math.round(width * scale);
  const step = width > 2000 ? 200 : 100;
  const minor = step / 2;
  const ticks: Array<{ pos: number; label?: string; major: boolean }> = [];
  for (let px = 0; px <= width; px += minor) {
    const isMajor = px % step === 0;
    ticks.push({
      pos: Math.round(px * scale),
      label: isMajor && px < width - 25 ? String(px) : undefined,
      major: isMajor,
    });
  }

  return (
    <svg
      width={scaledW}
      height={24}
      className="block bg-slate-900 border-b border-r border-slate-800 select-none pointer-events-none"
      aria-hidden="true"
    >
      {ticks.map((t, idx) => (
        <g key={idx}>
          <line
            x1={t.pos}
            y1={t.major ? 10 : 16}
            x2={t.pos}
            y2={24}
            stroke={t.major ? "#64748b" : "#334155"}
            strokeWidth={1}
          />
          {t.label && (
            <text x={t.pos + 3} y={11} fill="#94a3b8" fontSize="9" fontFamily="ui-monospace, monospace">
              {t.label}
            </text>
          )}
        </g>
      ))}
      <text
        x={Math.max(24, scaledW - 4)}
        y={11}
        textAnchor="end"
        fill="#34d399"
        fontSize="9"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        {width}px
      </text>
    </svg>
  );
}

function VerticalRuler({ height, scale }: { height: number; scale: number }) {
  const scaledH = Math.round(height * scale);
  const step = height > 1800 ? 200 : 100;
  const minor = step / 2;
  const ticks: Array<{ pos: number; label?: string; major: boolean }> = [];
  for (let px = 0; px <= height; px += minor) {
    const isMajor = px % step === 0;
    ticks.push({
      pos: Math.round(px * scale),
      label: isMajor && px > 0 && px < height - 20 ? String(px) : undefined,
      major: isMajor,
    });
  }

  return (
    <svg
      width={24}
      height={scaledH}
      className="block bg-slate-900 border-r border-b border-slate-800 select-none pointer-events-none"
      aria-hidden="true"
    >
      {ticks.map((t, idx) => (
        <g key={idx}>
          <line
            x1={t.major ? 10 : 16}
            y1={t.pos}
            x2={24}
            y2={t.pos}
            stroke={t.major ? "#64748b" : "#334155"}
            strokeWidth={1}
          />
          {t.label && (
            <text
              x={9}
              y={t.pos + 3}
              fill="#94a3b8"
              fontSize="8"
              fontFamily="ui-monospace, monospace"
              transform={`rotate(-90 9 ${t.pos + 3})`}
            >
              {t.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function DeviceViewportFrame({
  slotLabel,
  deviceName,
  selectedPresetId,
  width,
  height,
  pixelRatio,
  isRotated,
  zoom,
  frameworkId,
  sourceMode,
  activeUrl,
  srcDocHtml,
  reloadKey,
  iframeFilter,
  showGrid,
  gridCols,
  showRuler,
  showBezel,
  resizable = false,
  isActiveTarget = false,
  framePolicy,
  isMixedContentHttp = false,
  iframeRef,
  onSelectSlot,
  onSelectPreset,
  onRotate,
  onResize,
  onIframeLoad,
  onSwitchToDemo,
}: DeviceViewportFrameProps) {
  const [dismissedForUrl, setDismissedForUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<"x" | "y" | "xy" | null>(null);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    startW: number;
    startH: number;
  } | null>(null);

  const dismissedBlockOverlay = dismissedForUrl === activeUrl;

  const { scale, scaledWidth, scaledHeight } = getScaledBoxSize(width, height, zoom);
  const activeBp = getActiveBreakpointLabel(width, frameworkId);
  const rulerOffset = showRuler ? 24 : 0;
  const resolvedCols = gridCols === "auto" ? (width < 768 ? 4 : 12) : Number(gridCols);
  const isPhonePortrait = showBezel && width <= 460 && height > width;

  const isBlockedByPolicy =
    sourceMode === "url" &&
    !dismissedBlockOverlay &&
    (isMixedContentHttp || (framePolicy && !framePolicy.embeddable));

  const startDrag = (axis: "x" | "y" | "xy", e: React.PointerEvent) => {
    if (!resizable || !onResize) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(axis);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startW: width,
      startH: height,
    };

    const handleMove = (ev: PointerEvent) => {
      if (!dragStartRef.current) return;
      const dx = (ev.clientX - dragStartRef.current.clientX) / scale;
      const dy = (ev.clientY - dragStartRef.current.clientY) / scale;
      const nextW = axis === "y" ? dragStartRef.current.startW : clampViewportDimension(dragStartRef.current.startW + dx);
      const nextH = axis === "x" ? dragStartRef.current.startH : clampViewportDimension(dragStartRef.current.startH + dy);
      onResize(nextW, nextH);
    };

    const handleUp = () => {
      setIsDragging(null);
      dragStartRef.current = null;
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  return (
    <div
      onClick={onSelectSlot}
      className={`flex flex-col items-start shrink-0 rounded-2xl p-2.5 transition-colors ${
        isActiveTarget
          ? "bg-slate-900/90 ring-1 ring-emerald-500/60"
          : "bg-slate-900/40 ring-1 ring-slate-800/80"
      }`}
    >
      {/* Frame Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1 w-full"
        style={{ minWidth: Math.min(scaledWidth + rulerOffset, 320) }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded ${
              isActiveTarget
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {slotLabel}
          </span>
          {onSelectPreset ? (
            <select
              aria-label={`Select preset for ${slotLabel}`}
              value={selectedPresetId ?? "__custom__"}
              onChange={(e) => {
                const found = DEFAULT_DEVICES.find((d) => d.id === e.target.value);
                if (found) onSelectPreset(found);
              }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-950 text-white text-xs font-bold px-2 py-1 rounded-lg border border-slate-700 outline-none focus:border-emerald-500 max-w-[165px] cursor-pointer"
            >
              {!selectedPresetId && <option value="__custom__">{deviceName}</option>}
              {DEFAULT_DEVICES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.width}×{d.height})
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs font-bold text-white truncate max-w-[160px]">{deviceName}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-300 shrink-0">
          <span className="font-bold text-white">
            {width}&times;{height}
          </span>
          <span className="text-[10px] text-slate-500">{pixelRatio}x</span>
          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-sans font-bold">
            {activeBp.split(" ")[0]}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRotate();
            }}
            className={`p-1 rounded-md border transition-colors ${
              isRotated
                ? "bg-emerald-600/20 border-emerald-500/50 text-emerald-400"
                : "bg-slate-800 border-slate-700 text-slate-300 hover:text-white"
            }`}
            title={`Rotate orientation (${width > height ? "Landscape" : "Portrait"})`}
          >
            <RotateCw size={12} />
          </button>
          {sourceMode === "url" && activeUrl && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openSizedPopoutWindow(activeUrl, width, height);
              }}
              className="p-1 rounded-md bg-slate-800 border border-slate-700 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors"
              title={`Open ${width}×${height} sized popout window (bypasses X-Frame-Options)`}
            >
              <ExternalLink size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Math-Safe Scaled Container Box (Exact layout footprint = scaledWidth x scaledHeight, NEVER clips left!) */}
      <div
        className="relative"
        style={{
          width: `${scaledWidth + rulerOffset + (resizable ? 14 : 0)}px`,
          height: `${scaledHeight + rulerOffset + (resizable ? 14 : 0)}px`,
        }}
      >
        {/* Crisp Screen-Space Pixel Rulers */}
        {showRuler && (
          <>
            <div
              className="absolute top-0 left-0 w-6 h-6 bg-slate-900 border-r border-b border-slate-800 flex items-center justify-center text-[8px] font-mono text-slate-500 select-none"
              aria-hidden="true"
            >
              px
            </div>
            <div className="absolute top-0 left-6">
              <HorizontalRuler width={width} scale={scale} />
            </div>
            <div className="absolute top-6 left-0">
              <VerticalRuler height={height} scale={scale} />
            </div>
          </>
        )}

        {/* Scaled Viewport Wrapper */}
        <div
          className="absolute overflow-hidden"
          style={{
            top: `${rulerOffset}px`,
            left: `${rulerOffset}px`,
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
            borderRadius: showBezel ? "16px" : "6px",
          }}
        >
          <div
            className="relative bg-white"
            style={{
              width: `${width}px`,
              height: `${height}px`,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            {/* Dynamic Phone Notch Pill (cosmetic bezel mode only) */}
            {isPhonePortrait && (
              <div
                className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 bg-slate-950/90 rounded-full z-30 pointer-events-none flex items-center justify-end pr-2"
                aria-hidden="true"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
              </div>
            )}

            {/* Outer Bezel Frame */}
            <div
              className={`absolute inset-0 z-30 pointer-events-none ${
                showBezel
                  ? "rounded-[18px] border-[6px] border-slate-800 shadow-2xl"
                  : "rounded-[4px] border border-slate-700"
              }`}
            />

            {/* Column Grid Overlay */}
            {showGrid && (
              <div
                className="absolute inset-0 z-20 pointer-events-none grid gap-3 px-3"
                style={{ gridTemplateColumns: `repeat(${resolvedCols}, minmax(0, 1fr))` }}
                aria-hidden="true"
              >
                {Array.from({ length: resolvedCols }).map((_, i) => (
                  <div key={i} className="h-full bg-rose-500/12 border-x border-rose-500/25" />
                ))}
              </div>
            )}

            {/* Pointer-Shield Overlay during drag so iframe cannot swallow mousemove */}
            {isDragging && (
              <div className="absolute inset-0 z-40 bg-emerald-500/10 flex items-center justify-center">
                <div className="bg-slate-950/95 text-emerald-400 font-mono text-base font-extrabold px-4 py-2 rounded-xl border border-emerald-500/50 shadow-xl">
                  {width} &times; {height} px
                </div>
              </div>
            )}

            {/* Blocked Framing / Mixed-Content Actionable Overlay */}
            {isBlockedByPolicy ? (
              <div className="w-full h-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center select-text">
                <div className="max-w-sm space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                    <ShieldAlert size={24} />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-sm font-extrabold text-white">
                      {isMixedContentHttp
                        ? "Mixed Content Blocked (HTTP on HTTPS)"
                        : "Iframe Embedding Blocked by Target Site"}
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {isMixedContentHttp
                        ? "Browsers block insecure http:// external websites inside HTTPS iframes. Switch the URL to https:// or open a sized popout window."
                        : framePolicy?.reason}
                    </p>
                    {framePolicy?.blockingHeader && (
                      <code className="block text-[11px] font-mono bg-slate-900 border border-slate-800 text-amber-300 px-3 py-2 rounded-lg break-all">
                        {framePolicy.blockingHeader}
                      </code>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openSizedPopoutWindow(activeUrl, width, height);
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <ExternalLink size={14} /> Open Live Popout Window ({width}&times;{height})
                    </button>
                    <div className="flex items-center justify-center gap-3 pt-1">
                      {onSwitchToDemo && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSwitchToDemo();
                          }}
                          className="text-[11px] font-semibold text-emerald-400 hover:underline cursor-pointer"
                        >
                          Use Interactive Demo
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDismissedForUrl(activeUrl);
                        }}
                        className="text-[11px] font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        <Eye size={12} /> Show Raw Iframe Anyway
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : sourceMode === "url" ? (
              <iframe
                key={`url-${activeUrl}-${reloadKey}`}
                ref={iframeRef}
                src={activeUrl}
                title={`${slotLabel} — ${activeUrl}`}
                className="w-full h-full border-none bg-white"
                style={iframeFilter ? { filter: iframeFilter } : undefined}
                onLoad={onIframeLoad}
              />
            ) : sourceMode === "demo" ? (
              <iframe
                key={`demo-${reloadKey}`}
                ref={iframeRef}
                srcDoc={srcDocHtml}
                title={`${slotLabel} — Interactive Responsive Showcase`}
                sandbox="allow-scripts allow-same-origin"
                className="w-full h-full border-none bg-white"
                style={iframeFilter ? { filter: iframeFilter } : undefined}
                onLoad={onIframeLoad}
              />
            ) : (
              /* User HTML/CSS Sandbox: strictly sandboxed WITHOUT allow-same-origin for XSS isolation */
              <iframe
                key={`sandbox-${reloadKey}`}
                ref={iframeRef}
                srcDoc={srcDocHtml}
                title={`${slotLabel} — Live HTML/CSS Sandbox`}
                sandbox="allow-scripts allow-forms"
                className="w-full h-full border-none bg-white"
                style={iframeFilter ? { filter: iframeFilter } : undefined}
                onLoad={onIframeLoad}
              />
            )}
          </div>
        </div>

        {/* Live Drag-to-Resize Handles (Single Device Mode) */}
        {resizable && onResize && (
          <>
            {/* Right edge horizontal handle */}
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Drag to resize viewport width"
              title="Drag horizontally to resize viewport width"
              onPointerDown={(e) => startDrag("x", e)}
              className="absolute flex items-center justify-center w-3.5 cursor-ew-resize group hover:bg-emerald-500/20 rounded-r-md transition-colors"
              style={{
                top: `${rulerOffset}px`,
                left: `${rulerOffset + scaledWidth}px`,
                height: `${scaledHeight}px`,
              }}
            >
              <GripVertical size={12} className="text-slate-500 group-hover:text-emerald-400" />
            </div>

            {/* Bottom edge vertical handle */}
            <div
              role="separator"
              aria-orientation="horizontal"
              aria-label="Drag to resize viewport height"
              title="Drag vertically to resize viewport height"
              onPointerDown={(e) => startDrag("y", e)}
              className="absolute flex items-center justify-center h-3.5 cursor-ns-resize group hover:bg-emerald-500/20 rounded-b-md transition-colors"
              style={{
                top: `${rulerOffset + scaledHeight}px`,
                left: `${rulerOffset}px`,
                width: `${scaledWidth}px`,
              }}
            >
              <GripHorizontal size={12} className="text-slate-500 group-hover:text-emerald-400" />
            </div>

            {/* Bottom-right corner handle */}
            <div
              title="Drag corner to resize width and height"
              onPointerDown={(e) => startDrag("xy", e)}
              className="absolute w-3.5 h-3.5 cursor-nwse-resize flex items-center justify-center group"
              style={{
                top: `${rulerOffset + scaledHeight}px`,
                left: `${rulerOffset + scaledWidth}px`,
              }}
            >
              <span className="w-2 h-2 rounded-full bg-slate-600 group-hover:bg-emerald-400 transition-colors" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
