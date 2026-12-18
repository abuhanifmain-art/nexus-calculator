import React from 'react';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { ToastProvider } from '../../../components/platform/ui/Toast';
import { getToolConfig, allToolsConfig } from '../../../../lib/data/tools';
import { ToolViewWrapper } from '../../../components/ToolViewWrapper';
import { Link, routing, resolveIntlHref } from '../../../../i18n/routing';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import 'katex/dist/katex.min.css';
import { renderMarkdownMath } from '@/lib/utils/renderMarkdownMath';
import { ToolVisitTracker } from '../../../components/ToolVisitTracker';
import { FavoriteButton } from '../../../components/FavoriteButton';
import { ShareButton } from '../../../components/ShareButton';
import { EmbedButton } from '../../../components/EmbedButton';
import { AdSenseContainer } from '../../../components/AdSenseContainer';
import { LocaleSiblingLinks } from '../../../components/LocaleSiblingLinks';
import { getGuideForTool } from '@/lib/data/guides';
import { getCollectionsForSlug } from '@/lib/data/collections';
import { getLocalizedGuide } from '@/lib/utils/guideLocalization';
import { getLocalizedCalcMeta, localizeFallbackToolTitle } from '@/lib/utils/toolLocalization';
import { getCanonicalAndAlternates, optimizeSerpTitle, optimizeSerpDescription, getCanonicalUrl, canonicalizeInternalHref } from '@/lib/utils/seoUtils';
import { getCalculatorBySlug } from '@/lib/data/calculators';
import { enrichToolSeoContent, getLocalizedReviewerByline } from '@/lib/utils/seoContentEnricher';
import { ChevronRight, ArrowRight, Lightbulb, Zap, HelpCircle, Code, Layers, BookOpen, Clock, Wrench, Calculator } from 'lucide-react';

import fs from "fs";
import path from "path";
import matter from "gray-matter";

const toolMarkdownCache = new Map<string, matter.GrayMatterFile<string> | null>();

