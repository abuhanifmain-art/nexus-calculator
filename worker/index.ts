import { CALC_REDIRECT_MAP } from '../lib/calcRedirectMap';
import { GUIDE_REDIRECT_MAP } from '../lib/guideRedirectMap';
import { LEGACY_CALC_ALIAS_REDIRECTS } from '../lib/legacyCalcAliasRedirects';
import { NextRequest, NextResponse } from './nextCompat';

import { POST as checkHeadersPost } from './api/check-headers/route';
import { POST as dnsLookupPost } from './api/tools/dns-lookup/route';
import { POST as ipLookupPost } from './api/tools/ip-lookup/route';
import { POST as mimeTypeCheckerPost } from './api/tools/mime-type-checker/route';
import { POST as responsiveAuditPost } from './api/tools/responsive-audit/route';
import { POST as twitterCardInspectPost } from './api/tools/twitter-card-inspect/route';
import { POST as sitemapInspectPost } from './api/tools/sitemap-inspect/route';
import { POST as redirectCheckerPost } from './api/tools/redirect-checker/route';
import { POST as websiteScreenshotPost } from './api/tools/website-screenshot/route';
import { POST as aiImageGeneratorPost } from './api/tools/ai-image-generator/route';

interface Env {
  ASSETS: { fetch: (input: Request | string) => Promise<Response> };
  APP_URL?: string;
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
  INDEXNOW_KEY?: string;
}

const GARBAGE_PATHS = new Set([
  '/Author', '/Producer', '/Kids', '/P', '/XObject', '/28', '/Contents',
  '/page', '/$', '/&', '/egneodunq', '/uimzf-etai', '/admin', '/admin/', '/wp-admin', '/wp-admin/',
  '/images/*', '/new-path/:slug', '/old-path/:slug', '/4', '/4/', '/Metadata',
  '/*.xls$', '/*.xls', '/.xls$', '/.xls',
  '/ad-728.html', '/ad-300.html', '/ad-160.html',
]);

const LEGACY_TOOL_SLUG_MAP: Record<string, string> = {
  'url-encoder-decoder': 'url-encoder',
  'image-resizer': 'resize-image',
  'image-compressor': 'compress-image',
  'exif-viewer': 'image-metadata-viewer',
  'exif-remover': 'image-metadata-remover',
  'webp-converter': 'convert-to-webp',
  'jpg-to-png': 'convert-to-png',
  'png-to-webp': 'convert-to-webp',
  'sitemap-generator': 'sitemap-xml-generator',
  'sitemap.xml-generator': 'sitemap-xml-generator',
  'robots.txt-generator': 'robots-txt-generator',
  '.htaccess-generator': 'htaccess-generator',
  'html-minifier': 'html-formatter',
  'json-validator': 'json-formatter',
  'add-page-numbers': 'add-page-numbers-pdf',
  'txt-to-pdf': 'text-to-pdf',
  'pdf-to-ppt': 'pdf-to-powerpoint',
  'ppt-to-pdf': 'powerpoint-to-pdf',
  'pdf-compressor': 'compress-pdf',
  'pdf-merger': 'merge-pdf',
  'pdf-splitter': 'split-pdf',
  'css-minifier': 'css-beautifier',
  'javascript-beautifier': 'js-beautifier',
  'js-minifier': 'js-beautifier',
};

const TOOL_COMMUNITY_LEAK_SLUGS = new Set([
  'next.js-discussions', 'nextjs-discussions', 'seo-discussions', 'react-discussions',
  'firebase-discussions', 'api-discussions', 'bug-reports', 'ask-a-question',
  'tool-requests', 'latest-discussions', 'share-code-snippets',
]);

const TOOL_HUB_LEAK_SLUGS = new Set([
  'most-used-today', 'popular-among-developers', 'recently-added',
  'editors-picks', "editor's-picks", 'editor’s-picks',
]);

const UK_MORTGAGE_CALC_SLUGS = new Set([
  'mortgage-calculator-uk', 'calculadora-hipoteca-reino-unido', 'calculateur-hypotheque-royaume-uni',
  'hypothekenrechner-uk', 'stamp-duty-calculator', 'calculadora-impuesto-timbre',
  'calculateur-droits-mutation', 'grunderwerbsteuer-rechner-uk', 'overpayment-calculator',
  'calculadora-amortizacion-anticipada', 'calculateur-remboursement-anticipe', 'sondertilgungsrechner',
  'remortgage-calculator', 'calculadora-rehipoteca', 'calculateur-rachat-credit-immobilier',
  'umschuldungsrechner-hypothek', 'buy-to-let-calculator', 'calculadora-hipoteca-alquiler',
  'calculateur-investissement-locatif', 'kapitalanlage-immobilien-rechner',
]);

