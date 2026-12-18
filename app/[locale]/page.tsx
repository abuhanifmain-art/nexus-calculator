import { Link } from "../../i18n/routing";
import { Calculator, LineChart, Activity, Search, MousePointerClick, Zap, ChevronDown, ArrowRight, Code, Layers, CheckCircle2, Smartphone, Lock, UserX, Users, Rocket, FolderOpen, FileCode, ShieldCheck } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Metadata } from 'next';
import { routing, resolveIntlHref } from '../../i18n/routing';
import { FavoriteCalculatorLink } from "../components/FavoriteCalculatorLink";
import { HomeSearchBar } from "../components/HomeSearchBar";
import { NewsletterForm } from "../components/NewsletterForm";
import { AdSenseContainer } from "../components/AdSenseContainer";
import dynamic from 'next/dynamic';
import {
  heroCopy,
  developerEssentialsCopy,
  categoryDataByLocale,
  whyChooseUsCopy,
  realWorldWorkflowsCopy,
  communitySectionCopy,
  curatedCollectionsCopy,
  trustStatsCopy,
  realWorldScenariosCopy,
  faqCopy,
  newsletterCopy,
} from "./homeCopy";

import { AnimatedCounter } from "../components/AnimatedCounter";
import { ScrollReveal } from "../components/ScrollReveal";

// ── Below-fold components: code-split into separate chunks ────────────────────
// These components import Firebase (DynamicTrending, RecentDiscussions) or read
// client-only storage (FavoritesSection, ContinueWhereYouLeftOff). Loading them
// lazily keeps them off the critical path while AnimatedCounter & ScrollReveal
// stay statically rendered in HTML for zero-flicker SSR & Googlebot indexing.
const FavoritesSection      = dynamic(() => import('../components/FavoritesSection').then(m => m.FavoritesSection), { loading: () => null });
const ContinueWhereYouLeftOff = dynamic(() => import('../components/ContinueWhereYouLeftOff').then(m => m.ContinueWhereYouLeftOff), { loading: () => null });
const RecentDiscussions     = dynamic(() => import('../components/RecentDiscussions').then(m => m.RecentDiscussions), { loading: () => null });
const DynamicTrending       = dynamic(() => import('../components/DynamicTrending').then(m => m.DynamicTrending), { loading: () => null });

// SSG configuration — fully static, no revalidation needed.
// The homepage content is entirely static (translations + static data).
// Dynamic sections (FavoritesSection, ContinueWhereYouLeftOff, DynamicTrending,
// RecentDiscussions) are all client-side components that fetch their own data
// after hydration — they do NOT require SSR on every request.
// revalidate=false prevents Vercel from re-rendering this page in the background,
// saving ISR quota on the free tier.
export const revalidate = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const { getCanonicalAndAlternates, getCanonicalUrl, optimizeSerpTitle } = await import('@/lib/utils/seoUtils');
  const canonicalUrl = getCanonicalUrl('/', locale);
  const baseUrl = (process.env.APP_URL || 'https://www.nexuscalculator.net')
    .replace(/\/$/, '')
    .replace('://nexuscalculator.net', '://www.nexuscalculator.net');
  const metadataByLocale: Record<string, { title: string; description: string }> = {
    en: {
      title: 'Nexus | Ultimate Calculators & Developer Tools Platform',
      description: 'Free ecosystem for professionals. Access hundreds of precise calculators and developer tools instantly: mortgage calculator, JSON formatter, and more.',
    },
    es: {
      title: 'Nexus | Plataforma Definitiva de Calculadoras y Herramientas para Desarrolladores',
      description: 'Ecosistema gratuito para profesionales. Acceda a cientos de calculadoras precisas y herramientas de desarrollo al instante: calculadora de hipotecas, formateador JSON y más.',
    },
    fr: {
      title: 'Nexus | Plateforme Ultime de Calculatrices et Outils Développeur',
      description: 'Écosystème gratuit pour les professionnels. Accédez instantanément à des centaines de calculatrices précises et d\'outils développeur : simulateur hypothécaire, formateur JSON, etc.',
    },
    de: {
      title: 'Nexus | Ultimative Plattform für Rechner & Entwickler-Tools',
      description: 'Kostenloses Ökosystem für Profis. Greifen Sie sofort auf Hunderte präzise Rechner und Entwickler-Tools zu: Hypothekenrechner, JSON-Formatierer und mehr.',
    },
  };

  const meta = metadataByLocale[locale] || metadataByLocale.en;

  return {
    title: optimizeSerpTitle(meta.title, locale, 'page'),
    description: meta.description,
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: canonicalUrl,
      siteName: 'Nexus Calculator',
      type: 'website',
      locale: locale,
      images: [
        {
          url: `${baseUrl}/icons/icon-512x512.png`,
          width: 512,
          height: 512,
          alt: `${meta.title} — Nexus Calculator`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
      images: [`${baseUrl}/icons/icon-512x512.png`],
    },
    alternates: getCanonicalAndAlternates('/', locale),
  };
}