// Helper function to read markdown content for tools
function getMarkdownContent(slug: string, locale: string) {
  try {
    let targetPath = path.join(process.cwd(), "content", "tools", locale, `${slug}.md`);

    // Fallback to english if language file is missing
    if (!fs.existsSync(targetPath)) {
      const fallbackPath = path.join(process.cwd(), "content", "tools", "en", `${slug}.md`);
      if (fs.existsSync(fallbackPath)) {
        targetPath = fallbackPath;
      } else {
        return null;
      }
    }

    if (toolMarkdownCache.has(targetPath)) {
      return toolMarkdownCache.get(targetPath)!;
    }

    const fileContent = fs.readFileSync(targetPath, "utf-8");
    const parsed = matter(fileContent);
    parsed.data = parsed.data || {};

    // Extract leading H1 from markdown body if frontmatter title is missing, and strip leading H1 to avoid duplicate <h1>
    const leadingH1Match = parsed.content.match(/^\s*#\s+([^\r\n]+)\r?\n*/);
    if (leadingH1Match) {
      const extractedH1 = leadingH1Match[1]
        .replace(/\*\*/g, '')
        .split(/\s*[:|–—]\s*/)[0]
        .trim();
      if (!parsed.data.title && extractedH1) {
        parsed.data.title = extractedH1;
      }
      parsed.content = parsed.content.slice(leadingH1Match[0].length).trim();
    }

    if (!parsed.data.title && typeof parsed.data.metaTitle === 'string') {
      parsed.data.title = parsed.data.metaTitle.split(/\s*[|–—-]\s*/)[0].trim();
    }
    if (!parsed.data.shortDescription) {
      if (typeof parsed.data.description === 'string' && parsed.data.description.trim()) {
        parsed.data.shortDescription = parsed.data.description.trim();
      } else if (typeof parsed.data.metaDescription === 'string' && parsed.data.metaDescription.trim()) {
        parsed.data.shortDescription = parsed.data.metaDescription.trim();
      }
    }

    toolMarkdownCache.set(targetPath, parsed);
    return parsed;
  } catch (e) {
    console.error("Error reading markdown for tool", slug, locale, e);
    return null;
  }
}

// Locale-specific path segments for /tools/[slug] as defined in i18n/routing.ts
const toolPathSegments: Record<string, string> = {
  en: 'tools',
  es: 'herramientas',
  fr: 'outils',
  de: 'werkzeuge',
};

const toolPageTranslations: Record<string, {
  home: string;
  developerTools: string;
  financialCalculators: string;
  howToUse: (title: string) => string;
  step: string;
  realExamples: string;
  faq: string;
  keyFeatures: string;
  commonUseCases: string;
  relatedTools: string;
  moreToolsHeading: string;
  moreFinanceHeading: string;
  viewAllTools: string;
  viewAllFinance: string;
  guideBadge: string;
  guideCta: string;
  minRead: string;
  collectionsHeading: string;
  viewAllCollections: string;
}> = {
  en: {
    home: "Home",
    developerTools: "Developer Tools",
    financialCalculators: "Financial Calculators",
    howToUse: (title) => `How to Use ${title}`,
    step: "Step",
    realExamples: "Real Examples",
    faq: "Frequently Asked Questions",
    keyFeatures: "Key Features",
    commonUseCases: "Common Use Cases",
    relatedTools: "Related Tools",
    moreToolsHeading: "Explore More Tools in This Category",
    moreFinanceHeading: "Explore Related Mortgage & Finance Calculators",
    viewAllTools: "View All Developer & Utility Tools",
    viewAllFinance: "View All Financial Calculators",
    guideBadge: "In-Depth Technical Guide",
    guideCta: "Read Complete Guide",
    minRead: "min read",
    collectionsHeading: "Curated Workflow Toolkits",
    viewAllCollections: "Explore all toolkits",
  },
  es: {
    home: "Inicio",
    developerTools: "Herramientas de Desarrollador",
    financialCalculators: "Calculadoras Financieras",
    howToUse: (title) => `Cómo usar ${title}`,
    step: "Paso",
    realExamples: "Ejemplos Reales",
    faq: "Preguntas Frecuentes",
    keyFeatures: "Características Principales",
    commonUseCases: "Casos de Uso Comunes",
    relatedTools: "Herramientas Relacionadas",
    moreToolsHeading: "Explorar Más Herramientas de Esta Categoría",
    moreFinanceHeading: "Explorar Calculadoras Hipotecarias y Financieras",
    viewAllTools: "Ver Todas las Herramientas",
    viewAllFinance: "Ver Todas las Calculadoras Financieras",
    guideBadge: "Guía Técnica Detallada",
    guideCta: "Leer la Guía Completa",
    minRead: "min de lectura",
    collectionsHeading: "Paquetes de Herramientas",
    viewAllCollections: "Ver todas las colecciones",
  },
  de: {
    home: "Startseite",
    developerTools: "Entwickler-Tools",
    financialCalculators: "Finanzrechner",
    howToUse: (title) => `Anleitung: ${title} verwenden`,
    step: "Schritt",
    realExamples: "Praxisbeispiele",
    faq: "Häufig gestellte Fragen (FAQ)",
    keyFeatures: "Hauptmerkmale",
    commonUseCases: "Typische Anwendungsbereiche",
    relatedTools: "Verwandte Tools",
    moreToolsHeading: "Weitere Tools in dieser Kategorie entdecken",
    moreFinanceHeading: "Weitere Hypotheken- & Finanzrechner entdecken",
    viewAllTools: "Alle Entwickler-Tools anzeigen",
    viewAllFinance: "Alle Finanzrechner anzeigen",
    guideBadge: "Ausführlicher Technik-Ratgeber",
    guideCta: "Vollständigen Ratgeber Lesen",
    minRead: "Min. Lesezeit",
    collectionsHeading: "Kuratierte Workflow-Toolkits",
    viewAllCollections: "Alle Sammlungen entdecken",
  },
  fr: {
    home: "Accueil",
    developerTools: "Outils Développeur",
    financialCalculators: "Calculatrices Financières",
    howToUse: (title) => `Comment utiliser ${title}`,
    step: "Étape",
    realExamples: "Exemples Concrets",
    faq: "Foire Aux Questions (FAQ)",
    keyFeatures: "Fonctionnalités Clés",
    commonUseCases: "Cas d'Utilisation Fréquents",
    relatedTools: "Outils Connexes",
    moreToolsHeading: "Découvrir Plus d'Outils dans Cette Catégorie",
    moreFinanceHeading: "Découvrir nos Calculatrices Hypothécaires & Financières",
    viewAllTools: "Voir Tous les Outils",
    viewAllFinance: "Voir Toutes les Calculatrices Financières",
    guideBadge: "Guide Technique Complet",
    guideCta: "Lire le Guide Complet",
    minRead: "min de lecture",
    collectionsHeading: "Packs d'Outils Thématiques",
    viewAllCollections: "Explorer toutes les collections",
  }
};

// SSG configuration — fully static, no revalidation needed.
// All tool data lives in TypeScript source files (lib/data/tools/).
// Content only changes when code is deployed, so revalidate=false (build-time only)
// eliminates all ISR background re-renders, saving Vercel free tier limits.
export const revalidate = false;
export const dynamicParams = false;

// SSG: pre-render every locale × tool slug combination at build time
// This produces static HTML served from CDN edge — much better LCP than SSR
export function generateStaticParams() {
  return Object.keys(allToolsConfig).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const resolvedParams = await params;
  const { locale, slug } = resolvedParams;
  const config = getToolConfig(slug);
  if (!config) return {};

  const mdData = getMarkdownContent(slug, locale);

  const rawTitleCandidate = mdData?.data?.metaTitle || mdData?.data?.title || config.title;
  const rawMetaTitle = locale !== 'en' ? localizeFallbackToolTitle(rawTitleCandidate, locale) : rawTitleCandidate;
  const metaTitle = optimizeSerpTitle(rawMetaTitle, locale, 'tool');
  const rawMetaDescription = mdData?.data?.metaDescription || mdData?.data?.shortDescription || config.shortDescription;
  const metaDescription = optimizeSerpDescription(rawMetaDescription, config.shortDescription);
  const metaKeywords = mdData?.data?.metaKeywords || config.keywords.join(", ");
  const alternates = getCanonicalAndAlternates('/tools/[slug]', locale, slug);

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: metaKeywords,
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: alternates.canonical,
      siteName: 'NexusCalculator',
      locale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
    },
    robots: {
      index: true,
      follow: true,
    },
    alternates,
  };
}