const LEGACY_TOOL_REDIRECTS: Record<string, string> = {
  '/en/tools/url-encoder-decoder': '/en/tools/url-encoder',
  '/de/tools/url-encoder-decoder': '/de/werkzeuge/url-encoder',
  '/es/tools/url-encoder-decoder': '/es/herramientas/url-encoder',
  '/fr/tools/url-encoder-decoder': '/fr/outils/url-encoder',
  '/de/werkzeuge/url-encoder-decoder': '/de/werkzeuge/url-encoder',
  '/es/herramientas/url-encoder-decoder': '/es/herramientas/url-encoder',
  '/fr/outils/url-encoder-decoder': '/fr/outils/url-encoder',
  '/tools/url-encoder-decoder': '/en/tools/url-encoder',
  '/de/werkzeuge/sitemap.xml-generator': '/de/werkzeuge/sitemap-xml-generator',
  '/en/tools/sitemap.xml-generator': '/en/tools/sitemap-xml-generator',
  '/es/herramientas/sitemap.xml-generator': '/es/herramientas/sitemap-xml-generator',
  '/fr/outils/sitemap.xml-generator': '/fr/outils/sitemap-xml-generator',
  '/de/tools/sitemap.xml-generator': '/de/werkzeuge/sitemap-xml-generator',
  '/es/tools/sitemap.xml-generator': '/es/herramientas/sitemap-xml-generator',
  '/fr/tools/sitemap.xml-generator': '/fr/outils/sitemap-xml-generator',
  '/tools/sitemap.xml-generator': '/en/tools/sitemap-xml-generator',
  '/calculators/password-generator': '/en/tools/password-generator',
  '/en/calculators/password-generator': '/en/tools/password-generator',
  '/es/calculators/password-generator': '/es/herramientas/password-generator',
  '/fr/calculators/password-generator': '/fr/outils/password-generator',
  '/de/calculators/password-generator': '/de/werkzeuge/password-generator',
  '/es/calculadoras/password-generator': '/es/herramientas/password-generator',
  '/fr/calculatrices/password-generator': '/fr/outils/password-generator',
  '/de/rechner/password-generator': '/de/werkzeuge/password-generator',
  '/es/calculadoras/generador-de-contrasenas': '/es/herramientas/password-generator',
  '/fr/calculatrices/generateur-de-mots-de-passe': '/fr/outils/password-generator',
  '/de/rechner/passwort-generator': '/de/werkzeuge/password-generator',
  '/en/calculators/passwort-generator': '/en/tools/password-generator',
  '/en/calculators/generador-de-contrasenas': '/en/tools/password-generator',
  '/en/calculators/generateur-de-mots-de-passe': '/en/tools/password-generator',
  '/calculators/random-number-generator': '/en/tools/random-number-generator',
  '/en/calculators/random-number-generator': '/en/tools/random-number-generator',
  '/es/calculators/random-number-generator': '/es/herramientas/random-number-generator',
  '/fr/calculators/random-number-generator': '/fr/outils/random-number-generator',
  '/de/calculators/random-number-generator': '/de/werkzeuge/random-number-generator',
  '/es/calculadoras/random-number-generator': '/es/herramientas/random-number-generator',
  '/fr/calculatrices/random-number-generator': '/fr/outils/random-number-generator',
  '/de/rechner/random-number-generator': '/de/werkzeuge/random-number-generator',
};