export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const resolvedParams = await params;
  setRequestLocale(resolvedParams.locale);
  const t = await getTranslations("Index");
  const baseUrl = (process.env.APP_URL || 'https://www.nexuscalculator.net')
    .replace(/\/$/, '')
    .replace('://nexuscalculator.net', '://www.nexuscalculator.net');

  const loc = resolvedParams.locale;
  const hero = heroCopy[loc] || heroCopy.en;
  const devEssentials = developerEssentialsCopy[loc] || developerEssentialsCopy.en;
  const categoryData = categoryDataByLocale[loc] || categoryDataByLocale.en;
  const whyChooseUs = whyChooseUsCopy[loc] || whyChooseUsCopy.en;
  const realWorldWorkflows = realWorldWorkflowsCopy[loc] || realWorldWorkflowsCopy.en;
  const communitySection = communitySectionCopy[loc] || communitySectionCopy.en;
  const curatedCollections = curatedCollectionsCopy[loc] || curatedCollectionsCopy.en;
  const trustStats = trustStatsCopy[loc] || trustStatsCopy.en;
  const realWorldScenarios = realWorldScenariosCopy[loc] || realWorldScenariosCopy.en;
  const faqs = faqCopy[loc] || faqCopy.en;
  const newsletter = newsletterCopy[loc] || newsletterCopy.en;

  const categoryIconMap: Record<string, { icon: any; bgColor: string; iconColor: string }> = {
    financial: { icon: LineChart, bgColor: "bg-blue-50 dark:bg-blue-900/20", iconColor: "text-blue-500" },
    health: { icon: Activity, bgColor: "bg-amber-50 dark:bg-amber-900/20", iconColor: "text-amber-500" },
    math: { icon: Calculator, bgColor: "bg-emerald-50 dark:bg-emerald-900/20", iconColor: "text-emerald-500" },
    developer: { icon: Code, bgColor: "bg-purple-50 dark:bg-purple-900/20", iconColor: "text-purple-500" },
    privacy: { icon: ShieldCheck, bgColor: "bg-sky-50 dark:bg-sky-900/20", iconColor: "text-sky-500" },
  };

  const devEssentialIcons = [Code, FileCode, Layers, Code];
  const whyChooseIcons = [Rocket, Lock, Smartphone, UserX];
  const whyChooseColors = [
    { bg: "bg-emerald-500/10", text: "text-emerald-400" },
    { bg: "bg-blue-500/10", text: "text-blue-400" },
    { bg: "bg-purple-500/10", text: "text-purple-400" },
    { bg: "bg-amber-500/10", text: "text-amber-400" },
  ];
  const workflowFeatureIcons = [LineChart, Code, Activity];
  const workflowStepIcons = [Search, MousePointerClick, CheckCircle2];
  const collectionIcons = [Code, LineChart, FolderOpen, Activity];
  const scenarioIcons = [
    { icon: LineChart, bg: "bg-blue-500/10", color: "text-blue-500" },
    { icon: Code, bg: "bg-purple-500/10", color: "text-purple-500" },
    { icon: Activity, bg: "bg-emerald-500/10", color: "text-emerald-500" },
  ];

  const heroPreviewByLocale: Record<
    string,
    {
      schemaDesc: string;
      jsonTitle: string;
      validJson: string;
      sampleUser: string;
      mortgageTitle: string;
      mortgageAmount: string;
      mortgageMeta: string;
      mortgagePaid: string;
      bmiTitle: string;
      bmiStatus: string;
      bmiRange: string;
      speedLabel: string;
      toolsBadge: string;
    }
  > = {
    en: {
      schemaDesc: "The ultimate ecosystem for calculators and developer tools.",
      jsonTitle: "JSON Formatter",
      validJson: "✓ Valid JSON",
      sampleUser: "Alex Morgan",
      mortgageTitle: "Mortgage",
      mortgageAmount: "$1,842",
      mortgageMeta: "per month · 30yr fixed",
      mortgagePaid: "68% principal paid",
      bmiTitle: "BMI Score",
      bmiStatus: "Normal ✓",
      bmiRange: "Healthy range",
      speedLabel: "2ms execution",
      toolsBadge: "379+ Tools",
    },
    es: {
      schemaDesc: "El ecosistema definitivo de calculadoras y herramientas para desarrolladores.",
      jsonTitle: "Formateador JSON",
      validJson: "✓ JSON válido",
      sampleUser: "Carlos Ruiz",
      mortgageTitle: "Hipoteca",
      mortgageAmount: "1.485 €",
      mortgageMeta: "al mes · 30 años fijo",
      mortgagePaid: "68 % capital amortizado",
      bmiTitle: "Índice IMC",
      bmiStatus: "Normal ✓",
      bmiRange: "Rango saludable",
      speedLabel: "Ejecución en 2 ms",
      toolsBadge: "379+ Herramientas",
    },
    fr: {
      schemaDesc: "L'écosystème ultime de calculatrices et d'outils pour développeurs.",
      jsonTitle: "Formateur JSON",
      validJson: "✓ JSON valide",
      sampleUser: "Camille Laurent",
      mortgageTitle: "Prêt immobilier",
      mortgageAmount: "1 520 €",
      mortgageMeta: "par mois · fixe 25 ans",
      mortgagePaid: "68 % capital remboursé",
      bmiTitle: "Indice IMC",
      bmiStatus: "Normal ✓",
      bmiRange: "Plage saine",
      speedLabel: "Exécution en 2 ms",
      toolsBadge: "379+ Outils",
    },
    de: {
      schemaDesc: "Das umfassende Ökosystem für präzise Rechner und Entwickler-Tools.",
      jsonTitle: "JSON-Formatierer",
      validJson: "✓ Gültiges JSON",
      sampleUser: "Lukas Weber",
      mortgageTitle: "Baufinanzierung",
      mortgageAmount: "1.490 €",
      mortgageMeta: "pro Monat · 20 J. fest",
      mortgagePaid: "68 % Tilgung erreicht",
      bmiTitle: "BMI-Wert",
      bmiStatus: "Normalgewicht ✓",
      bmiRange: "Gesunder Bereich",
      speedLabel: "2 ms Laufzeit",
      toolsBadge: "379+ Tools",
    },
  };
  const heroPreview = heroPreviewByLocale[loc] || heroPreviewByLocale.en;

  // WebSite schema — establishes core site identity without crawlers hitting noindex /search?q= URLs
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Nexus Calculator",
    "alternateName": ["Nexus Calculators", "Nexus Tools", "Nexus Calculator Hub"],
    "url": `${baseUrl}/${resolvedParams.locale}`,
    "inLanguage": resolvedParams.locale,
    "description": heroPreview.schemaDesc
  };

  // Organization schema — establishes brand entity
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Nexus Calculator",
    "alternateName": ["Nexus Tools Hub", "Nexus Calculator Platform"],
    "url": `${baseUrl}/en`,
    "logo": `${baseUrl}/icons/icon-512x512.png`,
    "contactPoint": {
      "@type": "ContactPoint",
      "email": "support@nexuscalculator.net",
      "contactType": "customer service"
    }
  };

  return (
    <main className="w-full">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-transparent pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-24 lg:pb-32">
        <div className="absolute inset-0 bg-gradient-to-br from-[#518231]/10 via-transparent to-[#518231]/5 -z-10" />
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            <div className="lg:w-1/2 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-sm font-semibold mb-6">
                <Zap size={16} /> <span>{hero.badge}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
                {hero.titlePart1} <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#518231] to-emerald-600">{hero.titleGradient}</span> {hero.titlePart2}
              </h1>
              <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 leading-relaxed font-medium mb-8 max-w-2xl mx-auto lg:mx-0">
                {hero.desc}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link href={"/sitemap" as any} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#518231] hover:bg-[#436a28] text-white px-8 py-4 rounded-xl text-lg transition-colors font-semibold shadow-lg shadow-green-900/20">
                  {hero.exploreBtn}
                  <ArrowRight size={20} />
                </Link>
                <Link href={"/community" as any} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-8 py-4 rounded-xl text-lg transition-colors font-semibold shadow-sm">
                  {hero.communityBtn}
                  <Users size={20} />
                </Link>
              </div>
            </div>
            <div className="lg:w-1/2 relative w-full max-w-lg lg:max-w-none mx-auto animate-slide-in-right">

              {/* Real Tool Preview Showcase — browser-chrome window */}
              <div className="relative rounded-2xl glass-panel-heavy overflow-hidden">

                {/* Accent bar */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#518231] to-emerald-400" />

                {/* Browser chrome */}
                <div className="flex items-center gap-2 px-4 py-3 border-b border-white/20 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                  <div className="ml-3 flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-1 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[#518231]" />
                    <span className="text-[10px] text-slate-400 font-mono tracking-wide">nexuscalculator.net</span>
                  </div>
                </div>

                {/* Panel content */}
                <div className="p-5 space-y-4">

                  {/* JSON Formatter preview */}
                  <div className="rounded-xl bg-slate-900 p-4 animate-fade-in-up-1">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Code className="text-purple-400" size={13} />
                        <span className="text-xs font-semibold text-slate-300">{heroPreview.jsonTitle}</span>
                      </div>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono">{heroPreview.validJson}</span>
                    </div>
                    <div className="space-y-0.5 text-[11px] font-mono leading-relaxed">
                      <div><span className="text-slate-500">{"{"}</span></div>
                      <div>
                        <span className="text-slate-600 select-none">{"  "}</span>
                        <span className="text-blue-400">{`"user"`}</span>
                        <span className="text-slate-500">{": "}</span>
                        <span className="text-amber-300">{`"${heroPreview.sampleUser}"`}</span>
                        <span className="text-slate-500">,</span>
                      </div>
                      <div>
                        <span className="text-slate-600 select-none">{"  "}</span>
                        <span className="text-blue-400">{`"balance"`}</span>
                        <span className="text-slate-500">{": "}</span>
                        <span className="text-emerald-400">9823.50</span>
                        <span className="text-slate-500">,</span>
                      </div>
                      <div>
                        <span className="text-slate-600 select-none">{"  "}</span>
                        <span className="text-blue-400">{`"verified"`}</span>
                        <span className="text-slate-500">{": "}</span>
                        <span className="text-pink-400">true</span>
                      </div>
                      <div><span className="text-slate-500">{"}"}</span></div>
                    </div>
                  </div>

                  {/* Mortgage + BMI side by side */}
                  <div className="grid grid-cols-2 gap-3">

                    {/* Mortgage result card */}
                    <div className="rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 p-3 animate-fade-in-up-2">
                      <div className="flex items-center gap-1.5 mb-2">
                        <LineChart size={11} className="text-blue-500" />
                        <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">{heroPreview.mortgageTitle}</span>
                      </div>
                      <div className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">{heroPreview.mortgageAmount}</div>
                      <div className="text-[10px] text-slate-500 mb-2">{heroPreview.mortgageMeta}</div>
                      <div className="h-1.5 bg-blue-100 dark:bg-blue-800 rounded-full overflow-hidden">
                        <div className="h-full w-[68%] bg-gradient-to-r from-blue-400 to-blue-600 rounded-full" />
                      </div>
                      <div className="text-[9px] text-slate-400 mt-1">{heroPreview.mortgagePaid}</div>
                    </div>

                    {/* BMI score card */}
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 p-3 animate-fade-in-up-3">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Activity size={11} className="text-emerald-500" />
                        <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">{heroPreview.bmiTitle}</span>
                      </div>
                      <div className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">22.4</div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mb-2">{heroPreview.bmiStatus}</div>
                      {/* BMI range gauge */}
                      <div className="flex gap-0.5 rounded-full overflow-hidden">
                        <div className="h-1.5 flex-1 bg-blue-400" />
                        <div className="h-1.5 flex-1 bg-emerald-400 ring-1 ring-emerald-500" />
                        <div className="h-1.5 flex-1 bg-amber-400" />
                        <div className="h-1.5 flex-1 bg-red-400" />
                      </div>
                      <div className="text-[9px] text-slate-400 mt-1">{heroPreview.bmiRange}</div>
                    </div>

                  </div>
                </div>
              </div>

              {/* Floating chip — execution speed */}
              {/* left-2 sm:-left-5: stays inside viewport on 320-375px phones */}
              <div className="absolute left-2 -bottom-3 sm:-left-5 sm:-bottom-5 bg-white dark:bg-slate-800 p-3 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 flex items-center gap-2.5 animate-[bounce_4s_ease-in-out_infinite] z-10">
                <div className="bg-amber-100 text-amber-600 p-1.5 rounded-lg">
                  <Zap size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800 dark:text-white">{heroPreview.jsonTitle}</div>
                  <div className="text-[10px] text-slate-500">{heroPreview.speedLabel}</div>
                </div>
              </div>

              {/* Floating chip — tool count */}
              {/* top-2 sm:-top-4: stays inside viewport on small screens */}
              <div className="absolute top-2 right-2 sm:-top-4 sm:-right-4 bg-[#518231] text-white px-3 py-2 rounded-xl shadow-lg shadow-green-900/25 flex items-center gap-1.5 z-10 animate-fade-in-down">
                <Zap size={13} className="fill-white" />
                <span className="text-xs font-bold">{heroPreview.toolsBadge}</span>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Retention Widget: Continue Where You Left Off */}
      <ContinueWhereYouLeftOff />

      {/* Global Search Section */}
      <section className="relative z-20 -mt-6 sm:-mt-10 max-w-[900px] mx-auto px-4 sm:px-6 w-full">
        <HomeSearchBar />
      </section>

      {/* High-Viewability Homepage Horizontal Display Banner (Cleanly separated below search bar) */}
      <div className="max-w-[970px] mx-auto px-4 sm:px-6 pt-8 print:hidden">
        <AdSenseContainer
          slot="home_content_top"
          format="horizontal"
          responsive={true}
          lazy={false}
          className="my-0"
        />
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16 sm:space-y-24">
        
        {/* Recently Used / Favorites */}
        <FavoritesSection />

        {/* SEO Freshness / Trending (Dynamic) */}
        <DynamicTrending />

        {/* Featured Developer Tools */}
        <section>
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">{devEssentials.heading}</h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">{devEssentials.subtitle}</p>
            </div>
            <Link href={"/tools" as any} className="hidden sm:flex items-center gap-1 text-[#518231] font-semibold hover:text-[#436a28]">
              {devEssentials.viewAll} <ArrowRight size={16} />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {devEssentials.tools.map((tool, i) => {
               const IconComponent = devEssentialIcons[i] || Code;
               return (
                 <Link key={i} prefetch={false} href={resolveIntlHref(tool.href)} className="glass-panel rounded-2xl p-6 hover:shadow-2xl hover:-translate-y-1 hover:border-[#518231]/50 dark:hover:border-[#518231]/50 transition-all duration-300 group">
                   <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#518231]/10 transition-colors">
                     <IconComponent className="text-slate-600 dark:text-slate-400 group-hover:text-[#518231] transition-colors" size={24} />
                   </div>
                   <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{tool.name}</h3>
                   <p className="text-sm text-slate-600 dark:text-slate-400">{tool.desc}</p>
                 </Link>
               );
             })}
          </div>
        </section>

        {/* Popular Categories */}
        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-6 sm:mb-8 text-center">{categoryData.heading}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {categoryData.categories.map((category) => {
              const meta = categoryIconMap[category.id] || { icon: Calculator, bgColor: "bg-emerald-50 dark:bg-emerald-900/20", iconColor: "text-emerald-500" };
              const IconComp = meta.icon;
              return (
                <div key={category.id} className="glass-panel rounded-2xl overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                  <div className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 border border-slate-100 dark:border-slate-700 ${meta.bgColor}`}>
                        <IconComp className={meta.iconColor} size={28} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight mb-1">{category.title}</h3>
                        <span className="text-xs font-semibold text-[#518231] bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded">{category.count}</span>
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 h-10">{category.desc}</p>
                    <ul className="space-y-2 mb-4">
                      {category.links.slice(0, 4).map((link) => (
                        <li key={link.name}>
                           <Link prefetch={false} href={resolveIntlHref(link.href)} className="text-sm text-slate-600 dark:text-slate-300 hover:text-[#518231] dark:hover:text-[#518231] font-medium transition-colors flex items-center gap-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                             {link.name}
                           </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      prefetch={false}
                      href={resolveIntlHref(
                        category.id === 'developer' || category.id === 'privacy'
                          ? '/tools'
                          : `/calculators/category/${category.id}`
                      )}
                      className="text-sm font-semibold text-[#518231] hover:text-[#436a28] flex items-center gap-1 mt-4"
                    >
                      {categoryData.viewAll} <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Why NexusCalculator */}
        <section className="bg-[#090E17] rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-8 md:p-16 relative overflow-hidden text-center border border-white/10 shadow-2xl shadow-green-900/10">
           <div className="absolute inset-0 opacity-10 bg-radial-pattern" />
           <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#518231] blur-[100px] rounded-full opacity-20" />
           
           <div className="relative z-10">
             <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4">{whyChooseUs.heading}</h2>
             <p className="text-slate-400 max-w-2xl mx-auto mb-10 sm:mb-16 text-base sm:text-lg">{whyChooseUs.subtitle}</p>
             
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
               {whyChooseUs.cards.map((card, i) => {
                 const CardIcon = whyChooseIcons[i] || Rocket;
                 const color = whyChooseColors[i] || whyChooseColors[0];
                 return (
                   <div key={i} className="glass-panel !bg-white/5 dark:!bg-white/5 !border-white/10 hover:-translate-y-1 p-6 rounded-2xl transition-transform duration-300">
                     <div className={`w-12 h-12 ${color.bg} ${color.text} rounded-full flex items-center justify-center mx-auto mb-4`}>
                       <CardIcon size={24} />
                     </div>
                     <h3 className="text-white font-bold text-lg mb-2">{card.title}</h3>
                     <p className="text-slate-400 text-sm">{card.desc}</p>
                   </div>
                 );
               })}
             </div>
           </div>
        </section>

        {/* Real Use Cases / Workflow */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
             <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-6">{realWorldWorkflows.heading}</h2>
             <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
               {realWorldWorkflows.subtitle}
             </p>
             <div className="space-y-4 sm:space-y-6">
                {realWorldWorkflows.features.map((item, i) => {
                  const FeatureIcon = workflowFeatureIcons[i] || LineChart;
                  return (
                    <div key={i} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-800">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#518231]/10 text-[#518231] rounded-xl flex items-center justify-center shrink-0 mt-1">
                        <FeatureIcon size={22} />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1">{item.title}</h3>
                        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
             </div>
          </div>
          <div className="relative">
             <div className="absolute inset-0 bg-gradient-to-br from-[#518231]/20 to-transparent blur-3xl -z-10 rounded-full" />
             <div className="glass-panel-heavy rounded-2xl sm:rounded-3xl p-6 sm:p-8">
               <div className="flex flex-col gap-4 sm:gap-6 relative">
                 <div className="absolute left-[27px] top-[40px] bottom-[40px] w-0.5 bg-slate-200 dark:bg-slate-700" />
                 
                 {realWorldWorkflows.steps.map((step, i) => {
                   const StepIcon = workflowStepIcons[i] || Search;
                   const isFinal = i === realWorldWorkflows.steps.length - 1;
                   return (
                     <div key={i} className="flex gap-4 sm:gap-6 relative z-10">
                       <div className={`w-12 h-12 sm:w-14 sm:h-14 ${isFinal ? 'bg-[#518231] text-white shadow-lg shadow-[#518231]/30 border-4 border-green-100 dark:border-green-900/30' : 'bg-white dark:bg-slate-800 border-2 border-[#518231]'} rounded-full flex items-center justify-center shrink-0 shadow-md`}>
                         <StepIcon className={isFinal ? 'text-white' : 'text-[#518231]'} size={22} />
                       </div>
                       <div className="pt-2 sm:pt-3">
                         <h4 className="font-bold text-slate-900 dark:text-white text-base sm:text-lg">{step.title}</h4>
                         <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{step.desc}</p>
                       </div>
                     </div>
                   );
                 })}
               </div>
             </div>
          </div>
        </section>

        {/* Community & Discussions */}
        <ScrollReveal>
          <section className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8 mb-8 sm:mb-10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">{communitySection.heading}</h2>
                <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg">{communitySection.subtitle}</p>
              </div>
              <Link href={"/community" as any} className="shrink-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white px-6 py-3 rounded-xl font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                {communitySection.btn}
              </Link>
            </div>

            {/* Dynamic: fetches latest 3 posts from Firestore, falls back to static if empty */}
            <RecentDiscussions />
          </section>
        </ScrollReveal>

        {/* Featured Collections */}
        <section>
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">{curatedCollections.heading}</h2>
            <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg">{curatedCollections.subtitle}</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
             {curatedCollections.collections.map((collection, i) => {
               const ColIcon = collectionIcons[i] || Code;
               return (
                 <Link key={i} href={resolveIntlHref(`/collections/${collection.slug}`) as any} className="group p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#518231]/30 dark:hover:border-[#518231]/30 bg-white dark:bg-slate-900 transition-all text-center">
                   <div className={`w-16 h-16 mx-auto rounded-2xl ${collection.bg} ${collection.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                     <ColIcon size={32} />
                   </div>
                   <h3 className="font-bold text-slate-900 dark:text-white mb-1">{collection.name}</h3>
                   <p className="text-sm text-slate-500 dark:text-slate-400">{curatedCollections.viewCollection}</p>
                 </Link>
               );
             })}
          </div>
        </section>

        {/* Trust & Statistics */}
        <ScrollReveal>
          <section className="border-y border-slate-200 dark:border-slate-800 py-12 sm:py-16 text-center">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 divide-x divide-slate-200 dark:divide-slate-800">
               <div>
                 <div className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-2">
                   <AnimatedCounter end={379} suffix="+" />
                 </div>
                 <div className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">{trustStats.toolsCount}</div>
               </div>
               <div>
                 <div className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-2">
                   <AnimatedCounter end={145} suffix="+" />
                 </div>
                 <div className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">{trustStats.devToolsCount}</div>
               </div>
               <div>
                 <div className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-2">
                   <AnimatedCounter end={50} suffix="k+" />
                 </div>
                 <div className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">{trustStats.monthlyCalculations}</div>
               </div>
               <div>
                 <div className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-2">
                   <AnimatedCounter end={99.9} decimals={1} suffix="%" />
                 </div>
                 <div className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base">{trustStats.uptime}</div>
               </div>
            </div>
          </section>
        </ScrollReveal>

        {/* Real Use Cases — replaces fabricated testimonials */}
        <ScrollReveal>
          <section className="glass-panel-heavy rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-8 md:p-12">
            <div className="text-center mb-8 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#518231]/10 text-[#518231] text-xs font-bold uppercase tracking-widest mb-4">
                <Users size={12} /> {realWorldScenarios.badge}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">{realWorldScenarios.heading}</h2>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                {realWorldScenarios.subtitle}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {realWorldScenarios.scenarios.map((item, i) => {
                const scenMeta = scenarioIcons[i] || scenarioIcons[0];
                const ScenIcon = scenMeta.icon;
                return (
                  <div key={i} className="glass-panel !bg-white/40 dark:!bg-[#090E17]/60 p-8 rounded-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col gap-5">
                    {/* Header */}
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${scenMeta.bg}`}>
                        <ScenIcon size={22} className={scenMeta.color} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white text-sm">{item.persona}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{item.role}</p>
                      </div>
                    </div>

                    {/* Scenario */}
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1 italic">
                      &ldquo;{item.scenario}&rdquo;
                    </p>

                    {/* Tools used */}
                    <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">{realWorldScenarios.toolsUsedLabel}</p>
                      <div className="flex flex-wrap gap-2">
                        {item.tools.map((tool, ti) => (
                          <Link
                            key={ti}
                            prefetch={false}
                            href={resolveIntlHref(tool.href)}
                            className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#518231] hover:border-[#518231]/50 transition-colors"
                          >
                            {tool.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </ScrollReveal>

        {/* FAQ Accordion */}
        <ScrollReveal>
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">{faqs.heading}</h2>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400">{faqs.subtitle}</p>
            </div>
            <div className="space-y-4">
              {faqs.faqs.map((faq, i) => (
                <details key={i} data-animated className="group border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex items-center justify-between cursor-pointer p-6 font-semibold text-slate-900 dark:text-white hover:text-[#518231] dark:hover:text-[#518231] transition-colors select-none">
                    {faq.q}
                    <span className="transition-transform duration-200 group-open:rotate-180 text-slate-400 shrink-0 ml-4">
                      <ChevronDown className="w-5 h-5" />
                    </span>
                  </summary>
                  <div className="px-6 pb-6 text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-4">
                    {faq.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Newsletter CTA */}
        <div className="relative rounded-2xl sm:rounded-[2.5rem] bg-slate-900 overflow-hidden px-4 sm:px-6 md:px-8 py-12 sm:py-16 md:py-24 text-center border border-slate-800">
          <div className="absolute inset-0 bg-gradient-to-br from-[#518231]/20 via-transparent to-transparent opacity-50" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4 sm:mb-6">{newsletter.heading}</h2>
            <p className="text-slate-300 text-base sm:text-lg mb-8 sm:mb-10">{newsletter.subtitle}</p>
            <NewsletterForm />
          </div>
        </div>

      </div>
    </main>
  );
}