export default async function ToolPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const resolvedParams = await params;
  const { locale, slug: resolvedSlug } = resolvedParams;
  setRequestLocale(locale);
  const config = getToolConfig(resolvedSlug);

  if (!config) {
    notFound();
  }

  const baseUrl = (process.env.APP_URL || 'https://www.nexuscalculator.net').replace(/\/$/, '');
  const canonicalUrl = getCanonicalUrl('/tools/[slug]', locale, config.slug);

  const mdData = getMarkdownContent(resolvedSlug, locale);
  const hasLocalizedMd = fs.existsSync(path.join(process.cwd(), "content", "tools", locale, `${resolvedSlug}.md`));
  const localizedData = (locale === 'en' || hasLocalizedMd) ? mdData?.data : undefined;

  const rawPageTitle = localizedData?.title || localizedData?.metaTitle?.split(/\s*[|–—-]\s*/)[0]?.trim() || config.title;
  const pageTitle = locale !== 'en' ? localizeFallbackToolTitle(rawPageTitle, locale) : rawPageTitle;
  const pageShortDesc = localizedData?.shortDescription || localizedData?.metaDescription || config.shortDescription;
  const rawLongDesc = locale === 'en' ? (mdData?.content?.trim() || config.longDescription) : (hasLocalizedMd ? (mdData?.content?.trim() || '') : '');

  const {
    enrichedMarkdown: pageLongDesc,
    localizedExamples: pageExamples,
    resolvedFaqs: pageFaqs,
    resolvedHowToSteps: pageHowToSteps,
    resolvedFeatures: pageFeatures,
    resolvedUseCases: pageUseCases,
  } = enrichToolSeoContent({
    config,
    locale,
    localizedTitle: pageTitle,
    localizedShortDesc: pageShortDesc,
    rawMarkdown: rawLongDesc,
    hasLocalizedMd,
    localizedFeatures: localizedData?.features,
    localizedUseCases: localizedData?.useCases,
    localizedFaqs: localizedData?.faqs,
    localizedHowToSteps: localizedData?.howToSteps,
  });
  const isFinancialTool = config.category === 'Financial Calculators';
  const reviewerCategory = config.slug === 'mortgage-calculator-uk' ? 'uk-financial' : (config.category || 'Engineering');
  const reviewerByline = getLocalizedReviewerByline(reviewerCategory, locale, isFinancialTool ? '2026-12-18' : '2026-11-19');
  const ioLabels: Record<string, { input: string; output: string }> = {
    en: { input: 'Input', output: 'Output' },
    es: { input: 'Entrada', output: 'Salida' },
    fr: { input: 'Entrée', output: 'Sortie' },
    de: { input: 'Eingabe', output: 'Ausgabe' },
  };
  const io = ioLabels[locale] || ioLabels.en;

  const t = toolPageTranslations[locale] || toolPageTranslations.en;
  const toolsSegment = toolPathSegments[locale] || 'tools';
  const currentToolHref = `/${locale}/${toolsSegment}/${config.slug}`;

  // Companion guide lookup (matches exact tool guide or category-matched tool guide)
  const relatedGuide = getGuideForTool(config.slug, config.category);
  const localizedGuide = relatedGuide ? getLocalizedGuide(relatedGuide, locale) : null;
  const guideSlug = relatedGuide ? (relatedGuide.slugs?.[locale as keyof typeof relatedGuide.slugs] || relatedGuide.slug) : null;

  // Curated workflow collections lookup for bidirectional internal linking
  const relatedCollections = getCollectionsForSlug(config.slug, config.category, 2);

  // Circular window of 8 sibling tools in the same category (for Financial Calculators tools, show 8 Finance/Mortgage calculators to preserve YMYL topical coherence)
  const financialSiblingSlugs = [
    'mortgage-calculator',
    'amortization-calculator',
    'mortgage-payoff-calculator',
    'mortgage-refinance-calculator',
    'mortgage-amortization-calculator',
    'house-affordability-calculator',
    'down-payment-calculator',
    'canadian-mortgage-calculator',
  ];
  const siblingCalcs = isFinancialTool
    ? financialSiblingSlugs
        .map((cSlug) => getCalculatorBySlug(cSlug))
        .filter((c): c is NonNullable<ReturnType<typeof getCalculatorBySlug>> => Boolean(c))
    : [];

  const allToolsList = Object.values(allToolsConfig);
  const categoryTools = allToolsList.filter((item) => item.category === config.category);
  const currentCategoryIdx = Math.max(0, categoryTools.findIndex((item) => item.slug === config.slug));
  const siblingTools: typeof allToolsList = [];
  const seenSlugs = new Set<string>([config.slug]);

  if (!isFinancialTool) {
    for (let offset = 1; offset < categoryTools.length && siblingTools.length < 8; offset++) {
      const candidate = categoryTools[(currentCategoryIdx + offset) % categoryTools.length];
      if (candidate && !seenSlugs.has(candidate.slug)) {
        seenSlugs.add(candidate.slug);
        siblingTools.push(candidate);
      }
    }
    if (siblingTools.length < 8) {
      const currentGlobalIdx = Math.max(0, allToolsList.findIndex((item) => item.slug === config.slug));
      for (let offset = 1; offset < allToolsList.length && siblingTools.length < 8; offset++) {
        const candidate = allToolsList[(currentGlobalIdx + offset) % allToolsList.length];
        if (candidate && !seenSlugs.has(candidate.slug)) {
          seenSlugs.add(candidate.slug);
          siblingTools.push(candidate);
        }
      }
    }
  }

  // Generate Schemas
  const breadcrumbCategoryName = isFinancialTool ? t.financialCalculators : t.developerTools;
  const breadcrumbCategoryItem = isFinancialTool
    ? getCanonicalUrl('/calculators/category/[category]', locale, 'financial')
    : getCanonicalUrl('/tools', locale);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": t.home, "item": getCanonicalUrl('/', locale) },
      { "@type": "ListItem", "position": 2, "name": breadcrumbCategoryName, "item": breadcrumbCategoryItem },
      { "@type": "ListItem", "position": 3, "name": pageTitle, "item": canonicalUrl }
    ]
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": pageFaqs.map((q: any) => ({
      "@type": "Question",
      "name": q.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": q.answer
      }
    }))
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": pageTitle,
    "applicationCategory": isFinancialTool ? "FinanceApplication" : "DeveloperApplication",
    "operatingSystem": "All",
    "browserRequirements": "Requires JavaScript. Requires HTML5.",
    "description": pageShortDesc,
    "url": canonicalUrl,
    "inLanguage": locale,
    "dateModified": reviewerByline.lastUpdated,
    "author": {
      "@type": "Organization",
      "name": "NexusCalculator",
      "url": baseUrl
    },
    "reviewedBy": {
      "@type": "Organization",
      "name": reviewerByline.reviewer,
      "url": getCanonicalUrl('/about-us', locale)
    },
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": ["h1", "#tool-hero-desc"]
    },
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": config.slug === 'mortgage-calculator-uk' ? "GBP" : "USD"
    }
  };

  // HowTo schema — unlocks step-by-step rich results in Google Search
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": t.howToUse(pageTitle),
    "description": pageShortDesc,
    "url": canonicalUrl,
    "step": pageHowToSteps.map((stepText: string, index: number) => ({
      "@type": "HowToStep",
      "position": index + 1,
      "name": `${t.step} ${index + 1}`,
      "text": stepText
    }))
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">
      {/* Schemas */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {pageFaqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />
      {pageHowToSteps.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      )}

      {/* Breadcrumb */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex items-center space-x-2 text-sm text-slate-500 dark:text-slate-400">
          <Link href="/" className="hover:text-[#518231] transition-colors">{t.home}</Link>
          <ChevronRight size={14} />
          {isFinancialTool ? (
            <Link
              href={{ pathname: '/calculators/category/[category]', params: { category: 'financial' } }}
              className="hover:text-[#518231] transition-colors"
            >
              {t.financialCalculators}
            </Link>
          ) : (
            <Link href="/tools" className="hover:text-[#518231] transition-colors">{t.developerTools}</Link>
          )}
          <ChevronRight size={14} />
          <span className="text-slate-900 dark:text-slate-200 font-medium">{pageTitle}</span>
        </nav>
      </div>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* SEO Hero Section */}
        <section className="text-center py-8 max-w-4xl mx-auto space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {pageTitle}
          </h1>
          <p id="tool-hero-desc" className="text-lg md:text-xl text-slate-600 dark:text-slate-400">
            {pageShortDesc}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-slate-500 dark:text-slate-400">
            <FavoriteButton
              slug={config.slug}
              title={pageTitle}
              type="developer-tool"
              href={currentToolHref}
            />
            <ShareButton
              slug={config.slug}
              title={pageTitle}
              locale={locale}
              canonicalUrl={canonicalUrl}
            />
            <EmbedButton
              slug={config.slug}
              title={pageTitle}
              locale={locale}
              canonicalUrl={canonicalUrl}
              isTool={true}
            />
            <span>•</span>
            <span>
              <Link href="/about-us" className="hover:text-[#518231] transition-colors">
                <strong className="text-slate-700 dark:text-slate-300">{reviewerByline.reviewedBy} {reviewerByline.reviewer}</strong>
              </Link>{' '}
              ({reviewerByline.verifiedBadge})
            </span>
          </div>
        </section>

        <ToolVisitTracker
          slug={config.slug}
          title={pageTitle}
          type="developer-tool"
          href={currentToolHref}
        />

        {/* Above-the-Fold Horizontal Leaderboard Banner (Mobile & Desktop — responsive horizontal for high viewability) */}
        <div className="block w-full max-w-[728px] mx-auto print:hidden">
          <AdSenseContainer
            slot="tools_content_top"
            format="horizontal"
            responsive={true}
            lazy={false}
            className="my-2"
          />
        </div>

        {/* Main Tool Interface */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-2 sm:p-6 lg:p-8">
          <NextIntlClientProvider
            locale={locale}
            messages={await getMessages().then((m: any) => ({
              Tools: m?.Tools,
              tools: m?.tools,
              HmacGenerator: m?.HmacGenerator,
              PasswordGenerator: m?.PasswordGenerator,
              QrCodeGenerator: m?.QrCodeGenerator,
              MortgageCalculatorUk: m?.MortgageCalculatorUk,
            }))}
          >
            <ToastProvider>
              <ToolViewWrapper
                slug={config.slug}
                title={pageTitle}
                shortDesc={pageShortDesc}
                locale={locale}
                features={pageFeatures}
                sampleExample={pageExamples[0]}
              />
            </ToastProvider>
          </NextIntlClientProvider>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-8">
          <div className="lg:col-span-2 space-y-12">
            {/* Lazy-Loaded Horizontal Ad (Safely separated below interactive tool workspace; loads on scroll for high viewability) */}
            <div className="block w-full max-w-[728px] mx-auto print:hidden">
              <AdSenseContainer slot="tools_content_middle" format="horizontal" lazy={true} />
            </div>

            {/* Companion Guide Callout */}
            {localizedGuide && guideSlug && (
              <aside aria-label="Technical Guide" className="p-6 md:p-8 bg-gradient-to-br from-emerald-50/40 via-white to-slate-50 dark:from-[#518231]/10 dark:via-slate-900 dark:to-slate-900/60 rounded-2xl border border-[#518231]/25 dark:border-[#518231]/35 shadow-sm relative overflow-hidden group">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-xl bg-[#518231]/10 text-[#518231] dark:text-[#6fa844] shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#518231] dark:text-[#6fa844]">
                      {t.guideBadge}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 self-start sm:self-auto shrink-0">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {localizedGuide.readingTime} {t.minRead}
                  </span>
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-[#518231] dark:group-hover:text-[#6fa844] transition-colors">
                  {localizedGuide.title}
                </h2>
                <p className="text-slate-600 dark:text-slate-300 text-sm md:text-base leading-relaxed mb-6 max-w-3xl">
                  {localizedGuide.description}
                </p>
                <div>
                  <Link
                    href={{ pathname: '/guides/[slug]', params: { slug: guideSlug } }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#518231] hover:bg-[#436a28] text-white text-sm font-semibold shadow-sm transition-all hover:gap-3"
                  >
                    <span>{t.guideCta}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                </div>
              </aside>
            )}

            {/* Explanation / SEO Article */}
            <section className="prose prose-slate dark:prose-invert max-w-none prose-headings:text-[#518231] prose-a:text-[#518231]">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                  h1({ node, children, ...props }: any) {
                    return <h2 {...props}>{children}</h2>;
                  },
                  table({ node, children, ...props }: any) {
                    return (
                      <div className="my-6 w-full overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                        <table className="w-full text-sm border-collapse my-0" {...props}>
                          {children}
                        </table>
                      </div>
                    );
                  },
                  thead({ node, children, ...props }: any) {
                    return (
                      <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700" {...props}>
                        {children}
                      </thead>
                    );
                  },
                  th({ node, children, ...props }: any) {
                    return (
                      <th className="px-4 py-3 text-left font-bold text-slate-900 dark:text-white whitespace-nowrap" {...props}>
                        {children}
                      </th>
                    );
                  },
                  td({ node, children, ...props }: any) {
                    return (
                      <td className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300" {...props}>
                        {children}
                      </td>
                    );
                  },
                  a({ node, href, children, ...props }: any) {
                    const resolvedHref = canonicalizeInternalHref(href, locale);
                    return (
                      <a href={resolvedHref} {...props}>
                        {children}
                      </a>
                    );
                  },
                }}
              >
                {renderMarkdownMath(pageLongDesc)}
              </ReactMarkdown>
            </section>

            {/* How To Use */}
            {pageHowToSteps.length > 0 && (
              <section className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Lightbulb className="text-[#518231]" /> {t.howToUse(pageTitle)}
                </h2>
                <div className="grid gap-4">
                  {pageHowToSteps.map((step: string, idx: number) => (
                    <div key={idx} className="flex gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
                      <div className="w-8 h-8 shrink-0 rounded-full bg-[#518231]/10 text-[#518231] flex items-center justify-center font-bold">
                        {idx + 1}
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 mt-1">{step}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Real Examples */}
            {pageExamples.length > 0 && (
              <section className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Code className="text-[#518231]" /> {t.realExamples}
                </h2>
                <div className="space-y-8">
                  {pageExamples.map((ex, idx) => (
                    <div key={idx} className="bg-slate-900 rounded-xl overflow-hidden shadow-lg border border-slate-800">
                      <div className="px-6 py-4 bg-slate-800 border-b border-slate-700">
                        <h3 className="text-lg font-bold text-white">{ex.title}</h3>
                        <p className="text-sm text-slate-400">{ex.description}</p>
                      </div>
                      <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                        <div className="p-4">
                          <div className="text-xs font-semibold text-slate-500 mb-2 uppercase">{io.input}</div>
                          <pre className="text-sm text-slate-300 overflow-x-auto p-2 bg-slate-950 rounded-lg custom-scrollbar"><code>{ex.input}</code></pre>
                        </div>
                        <div className="p-4">
                          <div className="text-xs font-semibold text-[#518231] mb-2 uppercase">{io.output}</div>
                          <pre className="text-sm text-green-400 overflow-x-auto p-2 bg-slate-950 rounded-lg custom-scrollbar"><code>{ex.output}</code></pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* FAQ Section */}
            {pageFaqs.length > 0 && (
              <section className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <HelpCircle className="text-[#518231]" /> {t.faq}
                </h2>
                <div className="space-y-4">
                  {pageFaqs.map((faq: any, idx: number) => (
                    <details key={idx} className="group bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                      <summary className="flex items-center justify-between p-6 cursor-pointer font-semibold text-slate-900 dark:text-white list-none [&::-webkit-details-marker]:hidden">
                        {faq.question}
                        <ChevronRight className="transform group-open:rotate-90 transition-transform text-slate-400" />
                      </summary>
                      <div className="px-6 pb-6 text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4">
                        {faq.answer}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="space-y-8">
            {/* High-Viewability Right Sidebar Ad (Desktop only — responsive rectangle unlocks 300x250 + 336x280 + native bids) */}
            <div className="hidden lg:block w-full max-w-[336px] mx-auto">
              <AdSenseContainer
                slot="tools_sidebar"
                format="rectangle"
                responsive={true}
                className="my-0"
              />
            </div>

            {/* Features */}
            {pageFeatures.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <Zap className="text-amber-500" /> {t.keyFeatures}
                </h3>
                <ul className="space-y-3">
                  {pageFeatures.map((feature: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#518231] shrink-0 mt-2"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Use Cases */}
            {pageUseCases.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <Layers className="text-blue-500" /> {t.commonUseCases}
                </h3>
                <ul className="space-y-3">
                  {pageUseCases.map((useCase: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-2"></div>
                      {useCase}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Related Tools */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{t.relatedTools}</h3>
              <div className="space-y-2">
                {config.relatedTools.map((tool, idx) => {
                  // Link-integrity guard: only emit links that resolve to a real page.
                  // A slug can be a developer tool OR a calculator (e.g. UK mortgage tool → calculators).
                  const isTool = Boolean(allToolsConfig[tool.slug]);
                  const isCalc = !isTool && Boolean(getCalculatorBySlug(tool.slug));
                  if (!isTool && !isCalc) return null;
                  const relatedMd = isTool ? getMarkdownContent(tool.slug, locale) : null;
                  const rawToolName = relatedMd?.data?.title || relatedMd?.data?.metaTitle?.split(/\s*[|–—-]\s*/)[0]?.trim() || tool.name;
                  const localizedToolName = isCalc
                    ? getLocalizedCalcMeta(tool.slug, locale, tool.name).title
                    : (locale !== 'en' ? localizeFallbackToolTitle(rawToolName, locale) : rawToolName);
                  return (
                    <Link
                      key={idx}
                      href={isCalc
                        ? ({ pathname: '/calculators/[slug]', params: { slug: tool.slug } } as any)
                        : { pathname: '/tools/[slug]', params: { slug: tool.slug } }}
                      className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-lg hover:shadow-md transition-all border border-slate-100 dark:border-slate-800 group"
                    >
                      <span className="font-medium text-slate-700 dark:text-slate-300 group-hover:text-[#518231] transition-colors">{localizedToolName}</span>
                      <ArrowRight size={16} className="text-slate-400 group-hover:text-[#518231] group-hover:translate-x-1 transition-all" />
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Curated Workflow Collections */}
            {relatedCollections.length > 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-[#518231]" /> {t.collectionsHeading}
                  </h3>
                  <Link
                    href={resolveIntlHref('/collections')}
                    className="text-xs font-bold text-[#518231] hover:underline"
                  >
                    {t.viewAllCollections}
                  </Link>
                </div>
                <div className="space-y-3">
                  {relatedCollections.map((col) => {
                    const colTr = col.translations?.[locale];
                    const colTitle = colTr?.title || col.title;
                    const colDesc = colTr?.description || col.description;
                    return (
                      <Link
                        key={col.slug}
                        href={resolveIntlHref(`/collections/${col.slug}`)}
                        className="group block p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:border-[#518231]/35 transition-all"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-[#518231] transition-colors">
                            {colTitle}
                          </span>
                          <ArrowRight size={14} className="text-slate-400 group-hover:text-[#518231] group-hover:translate-x-1 transition-all shrink-0" />
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {colDesc}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Lazy Sticky Working-Area Sidebar Display Ad (Desktop only — unlocks 300x600 Half-Page & 300x250 bids) */}
            <div className="hidden lg:block sticky top-28 w-full max-w-[300px] mx-auto pt-2">
              <AdSenseContainer
                slot="tools_sidebar_sticky"
                format="vertical"
                responsive={true}
                lazy={true}
                className="my-0"
              />
            </div>
          </div>
        </div>

        {/* Related Finance Calculators Grid (for Financial Calculators tools) */}
        {isFinancialTool && siblingCalcs.length > 0 && (
          <section className="mt-16 border-t border-slate-200 dark:border-slate-800 pt-16">
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t.moreFinanceHeading}</h2>
              <Link
                href={{ pathname: '/calculators/category/[category]', params: { category: 'financial' } }}
                className="text-sm font-bold text-[#518231] hover:text-[#436a28] dark:text-[#6fa844] dark:hover:text-[#518231] hover:underline inline-flex items-center"
              >
                {t.viewAllFinance} <ChevronRight className="w-4 h-4 ml-1 rtl:rotate-180" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {siblingCalcs.map((calc) => {
                const localizedMeta = getLocalizedCalcMeta(calc.slug, locale, calc.title, calc.description);
                return (
                  <Link
                    key={calc.slug}
                    href={{ pathname: '/calculators/[slug]', params: { slug: calc.slug } } as any}
                    className="group flex flex-col bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-[#518231]/30 dark:hover:border-[#518231]/40 transition-all"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#518231]/10 text-[#518231] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Calculator className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-[#518231] transition-colors">
                      {localizedMeta.title}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                      {localizedMeta.description}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Circular Category Sibling Tools Grid (Uniform Internal Link Graph) */}
        {!isFinancialTool && siblingTools.length > 0 && (
          <section className="mt-16 border-t border-slate-200 dark:border-slate-800 pt-16">
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t.moreToolsHeading}</h2>
              <Link
                href="/tools"
                className="text-sm font-bold text-[#518231] hover:text-[#436a28] dark:text-[#6fa844] dark:hover:text-[#518231] hover:underline inline-flex items-center"
              >
                {t.viewAllTools} <ChevronRight className="w-4 h-4 ml-1 rtl:rotate-180" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {siblingTools.map((sibling) => {
                const siblingMd = getMarkdownContent(sibling.slug, locale);
                const rawSiblingTitle = siblingMd?.data?.title || siblingMd?.data?.metaTitle?.split(/\s*[|–—-]\s*/)[0]?.trim() || sibling.title;
                const siblingTitle = locale !== 'en' ? localizeFallbackToolTitle(rawSiblingTitle, locale) : rawSiblingTitle;
                const siblingDesc = siblingMd?.data?.shortDescription || siblingMd?.data?.metaDescription || sibling.shortDescription;
                return (
                  <Link
                    key={sibling.slug}
                    href={{ pathname: '/tools/[slug]', params: { slug: sibling.slug } }}
                    className="group flex flex-col bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-[#518231]/30 dark:hover:border-[#518231]/40 transition-all"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#518231]/10 text-[#518231] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Wrench className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-[#518231] transition-colors">
                      {siblingTitle}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                      {siblingDesc}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
        {/* Crawlable SSR Cross-Locale Sibling Links — passes PageRank directly across en / es / fr / de */}
        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800">
          <LocaleSiblingLinks
            languages={getCanonicalAndAlternates('/tools/[slug]', locale, config.slug).languages}
            currentLocale={locale}
          />
        </div>
      </main>
    </div>
  );
}