const DEPRECATED_CALC_TO_CANONICAL_SLUG: Record<string, { type: 'calc' | 'category'; target: string }> = {
  'refinance-calculator': { type: 'calc', target: 'mortgage-refinance-calculator' },
  'number-sequence-calculator': { type: 'category', target: 'math' },
  'body-type-calculator': { type: 'calc', target: 'body-fat-calculator' },
  'electricity-calculator': { type: 'calc', target: 'electricity-cost-calculator' },
  'time-card-calculator': { type: 'calc', target: 'hours-calculator' },
  'hex-calculator': { type: 'calc', target: 'binary-calculator' },
  'bandwidth-calculator': { type: 'category', target: 'other' },
  'circle-calculator': { type: 'category', target: 'math' },
  'mass-calculator': { type: 'calc', target: 'weight-calculator' },
  'gdp-calculator': { type: 'category', target: 'financial' },
  'mean-median-mode-range-calculator': { type: 'calc', target: 'statistics-calculator' },
  'permutation-and-combination-calculator': { type: 'calc', target: 'probability-calculator' },
  'calories-burned-calculator': { type: 'calc', target: 'calorie-calculator' },
  'day-counter': { type: 'calc', target: 'date-calculator' },
  'pregnancy-weight-gain-calculator': { type: 'calc', target: 'pregnancy-calculator' },
  'lean-body-mass-calculator': { type: 'calc', target: 'body-fat-calculator' },
  'pythagorean-theorem-calculator': { type: 'calc', target: 'triangle-calculator' },
  'time-zone-calculator': { type: 'calc', target: 'time-calculator' },
  'conception-calculator': { type: 'calc', target: 'pregnancy-conception-calculator' },
  'bac-calculator': { type: 'calc', target: 'bmi-calculator' },
  'gfr-calculator': { type: 'calc', target: 'bmi-calculator' },
  'engine-horsepower-calculator': { type: 'calc', target: 'power-calculator' },
  'sleep-calculator': { type: 'calc', target: 'advanced-sleep-cycle-calculator' },
  'tile-calculator': { type: 'calc', target: 'concrete-calculator' },
  'gas-mileage-calculator': { type: 'calc', target: 'conversion-calculator' },
  'payback-period-calculator': { type: 'calc', target: 'irr-calculator' },
  'molecular-weight-calculator': { type: 'calc', target: 'molar-mass-calculator' },
  'speed-calculator': { type: 'calc', target: 'velocity-calculator' },
  'credit-card-calculator': { type: 'calc', target: 'credit-cards-payoff' },
  'home-equity-loan-calculator': { type: 'calc', target: 'heloc-calculator' },
  'ira-calculator': { type: 'calc', target: 'roth-ira-calculator' },
  'pension-calculator': { type: 'calc', target: 'retirement-calculator' },
  'mortgage-calculator-for-your-site': { type: 'calc', target: 'mortgage-calculator' },
  'love-calculator-for-your-site': { type: 'calc', target: 'percentage-calculator' },
  'math-calculator-for-your-site': { type: 'calc', target: 'scientific-calculator' },
};

const LOCALE_TOOL_PREFIX: Record<string, string> = { de: 'werkzeuge', fr: 'outils', es: 'herramientas' };
const LOCALE_CALC_PREFIX: Record<string, string> = { de: 'rechner', fr: 'calculatrices', es: 'calculadoras' };
const LOCALE_CALC_CATEGORY_PREFIX: Record<string, string> = {
  de: 'rechner/kategorie',
  fr: 'calculatrices/categorie',
  es: 'calculadoras/categoria',
};
const LOCALE_GUIDES_PREFIX: Record<string, string> = { de: 'anleitungen', es: 'guias' };
const LOCALE_COLLECTIONS_PREFIX: Record<string, string> = { de: 'sammlungen', es: 'colecciones' };
const LOCALE_COMPARE_PREFIX: Record<string, string> = { de: 'vergleichen', fr: 'comparer', es: 'comparar' };

