export interface SandboxTemplate {
  id: string;
  name: string;
  description: string;
  html: string;
}

/**
 * Generates a self-contained HTML5 + pure CSS @media Interactive Responsive Showcase
 * rendered inside a genuine <iframe srcDoc> so real viewport media queries fire at
 * 320px, 640px, 768px, 1024px, and 1280px—never breaking on desktop monitors.
 */
export function buildInteractiveDemoHtml(opts: { dark: boolean; fontScalePercent: number }): string {
  const { dark, fontScalePercent } = opts;
  const rootPct = Math.max(75, Math.min(200, Math.round(fontScalePercent || 100)));

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="Interactive Responsive Showcase verifying real CSS media queries, fluid grids, WCAG 320px reflow, and touch targets." />
  <meta name="theme-color" content="${dark ? '#0f172a' : '#059669'}" />
  <link rel="canonical" href="https://www.nexuscalculator.net/en/tools/responsive-screen-tester" />
  <title>Responsive Studio Live Demo</title>
  <style>
    :root {
      font-size: ${rootPct}%;
      --bg: ${dark ? '#0b1120' : '#ffffff'};
      --surface: ${dark ? '#111827' : '#f8fafc'};
      --border: ${dark ? '#1f2937' : '#e2e8f0'};
      --text: ${dark ? '#f1f5f9' : '#0f172a'};
      --muted: ${dark ? '#94a3b8' : '#475569'};
      --accent: #10b981;
      --accent-dark: #059669;
      --pill-bg: ${dark ? 'rgba(16,185,129,0.16)' : '#ecfdf5'};
      --pill-text: ${dark ? '#34d399' : '#047857'};
    }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      line-height: 1.5;
      overflow-x: clip;
    }
    .container {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      padding: 0 1rem;
    }
    /* Sticky top bar + live breakpoint telemetry */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: var(--bg);
      border-bottom: 1px solid var(--border);
    }
    .nav-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      min-height: 3.75rem;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 800;
      font-size: 0.95rem;
      letter-spacing: -0.02em;
      white-space: nowrap;
    }
    .brand-dot {
      width: 1.5rem;
      height: 1.5rem;
      border-radius: 0.5rem;
      background: linear-gradient(135deg, #10b981, #047857);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 0.75rem;
      font-weight: 900;
    }
    .desktop-nav {
      display: none;
      gap: 1.25rem;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--muted);
    }
    .desktop-nav a {
      color: inherit;
      text-decoration: none;
    }
    .desktop-nav a:hover { color: var(--accent); }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0.5rem 0.95rem;
      border-radius: 0.65rem;
      font-size: 0.85rem;
      font-weight: 700;
      cursor: pointer;
      border: 1px solid transparent;
      text-decoration: none;
      transition: transform 0.15s ease, opacity 0.15s ease;
    }
    .btn:active { transform: scale(0.97); }
    .btn-primary { background: var(--accent-dark); color: #fff; }
    .btn-outline { background: transparent; border-color: var(--border); color: var(--text); }
    .menu-toggle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      border-radius: 0.65rem;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font-size: 1.1rem;
      cursor: pointer;
    }
    .mobile-drawer {
      display: none;
      padding: 0.75rem 1rem 1rem;
      border-top: 1px solid var(--border);
      background: var(--surface);
      flex-direction: column;
      gap: 0.5rem;
    }
    .mobile-drawer.open { display: flex; }
    .mobile-drawer a {
      padding: 0.6rem 0.75rem;
      border-radius: 0.5rem;
      color: var(--text);
      text-decoration: none;
      font-weight: 600;
      font-size: 0.9rem;
      background: var(--bg);
      border: 1px solid var(--border);
    }

    /* Live viewport telemetry strip */
    .telemetry {
      background: var(--pill-bg);
      color: var(--pill-text);
      border-bottom: 1px solid var(--border);
      padding: 0.45rem 1rem;
      font-size: 0.75rem;
      font-weight: 700;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .bp-badge {
      display: inline-block;
      padding: 0.15rem 0.55rem;
      border-radius: 999px;
      background: var(--accent-dark);
      color: #fff;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.7rem;
    }

    /* Hero */
    .hero {
      padding: 2rem 0 1.75rem;
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.5rem;
      align-items: center;
    }
    .hero h1 {
      margin: 0.5rem 0 0.75rem;
      font-size: clamp(1.55rem, 4.2vw, 2.75rem);
      line-height: 1.15;
      letter-spacing: -0.03em;
    }
    .hero p {
      margin: 0 0 1.25rem;
      color: var(--muted);
      font-size: 0.95rem;
      max-width: 58ch;
    }
    .cta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.65rem;
    }
    .hero-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 1rem;
      padding: 1.15rem;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.75rem;
      margin-top: 0.75rem;
    }
    .kpi {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 0.75rem;
      padding: 0.75rem;
    }
    .kpi-label { font-size: 0.7rem; color: var(--muted); font-weight: 600; text-transform: uppercase; }
    .kpi-val { font-size: 1.2rem; font-weight: 800; margin-top: 0.2rem; }

    /* Responsive Feature Grid (1 -> 2 -> 3 cols via real @media!) */
    .section { padding: 1.25rem 0; }
    .section-title { font-size: 1.15rem; font-weight: 800; margin: 0 0 0.85rem; }
    .feature-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 0.9rem;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 0.9rem;
      padding: 1.05rem;
    }
    .card h3 { margin: 0 0 0.35rem; font-size: 0.95rem; }
    .card p { margin: 0; font-size: 0.82rem; color: var(--muted); }
    .chip {
      display: inline-block;
      font-size: 0.68rem;
      font-weight: 800;
      text-transform: uppercase;
      padding: 0.15rem 0.5rem;
      border-radius: 0.4rem;
      background: var(--pill-bg);
      color: var(--pill-text);
      margin-bottom: 0.5rem;
    }

    /* Responsive Table Wrapper */
    .table-wrap {
      width: 100%;
      overflow-x: auto;
      border: 1px solid var(--border);
      border-radius: 0.85rem;
      background: var(--surface);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.82rem;
      min-width: 460px;
    }
    th, td {
      padding: 0.65rem 0.85rem;
      text-align: left;
      border-bottom: 1px solid var(--border);
    }
    th { font-size: 0.72rem; text-transform: uppercase; color: var(--muted); }
    tr:last-child td { border-bottom: none; }

    footer {
      margin-top: 1.5rem;
      padding: 1.25rem 0 2rem;
      border-top: 1px solid var(--border);
      text-align: center;
      font-size: 0.78rem;
      color: var(--muted);
    }

    /* REAL CSS MEDIA QUERIES — fire accurately inside iframe srcDoc! */
    @media (min-width: 640px) {
      .container { padding: 0 1.5rem; }
      .feature-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (min-width: 768px) {
      .desktop-nav { display: flex; }
      .menu-toggle { display: none; }
      .mobile-drawer { display: none !important; }
      .kpi-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    }
    @media (min-width: 1024px) {
      .hero { grid-template-columns: 1.25fr 1fr; padding: 2.75rem 0 2rem; }
      .feature-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
  </style>
</head>
<body>
  <div class="telemetry">
    <span>Real CSS Viewport: <strong id="vp-size">—</strong></span>
    <span class="bp-badge" id="vp-tier">Evaluating…</span>
  </div>

  <header class="topbar">
    <div class="container nav-row">
      <div class="brand">
        <span class="brand-dot">R</span>
        <span>Responsive Demo</span>
      </div>
      <nav class="desktop-nav" aria-label="Demo Navigation">
        <a href="#features">Breakpoints</a>
        <a href="#metrics">KPI Grid</a>
        <a href="#table">Reflow Table</a>
      </nav>
      <div class="nav-actions">
        <a href="#features" class="btn btn-primary">Explore</a>
        <button class="menu-toggle" id="menu-btn" aria-label="Toggle navigation menu" aria-expanded="false">&#9776;</button>
      </div>
    </div>
    <nav class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation">
      <a href="#features">Breakpoints Grid</a>
      <a href="#metrics">KPI Metrics</a>
      <a href="#table">Responsive Table</a>
    </nav>
  </header>

  <main class="container">
    <section class="hero">
      <div>
        <span class="chip">True &lt;iframe srcDoc&gt; Media Queries</span>
        <h1>Drag the Frame Edge or Switch Devices to Watch Real Reflow</h1>
        <p>
          Unlike div-based mockups, this preview runs inside an isolated viewport document. Every <code>@media</code> query, navigation drawer, and fluid typography rule responds to the simulated width down to WCAG 320px.
        </p>
        <div class="cta-row">
          <a href="#features" class="btn btn-primary">Test 44px Touch Target</a>
          <a href="#table" class="btn btn-outline">Inspect Table Reflow</a>
        </div>
      </div>

      <div class="hero-card" id="metrics">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
          <strong style="font-size:0.88rem;">Layout Diagnostics</strong>
          <span class="chip" style="margin:0;">Live</span>
        </div>
        <div class="kpi-grid">
          <div class="kpi">
            <div class="kpi-label">Grid Cols</div>
            <div class="kpi-val" id="kpi-cols">1</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Nav Mode</div>
            <div class="kpi-val" id="kpi-nav">Drawer</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Root Font</div>
            <div class="kpi-val">${rootPct}%</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Overflow-X</div>
            <div class="kpi-val" id="kpi-overflow">0px</div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="features">
      <h2 class="section-title">Adaptive Grid Cards (1 &rarr; 2 &rarr; 3 Columns)</h2>
      <div class="feature-grid">
        <article class="card">
          <span class="chip">&lt; 640px · Base</span>
          <h3>Single-Column Mobile Stack</h3>
          <p>Collapses cleanly with 44px+ touch targets and a hamburger drawer so zero horizontal scrolling occurs even at 320px.</p>
        </article>
        <article class="card">
          <span class="chip">&gt;= 640px / 768px · SM / MD</span>
          <h3>Tablet 2-Column Flow</h3>
          <p>Switches cards to two equal tracks and promotes the mobile menu into a full inline navigation bar at 768px.</p>
        </article>
        <article class="card">
          <span class="chip">&gt;= 1024px · LG / Desktop</span>
          <h3>Desktop Split Hero &amp; 3-Up Grid</h3>
          <p>Expands the hero into a 2-column split and places all three feature cards side-by-side with balanced line measure.</p>
        </article>
      </div>
    </section>

    <section class="section" id="table">
      <h2 class="section-title">Containment &amp; Scroll-Safe Data Table</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Breakpoint</th>
              <th>Width Threshold</th>
              <th>Grid Layout</th>
              <th>Navigation</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>WCAG Reflow / Mobile</td><td>320px – 639px</td><td>1 column</td><td>Mobile Drawer</td></tr>
            <tr><td>Tailwind sm / Tablet</td><td>640px – 767px</td><td>2 columns</td><td>Mobile Drawer</td></tr>
            <tr><td>Tailwind md / Tablet</td><td>768px – 1023px</td><td>2 columns + 4 KPIs</td><td>Inline Desktop Bar</td></tr>
            <tr><td>Tailwind lg+ / Desktop</td><td>&gt;= 1024px</td><td>3 columns + Split Hero</td><td>Inline Desktop Bar</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>

  <footer>
    Nexus Responsive Studio · Paste your own URL or switch to HTML/CSS Sandbox above to test your own code.
  </footer>

  <script>
    (function () {
      var btn = document.getElementById('menu-btn');
      var drawer = document.getElementById('mobile-drawer');
      if (btn && drawer) {
        btn.addEventListener('click', function () {
          var open = drawer.classList.toggle('open');
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      }
      function updateMetrics() {
        var w = window.innerWidth;
        var h = window.innerHeight;
        var sizeEl = document.getElementById('vp-size');
        var tierEl = document.getElementById('vp-tier');
        var colsEl = document.getElementById('kpi-cols');
        var navEl = document.getElementById('kpi-nav');
        var ovEl = document.getElementById('kpi-overflow');
        if (sizeEl) sizeEl.textContent = w + ' × ' + h + 'px';
        var tier = 'BASE (<640px)';
        var cols = '1';
        if (w >= 1536) { tier = '2XL (>=1536px)'; cols = '3'; }
        else if (w >= 1280) { tier = 'XL (>=1280px)'; cols = '3'; }
        else if (w >= 1024) { tier = 'LG (>=1024px)'; cols = '3'; }
        else if (w >= 768) { tier = 'MD (>=768px)'; cols = '2'; }
        else if (w >= 640) { tier = 'SM (>=640px)'; cols = '2'; }
        if (tierEl) tierEl.textContent = tier;
        if (colsEl) colsEl.textContent = cols;
        if (navEl) navEl.textContent = w >= 768 ? 'Inline' : 'Drawer';
        if (ovEl) {
          var overflow = Math.max(0, document.documentElement.scrollWidth - w);
          ovEl.textContent = overflow + 'px';
          ovEl.style.color = overflow > 0 ? '#ef4444' : '#10b981';
        }
      }
      window.addEventListener('resize', updateMetrics);
      updateMetrics();
    })();
  </script>
</body>
</html>`;
}

export const SANDBOX_STARTER_TEMPLATES: SandboxTemplate[] = [
  {
    id: 'saas-cards',
    name: 'Responsive Pricing Grid',
    description: '1 → 3 column pricing layout with CSS @media queries',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Responsive Pricing Demo</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, sans-serif; background: #f8fafc; color: #0f172a; padding: 24px 16px; }
    .wrap { max-width: 980px; margin: 0 auto; }
    h1 { text-align: center; font-size: clamp(1.5rem, 4vw, 2.4rem); margin: 0 0 8px; }
    .sub { text-align: center; color: #475569; margin: 0 0 28px; font-size: 0.95rem; }
    .grid { display: grid; grid-template-columns: 1fr; gap: 16px; }
    .plan { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 22px; display: flex; flex-direction: column; gap: 12px; }
    .plan.featured { border: 2px solid #059669; box-shadow: 0 12px 24px -10px rgba(5,150,105,0.22); }
    .price { font-size: 2rem; font-weight: 800; }
    .cta { margin-top: auto; min-height: 44px; border: none; border-radius: 10px; background: #059669; color: #fff; font-weight: 700; cursor: pointer; }
    @media (min-width: 768px) {
      .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Simple, Predictable Pricing</h1>
    <p class="sub">Resize the device frame across 768px to watch the cards transition from 1 to 3 columns.</p>
    <div class="grid">
      <div class="plan"><strong>Starter</strong><div class="price">$0</div><p>Free forever for side projects.</p><button class="cta">Get Started</button></div>
      <div class="plan featured"><strong>Pro Team</strong><div class="price">$29</div><p>Unlimited projects and priority support.</p><button class="cta">Start Free Trial</button></div>
      <div class="plan"><strong>Enterprise</strong><div class="price">$99</div><p>SSO, SLA, and dedicated infrastructure.</p><button class="cta">Contact Sales</button></div>
    </div>
  </div>
</body>
</html>`,
  },
  {
    id: 'container-card',
    name: 'CSS Container Query Card',
    description: 'Modern @container inline-size card layout',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Container Query Card</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
    .slot { container-type: inline-size; max-width: 720px; margin: 0 auto; }
    .card { display: grid; grid-template-columns: 1fr; gap: 16px; background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 18px; }
    .thumb { aspect-ratio: 16/9; border-radius: 12px; background: linear-gradient(135deg, #10b981, #0ea5e9); display: grid; place-items: center; font-weight: 800; font-size: 1.1rem; }
    @container (inline-size >= 520px) {
      .card { grid-template-columns: 220px 1fr; align-items: center; }
    }
  </style>
</head>
<body>
  <div class="slot">
    <article class="card">
      <div class="thumb">16:9 Media</div>
      <div>
        <h2 style="margin:0 0 8px;">Adaptive Container Card</h2>
        <p style="margin:0;color:#cbd5e1;font-size:0.9rem;">Switches between stacked vertical layout and horizontal 2-column split at 520px inline-size.</p>
      </div>
    </article>
  </div>
</body>
</html>`,
  },
  {
    id: 'wcag-bad-example',
    name: 'Buggy Mobile Page (Audit Test)',
    description: 'Missing lang + user-scalable=no + overflow demo',
    html: `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no, maximum-scale=1.0" />
  <style>
    body { font-family: sans-serif; padding: 16px; margin: 0; }
    .fixed-box { width: 640px; padding: 20px; background: #fee2e2; border: 2px solid #ef4444; border-radius: 12px; }
  </style>
</head>
<body>
  <h2>Intentional Mobile Anti-Patterns</h2>
  <p>Check the Live Auditor below: it flags <code>user-scalable=no</code> (WCAG 1.4.4), missing <code>lang</code>, and missing <code>charset</code>.</p>
  <div class="fixed-box">This box has hardcoded width: 640px — watch it overflow on 393px phones!</div>
</body>
</html>`,
  },
];

export function prepareSandboxHtml(rawHtml: string, fontScalePercent: number): string {
  if (!fontScalePercent || fontScalePercent === 100) return rawHtml;
  const pct = Math.max(75, Math.min(200, Math.round(fontScalePercent)));
  const scaleTag = `<style data-rst-font-scale>html{font-size:${pct}% !important;}</style>`;
  if (/<\/head>/i.test(rawHtml)) {
    return rawHtml.replace(/<\/head>/i, `${scaleTag}</head>`);
  }
  return `${scaleTag}${rawHtml}`;
}