const LOCALE_STATIC_REDIRECTS: Record<string, string> = {
  '/es/terms-of-use': '/es/terminos-de-uso',
  '/fr/terms-of-use': '/fr/conditions-d-utilisation',
  '/de/terms-of-use': '/de/nutzungsbedingungen',
  '/es/privacy-policy': '/es/politica-de-privacidad',
  '/fr/privacy-policy': '/fr/politique-de-confidentialite',
  '/de/privacy-policy': '/de/datenschutzrichtlinie',
  '/es/about-us': '/es/sobre-nosotros',
  '/fr/about-us': '/fr/a-propos',
  '/de/about-us': '/de/uber-uns',
  '/es/contact-us': '/es/contactenos',
  '/fr/contact-us': '/fr/nous-contacter',
  '/de/contact-us': '/de/kontaktiere-uns',
  '/es/disclaimer': '/es/descargo-de-responsabilidad',
  '/fr/disclaimer': '/fr/clause-de-non-responsabilite',
  '/de/disclaimer': '/de/haftungsausschluss',
  '/es/sitemap': '/es/mapa-del-sitio',
  '/fr/sitemap': '/fr/plan-du-site',
  '/es/dashboard': '/es/panel',
  '/fr/dashboard': '/fr/tableau-de-bord',
  '/es/login': '/es/iniciar-sesion',
  '/fr/login': '/fr/connexion',
  '/de/login': '/de/anmelden',
  '/es/signup': '/es/registrarse',
  '/fr/signup': '/fr/inscription',
  '/de/signup': '/de/registrieren',
  '/es/image': '/es/imagen',
  '/de/image': '/de/bild',
  '/es/calculators': '/es/calculadoras',
  '/fr/calculators': '/fr/calculatrices',
  '/de/calculators': '/de/rechner',
  '/es/tools': '/es/herramientas',
  '/fr/tools': '/fr/outils',
  '/de/tools': '/de/werkzeuge',
  '/es/guides': '/es/guias',
  '/de/guides': '/de/anleitungen',
  '/es/editorial-policy': '/es/politica-editorial',
  '/fr/editorial-policy': '/fr/politique-editoriale',
  '/de/editorial-policy': '/de/redaktionsrichtlinien',
  '/es/embed-widgets': '/es/incrustar-calculadoras',
  '/fr/embed-widgets': '/fr/integrer-calculatrices',
  '/de/embed-widgets': '/de/rechner-einbetten',
  '/es/collections': '/es/colecciones',
  '/de/collections': '/de/sammlungen',
  '/es/compare': '/es/comparar',
  '/fr/compare': '/fr/comparer',
  '/de/compare': '/de/vergleichen',
};

const EN_CANONICAL_SLUGS: Set<string> = (() => {
  const set = new Set<string>();
  for (const target of Object.values(CALC_REDIRECT_MAP)) {
    if (target.startsWith('/en/calculators/')) {
      const s = target.slice('/en/calculators/'.length);
      if (s) set.add(s);
    }
  }
  for (const target of Object.values(GUIDE_REDIRECT_MAP)) {
    if (target.startsWith('/en/guides/')) {
      const s = target.slice('/en/guides/'.length);
      if (s) set.add(s);
    }
  }
  return set;
})();

const PARASITIC_SCRAPER_REGEX =
  /Bytespider|PetalBot|AhrefsBot|SemrushBot|MJ12bot|DotBot|BLEXBot|DataForSeoBot|Barkrowler|ImagesiftBot|CCBot|Scrapy|Amazonbot|Diffbot|YisouSpider|Sogou|AwarioSmartBot|AwarioRssBot|Omgilibot/i;

function isPermanentlyGonePath(pathname: string, search = ''): boolean {
  const clean = pathname.length > 1 && pathname.endsWith('/') ? pathname.replace(/\/+$/, '') : pathname;
  if (
    GARBAGE_PATHS.has(pathname) ||
    GARBAGE_PATHS.has(clean) ||
    /^\/\d+\/?$/.test(pathname) ||
    pathname.endsWith('.xls$') ||
    pathname.endsWith('.xls') ||
    clean === '/wp-admin' ||
    clean === '/admin' ||
    clean.startsWith('/new-path/') ||
    clean.startsWith('/old-path/') ||
    clean === '/new-path' ||
    clean === '/old-path'
  ) {
    return true;
  }
  if (search && /[?&]q=(?:%7B|\{)/i.test(search)) return true;
  if (/^\/(de|es|fr)\/community$/.test(clean) && search && /[?&]q=/.test(search)) return true;
  if (/^\/(?:en|es|fr|de)?\/?(?:community|comunidad|communaute|gemeinschaft)\/(?:to-use-a-|hello-cca921ec)(?:\/.*)?$/.test(clean)) {
    return true;
  }
  const toolSlugMatch = clean.match(/^(?:\/(en|es|fr|de))?\/(tools|herramientas|outils|werkzeuge)\/([^/]+)$/);
  if (toolSlugMatch) {
    let rawSlug = toolSlugMatch[3];
    try { rawSlug = decodeURIComponent(rawSlug); } catch { /* ignore */ }
    if (TOOL_COMMUNITY_LEAK_SLUGS.has(rawSlug) || TOOL_HUB_LEAK_SLUGS.has(rawSlug)) return true;
  }
  const mapTarget = CALC_REDIRECT_MAP[clean] || GUIDE_REDIRECT_MAP[clean];
  if (mapTarget) {
    const hasLocalePrefix = /^\/(en|es|fr|de)\//.test(clean);
    if (!hasLocalePrefix) {
      if (!mapTarget.startsWith('/en/')) return true;
    } else {
      const inSlug = clean.split('/').pop() || '';
      const targetSlug = mapTarget.split('/').pop() || '';
      if (inSlug !== targetSlug && !EN_CANONICAL_SLUGS.has(inSlug)) return true;
    }
  }
  return false;
}

function getCanonicalPath(pathname: string): string | null {
  if (pathname === '/') return '/en';
  if (pathname.startsWith('/api/users/')) return '/en/tools/url-encoder';

  if (pathname.length > 1 && pathname.endsWith('/')) {
    const unslashed = pathname.replace(/\/+$/, '');
    return getCanonicalPath(unslashed) || unslashed;
  }

  const redirectTarget = CALC_REDIRECT_MAP[pathname];
  if (redirectTarget) return redirectTarget;

  const guideRedirectTarget = GUIDE_REDIRECT_MAP[pathname];
  if (guideRedirectTarget) return guideRedirectTarget;

  const legacyToolTarget = LEGACY_TOOL_REDIRECTS[pathname] || LEGACY_CALC_ALIAS_REDIRECTS[pathname];
  if (legacyToolTarget) return legacyToolTarget;

  const toolSlugMatch = pathname.match(/^(?:\/(en|es|fr|de))?\/(tools|herramientas|outils|werkzeuge)\/([^/]+)$/);
  if (toolSlugMatch) {
    const [, loc = 'en', , rawEncodedSlug] = toolSlugMatch;
    let rawSlug = rawEncodedSlug;
    try { rawSlug = decodeURIComponent(rawEncodedSlug); } catch { /* ignore */ }
    if (UK_MORTGAGE_CALC_SLUGS.has(rawSlug)) {
      const toolPrefix = loc === 'en' ? 'tools' : LOCALE_TOOL_PREFIX[loc];
      const canonicalUkPath = `/${loc}/${toolPrefix}/mortgage-calculator-uk`;
      return pathname === canonicalUkPath ? null : canonicalUkPath;
    }
    const mappedToolSlug = LEGACY_TOOL_SLUG_MAP[rawSlug];
    if (mappedToolSlug) {
      const toolPrefix = loc === 'en' ? 'tools' : LOCALE_TOOL_PREFIX[loc];
      return `/${loc}/${toolPrefix}/${mappedToolSlug}`;
    }
  }

  const deprecatedMatch = pathname.match(/^\/(?:(en|es|fr|de)\/)?(?:calculators|calculadoras|calculatrices|rechner)\/([a-zA-Z0-9_-]+)$/);
  if (deprecatedMatch) {
    const loc = deprecatedMatch[1] || 'en';
    const slug = deprecatedMatch[2];
    if (UK_MORTGAGE_CALC_SLUGS.has(slug)) {
      const toolPrefix = loc === 'en' ? 'tools' : LOCALE_TOOL_PREFIX[loc];
      return `/${loc}/${toolPrefix}/mortgage-calculator-uk`;
    }
    const depEntry = DEPRECATED_CALC_TO_CANONICAL_SLUG[slug];
    if (depEntry) {
      if (depEntry.type === 'category') {
        if (loc === 'en') return `/en/calculators/category/${depEntry.target}`;
        return `/${loc}/${LOCALE_CALC_CATEGORY_PREFIX[loc]}/${depEntry.target}`;
      }
      const enPath = `/en/calculators/${depEntry.target}`;
      if (loc === 'en') return enPath;
      const locPrefixPath = `/${loc}/${LOCALE_CALC_PREFIX[loc]}/${depEntry.target}`;
      return CALC_REDIRECT_MAP[locPrefixPath] || locPrefixPath;
    }
  }

  const communityMatch = pathname.match(/^\/(de|fr|es)\/community(\/.*)?$/);
  if (communityMatch) {
    const [, loc, rest = ''] = communityMatch;
    const targetMap: Record<string, string> = { de: '/de/gemeinschaft', fr: '/fr/communaute', es: '/es/comunidad' };
    let localizedRest = rest;
    if (rest === '/new') localizedRest = loc === 'de' ? '/neu' : loc === 'fr' ? '/nouveau' : '/nuevo';
    else if (rest === '/messages' || rest.startsWith('/messages/')) {
      const msgPrefix = loc === 'de' ? '/nachrichten' : loc === 'es' ? '/mensajes' : '/messages';
      localizedRest = rest.replace(/^\/messages/, msgPrefix);
    } else if (rest === '/settings') {
      localizedRest = loc === 'de' ? '/einstellungen' : loc === 'fr' ? '/parametres' : '/configuracion';
    } else if (rest.startsWith('/category/')) {
      const catPrefix = loc === 'de' ? '/kategorie/' : loc === 'fr' ? '/categorie/' : '/categoria/';
      localizedRest = rest.replace(/^\/category\//, catPrefix);
    } else if (rest === '/hall-of-fame') {
      localizedRest = loc === 'de' ? '/ruhmeshalle' : loc === 'fr' ? '/temple-de-la-renommee' : '/salon-de-la-fama';
    }
    return `${targetMap[loc]}${localizedRest}`;
  }

  const leaderboardMatch = pathname.match(
    /^\/(?:(en|es|fr|de)\/)?(?:community|comunidad|communaute|gemeinschaft)\/(?:leaderboard|tabla-de-posiciones|classement|tableau-de-classement|bestenliste)(?:\/.*)?$/
  );
  if (leaderboardMatch) {
    const loc = leaderboardMatch[1] || 'en';
    const hofMap: Record<string, string> = {
      en: '/en/community/hall-of-fame',
      es: '/es/comunidad/salon-de-la-fama',
      fr: '/fr/communaute/temple-de-la-renommee',
      de: '/de/gemeinschaft/ruhmeshalle',
    };
    return hofMap[loc] || '/en/community/hall-of-fame';
  }

  // Normalize legacy/alias calculator categories (fitness -> health, statistics -> math, site-calculators -> embed-widgets)
  const calcCategoryAliasMatch = pathname.match(
    /^\/(?:(en|es|fr|de)\/)?(?:calculators|calculadoras|calculatrices|rechner)\/(?:category|categoria|categorie|kategorie)\/(fitness|statistics|site-calculators)$/
  );
  if (calcCategoryAliasMatch) {
    const loc = calcCategoryAliasMatch[1] || 'en';
    const rawCat = calcCategoryAliasMatch[2];
    if (rawCat === 'site-calculators') {
      const embedMap: Record<string, string> = {
        en: '/en/embed-widgets',
        es: '/es/incrustar-calculadoras',
        fr: '/fr/integrer-calculatrices',
        de: '/de/rechner-einbetten',
      };
      return embedMap[loc] || '/en/embed-widgets';
    }
    const canonicalCat = rawCat === 'fitness' ? 'health' : 'math';
    if (loc === 'en') return `/en/calculators/category/${canonicalCat}`;
    return `/${loc}/${LOCALE_CALC_CATEGORY_PREFIX[loc]}/${canonicalCat}`;
  }

  // Legacy notification slug typo -> canonical calculator slug
  const cashbackTypoMatch = pathname.match(
    /^\/(?:(en|es|fr|de)\/)?(?:calculators|calculadoras|calculatrices|rechner)\/cashback-low-interest-calculator$/
  );
  if (cashbackTypoMatch) {
    const loc = cashbackTypoMatch[1] || 'en';
    if (loc === 'en') return '/en/calculators/cash-back-vs-low-interest-calculator';
    const localized = `/${loc}/${LOCALE_CALC_PREFIX[loc]}/cash-back-vs-low-interest-calculator`;
    return CALC_REDIRECT_MAP[localized] || localized;
  }

  const calcCategoryMismatch = pathname.match(/^\/(de|fr|es)\/(?:calculators|rechner|calculatrices|calculadoras)\/category\/(.+)$/);
  if (calcCategoryMismatch) {
    const [, locale, cat] = calcCategoryMismatch;
    return `/${locale}/${LOCALE_CALC_CATEGORY_PREFIX[locale]}/${cat}`;
  }

  const calculatorsMismatch = pathname.match(/^\/(de|fr|es)\/calculators\/(.+)$/);
  if (calculatorsMismatch) {
    const [, locale, slug] = calculatorsMismatch;
    return `/${locale}/${LOCALE_CALC_PREFIX[locale]}/${slug}`;
  }

  const toolsMismatch = pathname.match(/^\/(de|fr|es)\/tools\/(.+)$/);
  if (toolsMismatch) {
    const [, locale, slug] = toolsMismatch;
    return `/${locale}/${LOCALE_TOOL_PREFIX[locale]}/${slug}`;
  }

  const guidesMismatch = pathname.match(/^\/(de|es)\/guides\/(.+)$/);
  if (guidesMismatch) {
    const [, locale, slug] = guidesMismatch;
    return `/${locale}/${LOCALE_GUIDES_PREFIX[locale]}/${slug}`;
  }

  const collectionsMismatch = pathname.match(/^\/(de|es)\/collections\/(.+)$/);
  if (collectionsMismatch) {
    const [, locale, slug] = collectionsMismatch;
    return `/${locale}/${LOCALE_COLLECTIONS_PREFIX[locale]}/${slug}`;
  }

  const compareMismatch = pathname.match(/^\/(de|fr|es)\/compare\/(.+)$/);
  if (compareMismatch) {
    const [, locale, slug] = compareMismatch;
    return `/${locale}/${LOCALE_COMPARE_PREFIX[locale]}/${slug}`;
  }

  const staticRedirect = LOCALE_STATIC_REDIRECTS[pathname];
  if (staticRedirect) return staticRedirect;

  if (
    pathname.startsWith('/embed/') ||
    pathname.startsWith('/calculators/') || pathname === '/calculators' ||
    pathname.startsWith('/tools/') || pathname === '/tools' ||
    pathname === '/pdf' || pathname.startsWith('/pdf/') ||
    pathname === '/image' || pathname.startsWith('/image/') ||
    pathname.startsWith('/guides/') || pathname === '/guides' ||
    pathname.startsWith('/community') ||
    pathname.startsWith('/collections/') || pathname === '/collections' ||
    pathname.startsWith('/compare/') || pathname === '/compare' ||
    pathname.startsWith('/database-privacy') ||
    pathname === '/about-us' || pathname === '/editorial-policy' || pathname === '/embed-widgets' ||
    pathname === '/contact-us' || pathname === '/privacy-policy' || pathname === '/terms-of-use' ||
    pathname === '/disclaimer' || pathname === '/sitemap' || pathname === '/search' ||
    pathname === '/dashboard' || pathname === '/login' || pathname === '/signup'
  ) {
    return `/en${pathname}`;
  }

  return null;
}

async function handleApi(request: Request, env: Env, pathname: string): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }

  const nextReq = new NextRequest(request);
  const cors = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
  const withCors = (res: Response) => {
    const h = new Headers(res.headers);
    Object.entries(cors).forEach(([k, v]) => h.set(k, v));
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  };

  try {
    if (pathname === '/api/check-headers' && request.method === 'POST') return withCors(await checkHeadersPost(nextReq));
    if (pathname === '/api/tools/dns-lookup' && request.method === 'POST') return withCors(await dnsLookupPost(nextReq));
    if (pathname === '/api/tools/ip-lookup' && request.method === 'POST') return withCors(await ipLookupPost(nextReq));
    if (pathname === '/api/tools/mime-type-checker' && request.method === 'POST') return withCors(await mimeTypeCheckerPost(nextReq, env));
    if (pathname === '/api/tools/responsive-audit' && request.method === 'POST') return withCors(await responsiveAuditPost(nextReq, env));
    if (pathname === '/api/tools/twitter-card-inspect' && request.method === 'POST') return withCors(await twitterCardInspectPost(nextReq, env));
    if (pathname === '/api/tools/sitemap-inspect' && request.method === 'POST') return withCors(await sitemapInspectPost(nextReq, env));
    if (pathname === '/api/tools/redirect-checker' && request.method === 'POST') return withCors(await redirectCheckerPost(nextReq));
    if (pathname === '/api/tools/website-screenshot' && request.method === 'POST') return withCors(await websiteScreenshotPost(nextReq));
    if (pathname === '/api/tools/ai-image-generator' && request.method === 'POST') return withCors(await aiImageGeneratorPost(nextReq));

    if (pathname === '/api/newsletter' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as { email?: string };
      const email = (body.email || '').trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return withCors(NextResponse.json({ error: 'Valid email is required.' }, { status: 400 }));
      }
      if (env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        const sbRes = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/newsletter_subscribers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
            Authorization: `Bearer ${env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
            Prefer: 'return=minimal',
          },
          body: JSON.stringify({ email }),
        });
        if (!sbRes.ok && sbRes.status !== 409) {
          return withCors(NextResponse.json({ error: 'Subscription failed.' }, { status: 500 }));
        }
      }
      return withCors(NextResponse.json({ ok: true, message: 'Subscribed successfully.' }));
    }

    if (pathname === '/api/indexnow' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as { urlList?: string[] };
      const key = env.INDEXNOW_KEY || 'nexuscalculatorindexnowkey';
      const urls = Array.isArray(body.urlList) ? body.urlList.slice(0, 10000) : [];
      if (!urls.length) return withCors(NextResponse.json({ error: 'urlList required' }, { status: 400 }));
      const r = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host: 'www.nexuscalculator.net', key, urlList: urls }),
      });
      return withCors(NextResponse.json({ status: r.status, submitted: urls.length }));
    }

    return withCors(NextResponse.json({ error: 'Endpoint not found' }, { status: 404 }));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return withCors(NextResponse.json({ error: message }, { status: 500 }));
  }
}

function getShellPath(pathname: string): string | null {
  if (/^\/(en|es|fr|de)\/(?:community|comunidad|communaute|gemeinschaft)\/[^/]+\/edit$/.test(pathname)) {
    return '/en/community/__shell__/edit.html';
  }
  if (/^\/(en|es|fr|de)\/(?:community|comunidad|communaute|gemeinschaft)\/(?:messages|mensajes|nachrichten)\/[^/]+$/.test(pathname)) {
    return '/en/community/messages/__shell__.html';
  }
  if (/^\/(en|es|fr|de)\/(?:community|comunidad|communaute|gemeinschaft)\/user\/[^/]+$/.test(pathname)) {
    return '/en/community/user/__shell__.html';
  }
  if (/^\/(en|es|fr|de)\/(?:tools|herramientas|outils|werkzeuge)\/html-css-js-playground\/embed\/[^/]+$/.test(pathname)) {
    return '/en/tools/html-css-js-playground/embed/__shell__.html';
  }
  if (/^\/(en|es|fr|de)\/(?:tools|herramientas|outils|werkzeuge)\/html-css-js-playground\/[^/]+$/.test(pathname)) {
    return '/en/tools/html-css-js-playground/__shell__.html';
  }
  return null;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname, hostname, search } = url;
    const userAgent = request.headers.get('user-agent') || '';

    // 1. Handle live API endpoints
    if (pathname.startsWith('/api/')) {
      return handleApi(request, env, pathname);
    }

    // 2. Reject parasitic commercial scrapers
    if (userAgent && PARASITIC_SCRAPER_REGEX.test(userAgent)) {
      return new Response('Forbidden', {
        status: 403,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
      });
    }

    // 3. Return HTTP 410 Gone for permanently deleted / garbage / cross-locale hybrid URLs
    if (isPermanentlyGonePath(pathname, search)) {
      return new Response('Gone', {
        status: 410,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    // 4. Atomic 1-hop 301 canonical redirect
    const isNonWww = hostname === 'nexuscalculator.net';
    const canonicalPath = getCanonicalPath(pathname);
    if (isNonWww || canonicalPath !== null) {
      const target = new URL(request.url);
      if (isNonWww) target.hostname = 'www.nexuscalculator.net';
      if (canonicalPath !== null) target.pathname = canonicalPath;
      return Response.redirect(target.toString(), 301);
    }

    // 5. Dynamic client-shell routes (community user/chat/edit, playground pens)
    const shellPath = getShellPath(pathname);
    if (shellPath) {
      const shellRes = await env.ASSETS.fetch(new Request(new URL(shellPath, request.url)));
      if (shellRes.ok) {
        return new Response(shellRes.body, { status: 200, headers: shellRes.headers });
      }
    }

    // 6. Standard static 404 page
    const notFoundRes = await env.ASSETS.fetch(new Request(new URL('/404.html', request.url)));
    if (notFoundRes.ok) {
      return new Response(notFoundRes.body, {
        status: 404,
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' },
      });
    }
    return new Response('Not Found', { status: 404 });
  },
};
