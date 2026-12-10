"use client";

import React, { useState, useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { Link, resolveIntlHref } from "../../i18n/routing";
import { Menu, X, Calculator, Search, ChevronDown, FileText, Shield, Zap, Palette, Wrench, Users, TrendingUp, Code, DollarSign, Heart, Hash, Grid3X3, File, Image as ImageIcon, Database, CloudSnow, FlaskConical, BarChart } from "lucide-react";
import { sitemapCategories, pdfToolsMenu, imageToolsMenu } from "../../lib/data/sitemapData";
import { resolveHref } from "../../lib/utils/linkResolver";
import { AuthButton } from "./AuthButton";
import { NotificationsPanel } from "./NotificationsPanel";

const developerToolsMenu = [
  {
    title: "Text & Formatting",
    icon: FileText,
    items: [
      { name: "Word Counter & Character Counter", desc: "Count words, characters, and sentences in real time" },
      { name: "Case Converter", desc: "Convert text letter cases instantly" },
      { name: "JSON Formatter", desc: "Format and indent JSON data" },
      { name: "HTML Formatter", desc: "Format HTML code" },
      { name: "CSS Beautifier", desc: "Beautify CSS styles" },
      { name: "JS Beautifier", desc: "Format JS code" },
      { name: "XML Formatter", desc: "Format XML documents" },
      { name: "Markdown Previewer", desc: "Preview Markdown instantly" },
      { name: "SQL Formatter", desc: "Format SQL queries" },
      { name: "YAML Formatter", desc: "Format YAML files" },
      { name: "CSV Viewer", desc: "View CSV data as table" },
      { name: "Diff Checker", desc: "Compare text differences" },
    ]
  },
  {
    title: "Encoding & Security",
    icon: Shield,
    items: [
      { name: "Database Dump Anonymizer", desc: "Mask PII in SQL & CSV dumps locally", isNew: true, href: "/tools/database-anonymizer", icon: Shield },
      { name: "Base64 Encode", desc: "Encode text to Base64" },
      { name: "Base64 Decode", desc: "Decode Base64 to text" },
      { name: "URL Encoder", desc: "Encode URL characters" },
      { name: "URL Decoder", desc: "Decode URL characters" },
      { name: "JWT Decoder", desc: "Decode JWT tokens" },
      { name: "Hash Generator", desc: "Generate text hashes" },
      { name: "MD5 Generator", desc: "Generate MD5 hashes" },
      { name: "SHA256 Generator", desc: "Generate SHA256 hashes" },
      { name: "Password Generator", desc: "Generate secure passwords" },
      { name: "HMAC Generator", desc: "Generate HMAC codes" },
      { name: "QR Code Generator", desc: "Create QR codes" },
    ]
  },
  {
    title: "Generators",
    icon: Zap,
    items: [
      { name: "Text to Speech", desc: "Convert text to realistic neural voice & MP3", isNew: true, slug: "text-to-speech" },
      { name: "AI Prompt Helper & Optimizer", desc: "Optimize prompts for ChatGPT, Claude, and Gemini" },
      { name: "Instagram & TikTok Hashtag Generator", desc: "Generate trending, niche, and viral hashtags for social media posts" },
      { name: "Bio Link Page Generator", desc: "Create a beautiful, mobile-first personal landing page hub" },
      { name: "UUID Generator", desc: "Generate UUIDs v4" },
      { name: "Slug Generator", desc: "Create URL-friendly slugs" },
      { name: "Lorem Ipsum Generator", desc: "Generate placeholder text" },
      { name: "Fake User Data Generator", desc: "Generate mock user data" },
      { name: "Random Number Generator", desc: "Generate random numbers" },
      { name: "Random String Generator", desc: "Generate random strings" },
      { name: "Username Generator", desc: "Generate random usernames" },
      { name: "API Mock Data Generator", desc: "Create mock API responses" },
      { name: "Strong Password Generator", desc: "Create strong passwords" },
      { name: "HTML Table Generator", desc: "Generate HTML tables" },
    ]
  },
  {
    title: "Color Tools",
    icon: Palette,
    items: [
      { name: "HEX to RGB", desc: "Convert HEX to RGB" },
      { name: "RGB to HEX", desc: "Convert RGB to HEX" },
      { name: "Color Picker", desc: "Pick colors from palette" },
      { name: "Gradient Generator", desc: "Create CSS gradients" },
      { name: "Tailwind Color Palette", desc: "Explore Tailwind colors" },
      { name: "CSS Shadow Generator", desc: "Generate box shadows" },
      { name: "Glassmorphism Generator", desc: "Create glass UI effects" },
      { name: "Neumorphism Generator", desc: "Create neomorphic styles" },
      { name: "Contrast Checker", desc: "Check color contrast ratio" },
      { name: "Color Palette Generator", desc: "Generate color schemes" },
    ]
  },
  {
    title: "Web Dev Utilities",
    icon: Wrench,
    items: [
      { name: "HTML / CSS / JavaScript Playground", desc: "Live code editor for frontend development" },
      { name: "Meta Tag Generator", desc: "Generate HTML meta tags" },
      { name: "Open Graph Generator", desc: "Generate OG tags" },
      { name: "Twitter Card Generator", desc: "Generate Twitter cards" },
      { name: "robots.txt Generator", desc: "Create robots.txt files" },
      { name: "sitemap.xml Generator", desc: "Generate XML sitemaps" },
      { name: ".htaccess Generator", desc: "Generate Apache .htaccess" },
      { name: "Responsive Screen Tester", desc: "Test responsive designs" },
      { name: "HTTP Header Checker", desc: "Check HTTP response headers" },
      { name: "Redirect Checker", desc: "Check URL redirects" },
      { name: "Website Screenshot Tool", desc: "Capture website screenshots" },
      { name: "DNS Lookup", desc: "Perform DNS lookups" },
      { name: "IP Lookup", desc: "Find IP address details" },
      { name: "User Agent Parser", desc: "Parse User Agent strings" },
      { name: "MIME Type Checker", desc: "Check MIME types" },
      { name: "Favicon Generator", desc: "Generate website icons and PWA manifests", slug: "favicon-generator" },
      { name: "SVG Optimizer", desc: "Optimize and minify SVG vector images", slug: "svg-optimizer" },
    ]
  },
  {
    title: "Developer Community",
    icon: Users,
    items: [
      { name: "Latest Discussions", desc: "View latest topics" },
      { name: "Ask a Question", desc: "Get help from others" },
      { name: "Share Code Snippets", desc: "Share your code" },
      { name: "Tool Requests", desc: "Request new tools" },
      { name: "Bug Reports", desc: "Report issues" },
      { name: "React Discussions", desc: "Talk about React" },
      { name: "Next.js Discussions", desc: "Talk about Next.js" },
      { name: "Firebase Discussions", desc: "Talk about Firebase" },
      { name: "SEO Discussions", desc: "Talk about SEO" },
      { name: "API Discussions", desc: "Talk about APIs" },
    ]
  },
  {
    title: "Trending Tools",
    icon: TrendingUp,
    items: [
      { name: "Most Used Today", desc: "Popular tools today" },
      { name: "Recently Added", desc: "Newest tools" },
      { name: "Popular Among Developers", desc: "Developer favorites" },
      { name: "Editor's Picks", desc: "Curated tools" },
    ]
  }
];

// Calculator category icons mapping
const calcCategoryIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  "financial": DollarSign,
  "fitness": Heart,
  "math": Hash,
  "other": Grid3X3,
  "weather": CloudSnow,
  "physics": Zap,
  "chemistry": FlaskConical,
  "statistics": BarChart,
};

const NAVBAR_COPY: Record<
  string,
  {
    mainNavLabel: string;
    devTools: string;
    pdfTools: string;
    imageTools: string;
    calculators: string;
    guides: string;
    community: string;
    searchPlaceholder: string;
    searchLabel: string;
    openMenuLabel: string;
    quickActions: string;
    newBadge: string;
    devFooterDesc: string;
    devBrowseAll: string;
    pdfFooterDesc: string;
    pdfBrowseAll: string;
    imageFooterDesc: string;
    imageBrowseAll: string;
    calcFooterDesc: string;
    calcBrowseAll: string;
    viewAllPrefix: string;
    categoryTitles: Record<string, string>;
  }
> = {
  en: {
    mainNavLabel: "Main navigation",
    devTools: "Developer Tools",
    pdfTools: "PDF Tools",
    imageTools: "Image Tools",
    calculators: "Calculators",
    guides: "Guides",
    community: "Community",
    searchPlaceholder: "Search...",
    searchLabel: "Search",
    openMenuLabel: "Open main menu",
    quickActions: "Quick Actions",
    newBadge: "NEW",
    devFooterDesc: "85+ client-side developer utilities running 100% locally in your browser",
    devBrowseAll: "Browse Complete Developer Tools Directory →",
    pdfFooterDesc: "36+ client-side PDF utilities running 100% locally in your browser",
    pdfBrowseAll: "Browse Complete PDF Tools Directory →",
    imageFooterDesc: "30+ client-side image editing & conversion tools running in your browser",
    imageBrowseAll: "Browse Complete Image Tools Directory →",
    calcFooterDesc: "Over 300 verified online calculators with instant step-by-step formulas",
    calcBrowseAll: "Browse Complete Calculators Directory →",
    viewAllPrefix: "View all",
    categoryTitles: {},
  },
  es: {
    mainNavLabel: "Navegación principal",
    devTools: "Herramientas Dev",
    pdfTools: "Herramientas PDF",
    imageTools: "Herramientas Imagen",
    calculators: "Calculadoras",
    guides: "Guías",
    community: "Comunidad",
    searchPlaceholder: "Buscar...",
    searchLabel: "Buscar",
    openMenuLabel: "Abrir menú principal",
    quickActions: "Acciones rápidas",
    newBadge: "NUEVO",
    devFooterDesc: "Más de 85 utilidades para desarrolladores 100 % locales en tu navegador",
    devBrowseAll: "Ver directorio completo de herramientas de desarrollo →",
    pdfFooterDesc: "Más de 36 herramientas PDF ejecutadas 100 % localmente en tu navegador",
    pdfBrowseAll: "Ver directorio completo de herramientas PDF →",
    imageFooterDesc: "Más de 30 herramientas de edición y conversión de imágenes en tu navegador",
    imageBrowseAll: "Ver directorio completo de herramientas de imagen →",
    calcFooterDesc: "Más de 300 calculadoras en línea verificadas con fórmulas paso a paso",
    calcBrowseAll: "Ver directorio completo de calculadoras →",
    viewAllPrefix: "Ver todo",
    categoryTitles: {
      "Text & Formatting": "Texto y Formato",
      "Encoding & Security": "Codificación y Seguridad",
      "Generators": "Generadores",
      "Color Tools": "Herramientas de Color",
      "Web Dev Utilities": "Utilidades Web",
      "Developer Community": "Comunidad Técnica",
      "Trending Tools": "Tendencias",
      "PDF Manipulation": "Edición de PDF",
      "Convert from PDF": "Convertir desde PDF",
      "Convert to PDF": "Convertir a PDF",
      "PDF Security": "Seguridad PDF",
      "Image Editing": "Edición de Imágenes",
      "Image Conversion": "Conversión de Imágenes",
      "Advanced Tools": "Herramientas Avanzadas",
      "Financial Calculators": "Finanzas",
      "Fitness and Health Calculators": "Salud y Fitness",
      "Math Calculators": "Matemáticas",
      "Other Calculators": "Otras",
      "Weather Calculators": "Clima",
      "Physics Calculators": "Física",
      "Chemistry Calculators": "Química",
      "Statistics & Probability": "Estadística y Probabilidad",
    },
  },
  fr: {
    mainNavLabel: "Navigation principale",
    devTools: "Outils Dev",
    pdfTools: "Outils PDF",
    imageTools: "Outils Image",
    calculators: "Calculatrices",
    guides: "Guides",
    community: "Communauté",
    searchPlaceholder: "Rechercher...",
    searchLabel: "Rechercher",
    openMenuLabel: "Ouvrir le menu principal",
    quickActions: "Actions rapides",
    newBadge: "NOUVEAU",
    devFooterDesc: "Plus de 85 utilitaires développeur exécutés 100 % localement dans votre navigateur",
    devBrowseAll: "Parcourir tout l’annuaire des outils développeur →",
    pdfFooterDesc: "Plus de 36 outils PDF exécutés 100 % localement dans votre navigateur",
    pdfBrowseAll: "Parcourir tout l’annuaire des outils PDF →",
    imageFooterDesc: "Plus de 30 outils d’édition et de conversion d’images dans votre navigateur",
    imageBrowseAll: "Parcourir tout l’annuaire des outils image →",
    calcFooterDesc: "Plus de 300 calculatrices vérifiées avec formules détaillées étape par étape",
    calcBrowseAll: "Parcourir tout l’annuaire des calculatrices →",
    viewAllPrefix: "Voir tout",
    categoryTitles: {
      "Text & Formatting": "Texte & Formatage",
      "Encoding & Security": "Encodage & Sécurité",
      "Generators": "Générateurs",
      "Color Tools": "Outils Couleur",
      "Web Dev Utilities": "Utilitaires Web",
      "Developer Community": "Communauté Dev",
      "Trending Tools": "Outils Populaires",
      "PDF Manipulation": "Édition PDF",
      "Convert from PDF": "Convertir depuis PDF",
      "Convert to PDF": "Convertir en PDF",
      "PDF Security": "Sécurité PDF",
      "Image Editing": "Édition d’Image",
      "Image Conversion": "Conversion d’Image",
      "Advanced Tools": "Outils Avancés",
      "Financial Calculators": "Finances",
      "Fitness and Health Calculators": "Santé & Fitness",
      "Math Calculators": "Mathématiques",
      "Other Calculators": "Autres",
      "Weather Calculators": "Météo",
      "Physics Calculators": "Physique",
      "Chemistry Calculators": "Chimie",
      "Statistics & Probability": "Statistiques & Probabilités",
    },
  },
  de: {
    mainNavLabel: "Hauptnavigation",
    devTools: "Entwickler-Tools",
    pdfTools: "PDF-Tools",
    imageTools: "Bild-Tools",
    calculators: "Rechner",
    guides: "Ratgeber",
    community: "Community",
    searchPlaceholder: "Suchen...",
    searchLabel: "Suchen",
    openMenuLabel: "Hauptmenü öffnen",
    quickActions: "Schnellaktionen",
    newBadge: "NEU",
    devFooterDesc: "Über 85 Entwickler-Tools – 100 % lokal direkt in Ihrem Browser",
    devBrowseAll: "Komplettes Entwickler-Tools-Verzeichnis ansehen →",
    pdfFooterDesc: "Über 36 PDF-Werkzeuge – 100 % lokal direkt in Ihrem Browser",
    pdfBrowseAll: "Komplettes PDF-Tools-Verzeichnis ansehen →",
    imageFooterDesc: "Über 30 Bildbearbeitungs- und Konvertierungstools direkt im Browser",
    imageBrowseAll: "Komplettes Bild-Tools-Verzeichnis ansehen →",
    calcFooterDesc: "Über 300 geprüfte Online-Rechner mit verständlichen Schritt-für-Schritt-Formeln",
    calcBrowseAll: "Komplettes Rechner-Verzeichnis ansehen →",
    viewAllPrefix: "Alle ansehen:",
    categoryTitles: {
      "Text & Formatting": "Text & Formatierung",
      "Encoding & Security": "Kodierung & Sicherheit",
      "Generators": "Generatoren",
      "Color Tools": "Farb-Werkzeuge",
      "Web Dev Utilities": "Web-Entwicklung",
      "Developer Community": "Entwickler-Community",
      "Trending Tools": "Beliebte Tools",
      "PDF Manipulation": "PDF bearbeiten",
      "Convert from PDF": "Aus PDF konvertieren",
      "Convert to PDF": "In PDF konvertieren",
      "PDF Security": "PDF-Sicherheit",
      "Image Editing": "Bildbearbeitung",
      "Image Conversion": "Bildkonvertierung",
      "Advanced Tools": "Erweiterte Tools",
      "Financial Calculators": "Finanzen",
      "Fitness and Health Calculators": "Gesundheit & Fitness",
      "Math Calculators": "Mathematik",
      "Other Calculators": "Sonstiges",
      "Weather Calculators": "Wetter",
      "Physics Calculators": "Physik",
      "Chemistry Calculators": "Chemie",
      "Statistics & Probability": "Statistik & Wahrscheinlichkeit",
    },
  },
};

export function Navbar() {
  const locale = useLocale();
  const ui = NAVBAR_COPY[locale] || NAVBAR_COPY.en;
  const tCat = (title: string) => ui.categoryTitles[title] || title.replace(" Calculators", "");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileCalcOpen, setMobileCalcOpen] = useState(false);
  const [mobileDevOpen, setMobileDevOpen] = useState(false);
  const [mobilePdfOpen, setMobilePdfOpen] = useState(false);
  const [mobileImageOpen, setMobileImageOpen] = useState(false);
  const [mobileCalcCategory, setMobileCalcCategory] = useState<string | null>(null);
  const [mobileDevCategory, setMobileDevCategory] = useState<string | null>(null);
  const [mobilePdfCategory, setMobilePdfCategory] = useState<string | null>(null);
  const [mobileImageCategory, setMobileImageCategory] = useState<string | null>(null);
  const [activeMegaMenu, setActiveMegaMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveMegaMenu(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLinkClick = () => {
    setActiveMegaMenu(null);
    setIsMobileMenuOpen(false);
  };

  // Exclude 'Calculators for Your Site' from main top-nav for a cleaner look
  const navCategories = sitemapCategories.filter(cat => cat.id !== "site-calculators");

  return (
    <header className="bg-white border-b border-slate-200 dark:bg-slate-900 dark:border-slate-800 relative z-40">
      <nav ref={navRef} className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8" aria-label={ui.mainNavLabel}>
        <div className="flex justify-between h-16">
          {/* Left: Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="bg-[#518231] p-1.5 rounded-lg text-white group-hover:bg-[#436a28] transition-colors shadow-sm">
                <Calculator size={20} strokeWidth={2.5} className="animate-[spin_15s_linear_infinite]" />
              </div>
              <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-white">
                Nexus<span className="text-[#518231]">Calculator</span>
              </span>
            </Link>
          </div>

          {/* Center/Right: Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-1">

            {/* ── Developer Tools Mega Menu ── */}
            <div className="px-3 py-2">
              <button 
                onClick={() => setActiveMegaMenu(activeMegaMenu === 'devTools' ? null : 'devTools')}
                className={`flex items-center gap-1 text-sm font-semibold transition-colors ${activeMegaMenu === 'devTools' ? 'text-[#518231]' : 'text-slate-800 hover:text-[#518231] dark:text-slate-200 dark:hover:text-[#518231]'}`}
              >
                <Code size={16} className="text-[#518231]" />
                {ui.devTools}
                <ChevronDown size={14} className={`text-slate-400 transition-transform ${activeMegaMenu === 'devTools' ? 'text-[#518231] rotate-180' : 'hover:text-[#518231]'}`} />
              </button>

              {/* Dev Tools: Full-width dropdown — 5-column compact layout */}
              {activeMegaMenu === 'devTools' && (
              <div className="absolute top-full left-0 w-full pt-0 transition-all duration-300 ease-out z-50 opacity-100 visible">
                <div className="bg-white border-t border-b border-slate-200 shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                  <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
                    <div className="grid grid-cols-5 gap-x-5 gap-y-0">

                      {/* Col 1: Text & Formatting */}
                      <DevMenuColumn category={developerToolsMenu[0]} titleOverride={tCat(developerToolsMenu[0].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} />
                      {/* Col 2: Encoding & Security */}
                      <DevMenuColumn category={developerToolsMenu[1]} titleOverride={tCat(developerToolsMenu[1].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} />
                      {/* Col 3: Web Dev Utilities — tall column, scrollable */}
                      <DevMenuColumn category={developerToolsMenu[4]} titleOverride={tCat(developerToolsMenu[4].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} />
                      {/* Col 4: Generators + Color Tools stacked */}
                      <div className="flex flex-col gap-5">
                        <DevMenuColumn category={developerToolsMenu[2]} titleOverride={tCat(developerToolsMenu[2].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} compact />
                        <DevMenuColumn category={developerToolsMenu[3]} titleOverride={tCat(developerToolsMenu[3].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} compact />
                      </div>
                      {/* Col 5: Community + Trending stacked */}
                      <div className="flex flex-col gap-5">
                        <DevMenuColumn category={developerToolsMenu[5]} titleOverride={tCat(developerToolsMenu[5].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} compact />
                        <DevMenuColumn category={developerToolsMenu[6]} titleOverride={tCat(developerToolsMenu[6].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} compact />
                      </div>

                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs text-slate-500 dark:text-slate-400">{ui.devFooterDesc}</span>
                      <Link
                        href="/tools"
                        onClick={handleLinkClick}
                        className="text-xs font-bold text-[#518231] hover:text-[#436a28] dark:hover:text-[#6fa844] flex items-center gap-1 transition-colors"
                      >
                        {ui.devBrowseAll}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>

            {/* ── PDF Tools Mega Menu ── */}
            <div className="px-3 py-2">
              <button 
                onClick={() => setActiveMegaMenu(activeMegaMenu === 'pdfTools' ? null : 'pdfTools')}
                className={`flex items-center gap-1 text-sm font-semibold transition-colors ${activeMegaMenu === 'pdfTools' ? 'text-[#518231]' : 'text-slate-800 hover:text-[#518231] dark:text-slate-200 dark:hover:text-[#518231]'}`}
              >
                <File size={16} className="text-[#518231]" />
                {ui.pdfTools}
                <ChevronDown size={14} className={`text-slate-400 transition-transform ${activeMegaMenu === 'pdfTools' ? 'text-[#518231] rotate-180' : 'hover:text-[#518231]'}`} />
              </button>

              {activeMegaMenu === 'pdfTools' && (
              <div className="absolute top-full left-0 w-full pt-0 transition-all duration-300 ease-out z-50 opacity-100 visible">
                <div className="bg-white border-t border-b border-slate-200 shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                  <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
                    <div className="grid grid-cols-4 gap-x-5 gap-y-0">
                      <DevMenuColumn category={pdfToolsMenu[0]} titleOverride={tCat(pdfToolsMenu[0].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} />
                      <DevMenuColumn category={pdfToolsMenu[1]} titleOverride={tCat(pdfToolsMenu[1].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} />
                      <DevMenuColumn category={pdfToolsMenu[2]} titleOverride={tCat(pdfToolsMenu[2].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} />
                      <DevMenuColumn category={pdfToolsMenu[3]} titleOverride={tCat(pdfToolsMenu[3].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} />
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs text-slate-500 dark:text-slate-400">{ui.pdfFooterDesc}</span>
                      <Link
                        href="/pdf"
                        onClick={handleLinkClick}
                        className="text-xs font-bold text-[#518231] hover:text-[#436a28] dark:hover:text-[#6fa844] flex items-center gap-1 transition-colors"
                      >
                        {ui.pdfBrowseAll}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>

            {/* ── Image Tools Mega Menu ── */}
            <div className="px-3 py-2">
              <button 
                onClick={() => setActiveMegaMenu(activeMegaMenu === 'imageTools' ? null : 'imageTools')}
                className={`flex items-center gap-1 text-sm font-semibold transition-colors ${activeMegaMenu === 'imageTools' ? 'text-[#518231]' : 'text-slate-800 hover:text-[#518231] dark:text-slate-200 dark:hover:text-[#518231]'}`}
              >
                <ImageIcon size={16} className="text-[#518231]" />
                {ui.imageTools}
                <ChevronDown size={14} className={`text-slate-400 transition-transform ${activeMegaMenu === 'imageTools' ? 'text-[#518231] rotate-180' : 'hover:text-[#518231]'}`} />
              </button>

              {activeMegaMenu === 'imageTools' && (
              <div className="absolute top-full left-0 w-full pt-0 transition-all duration-300 ease-out z-50 opacity-100 visible">
                <div className="bg-white border-t border-b border-slate-200 shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                  <div className="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
                    <div className="grid grid-cols-3 gap-x-5 gap-y-0">
                      <DevMenuColumn category={imageToolsMenu[0]} titleOverride={tCat(imageToolsMenu[0].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} />
                      <DevMenuColumn category={imageToolsMenu[1]} titleOverride={tCat(imageToolsMenu[1].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} />
                      <DevMenuColumn category={imageToolsMenu[2]} titleOverride={tCat(imageToolsMenu[2].title)} newBadge={ui.newBadge} handleLinkClick={handleLinkClick} />
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs text-slate-500 dark:text-slate-400">{ui.imageFooterDesc}</span>
                      <Link
                        href="/image"
                        onClick={handleLinkClick}
                        className="text-xs font-bold text-[#518231] hover:text-[#436a28] dark:hover:text-[#6fa844] flex items-center gap-1 transition-colors"
                      >
                        {ui.imageBrowseAll}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>

            {/* ── Calculators Unified Mega Menu ── */}
            <div className="px-3 py-2">
              <button 
                onClick={() => setActiveMegaMenu(activeMegaMenu === 'calculators' ? null : 'calculators')}
                className={`flex items-center gap-1 text-sm font-semibold transition-colors ${activeMegaMenu === 'calculators' ? 'text-[#518231]' : 'text-slate-800 hover:text-[#518231] dark:text-slate-200 dark:hover:text-[#518231]'}`}
              >
                <Calculator size={16} className="text-[#518231]" />
                {ui.calculators}
                <ChevronDown size={14} className={`text-slate-400 transition-transform ${activeMegaMenu === 'calculators' ? 'text-[#518231] rotate-180' : 'hover:text-[#518231]'}`} />
              </button>

              {/* Calculators: Full-width 4-column mega menu */}
              {activeMegaMenu === 'calculators' && (
              <div className="absolute top-full left-0 w-full pt-0 transition-all duration-300 ease-out z-50 opacity-100 visible">
                <div className="bg-white border-t border-b border-slate-200 shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                  <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
                    <div className="flex overflow-x-auto gap-x-5 pb-4 custom-scrollbar snap-x">
                      {navCategories.map((category) => {
                        const IconComp = calcCategoryIcons[category.id] || Calculator;
                        const catLabel = tCat(category.title);
                        return (
                          <div key={category.id} className="min-w-[180px] shrink-0 snap-start">
                            {/* Category header */}
                            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
                              <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-md">
                                <IconComp size={14} className="text-[#518231]" />
                              </div>
                              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                                {catLabel}
                              </h3>
                            </div>
                            {/* Links */}
                            <ul className="space-y-0.5 max-h-[340px] overflow-y-auto custom-scrollbar pr-1">
                              {category.links.slice(0, 50).map((link) => (
                                <li key={link}>
                                  <Link
                                    href={resolveIntlHref(resolveHref(link))}
                                    onClick={handleLinkClick}
                                    className="block px-2 py-1.5 text-sm text-slate-600 dark:text-slate-300 hover:text-[#518231] dark:hover:text-[#6fa844] hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-lg transition-all"
                                  >
                                    {link}
                                  </Link>
                                </li>
                              ))}
                              <li>
                                <Link
                                  href={resolveIntlHref(
                                    category.id === 'site-calculators'
                                      ? '/embed-widgets'
                                      : `/calculators/category/${category.id === 'fitness' ? 'health' : category.id === 'statistics' ? 'math' : category.id}`
                                  )}
                                  onClick={handleLinkClick}
                                  className="block px-2 py-1.5 text-sm font-semibold text-[#518231] hover:bg-green-50 dark:hover:bg-slate-800 rounded-lg transition-colors mt-1"
                                >
                                  {ui.viewAllPrefix} {catLabel} →
                                </Link>
                              </li>
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs text-slate-500 dark:text-slate-400">{ui.calcFooterDesc}</span>
                      <Link
                        href="/calculators"
                        onClick={handleLinkClick}
                        className="text-xs font-bold text-[#518231] hover:text-[#436a28] dark:hover:text-[#6fa844] flex items-center gap-1 transition-colors"
                      >
                        {ui.calcBrowseAll}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>

            <div className="ms-4 ps-4 border-s border-slate-200 dark:border-slate-700 flex items-center space-x-3">
              <Link href="/guides" className="text-sm font-semibold text-slate-800 hover:text-[#518231] transition-colors dark:text-slate-200 dark:hover:text-[#518231]">
                {ui.guides}
              </Link>
              <Link href="/community" className="text-sm font-semibold text-slate-800 hover:text-[#518231] transition-colors dark:text-slate-200 dark:hover:text-[#518231]">
                {ui.community}
              </Link>
              
              <button onClick={() => window.dispatchEvent(new Event('open-command-palette'))} className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-colors dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400">
                <Search size={14} />
                <span className="text-sm font-medium">{ui.searchPlaceholder}</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold text-slate-400 bg-white border border-slate-200 rounded dark:bg-slate-900 dark:border-slate-700">Ctrl K</kbd>
              </button>

              <NotificationsPanel />
              
              <AuthButton />
            </div>
          </div>

          {/* Right: Mobile menu button */}
          <div className="flex items-center lg:hidden">
            <button onClick={() => window.dispatchEvent(new Event('open-command-palette'))} className="p-2 me-2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 inline-flex items-center justify-center min-h-[48px] min-w-[48px]">
               <span className="sr-only">{ui.searchLabel}</span>
               <Search size={20} />
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#518231] dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 min-h-[48px] min-w-[48px]"
              aria-expanded={isMobileMenuOpen}
            >
              <span className="sr-only">{ui.openMenuLabel}</span>
              {isMobileMenuOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay
           - Uses 100dvh (dynamic viewport height) which excludes mobile browser chrome
           - Subtracts: 64px (navbar) + 44px (GlobalSettingsBar) = 108px total header
           - Falls back to 100vh - 108px for older browsers that don't support dvh
      */}
      {isMobileMenuOpen && (
      <div className="lg:hidden transition-all duration-300 ease-in-out max-h-[calc(100dvh-108px)] border-b border-slate-200 dark:border-slate-800 overflow-y-auto bg-white dark:bg-slate-900 custom-scrollbar overscroll-contain">
        <div className="px-4 pt-2 pb-6 space-y-1">

          {/* Developer Tools Mobile Accordion */}
          <div className="py-1">
            <button
              onClick={() => setMobileDevOpen(!mobileDevOpen)}
              className="w-full flex items-center justify-between px-3 py-3 text-sm font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
            >
              <span className="flex items-center gap-2">
                <Code size={16} className="text-[#518231]" />
                {ui.devTools}
              </span>
              <ChevronDown size={16} className={`text-slate-400 transition-transform ${mobileDevOpen ? 'rotate-180' : ''}`} />
            </button>
            {mobileDevOpen && (
              <div className="mt-1 space-y-1 pl-1">
                {developerToolsMenu.map(category => (
                  <div key={category.title}>
                    <button
                      onClick={() => setMobileDevCategory(mobileDevCategory === category.title ? null : category.title)}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
                    >
                      <category.icon size={16} className="text-[#518231] shrink-0" />
                      <span className="flex-1 text-left">{tCat(category.title)}</span>
                      <ChevronDown size={14} className={`text-slate-400 transition-transform ${mobileDevCategory === category.title ? 'rotate-180' : ''}`} />
                    </button>
                    {mobileDevCategory === category.title && (
                      <div className="pl-9 pr-3 py-1.5 space-y-0.5 bg-slate-50/70 dark:bg-slate-800/20 rounded-b-md mb-1">
                        {category.items.map((item: any) => (
                          <Link
                            key={item.name}
                            href={'href' in item && item.href ? resolveIntlHref(item.href) : resolveIntlHref('slug' in item && item.slug ? `/tools/${item.slug}` : resolveHref(item.name))}
                            className="block py-2 group/moblink"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <div className={`text-sm font-medium transition-colors flex items-center ${item.isNew ? 'text-violet-600 dark:text-violet-400' : 'text-slate-600 dark:text-slate-300 group-hover/moblink:text-[#518231]'}`}>
                              {item.icon && <item.icon size={14} className="mr-1.5 shrink-0" />}
                              {item.name}
                              {item.isNew && <span className="text-[9px] font-bold text-white bg-violet-600 rounded-full px-1.5 py-0.5 leading-none ml-2 shrink-0">{ui.newBadge}</span>}
                            </div>
                            <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{item.desc}</div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <Link
                  href="/tools"
                  className="block px-3 py-2.5 text-sm font-bold text-[#518231] hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {ui.devBrowseAll}
                </Link>
              </div>
            )}
          </div>

          {/* PDF Tools Mobile Accordion */}
          <div className="py-1">
            <button
              onClick={() => setMobilePdfOpen(!mobilePdfOpen)}
              className="w-full flex items-center justify-between px-3 py-3 text-sm font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
            >
              <span className="flex items-center gap-2">
                <File size={16} className="text-[#518231]" />
                {ui.pdfTools}
              </span>
              <ChevronDown size={16} className={`text-slate-400 transition-transform ${mobilePdfOpen ? 'rotate-180' : ''}`} />
            </button>
            {mobilePdfOpen && (
              <div className="mt-1 space-y-1 pl-1">
                {pdfToolsMenu.map(category => (
                  <div key={category.title}>
                    <button
                      onClick={() => setMobilePdfCategory(mobilePdfCategory === category.title ? null : category.title)}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
                    >
                      <category.icon size={16} className="text-[#518231] shrink-0" />
                      <span className="flex-1 text-left">{tCat(category.title)}</span>
                      <ChevronDown size={14} className={`text-slate-400 transition-transform ${mobilePdfCategory === category.title ? 'rotate-180' : ''}`} />
                    </button>
                    {mobilePdfCategory === category.title && (
                      <div className="pl-9 pr-3 py-1.5 space-y-0.5 bg-slate-50/70 dark:bg-slate-800/20 rounded-b-md mb-1">
                        {category.items.map((item: any) => (
                          <Link
                            key={item.name}
                            href={'href' in item && item.href ? resolveIntlHref(item.href) : resolveIntlHref('slug' in item && item.slug ? `/tools/${item.slug}` : resolveHref(item.name))}
                            className="block py-2 group/moblink"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <div className="text-sm font-medium text-slate-600 dark:text-slate-300 group-hover/moblink:text-[#518231] transition-colors">{item.name}</div>
                            <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{item.desc}</div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <Link
                  href="/pdf"
                  className="block px-3 py-2.5 text-sm font-bold text-[#518231] hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {ui.pdfBrowseAll}
                </Link>
              </div>
            )}
          </div>

          {/* Image Tools Mobile Accordion */}
          <div className="py-1">
            <button
              onClick={() => setMobileImageOpen(!mobileImageOpen)}
              className="w-full flex items-center justify-between px-3 py-3 text-sm font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
            >
              <span className="flex items-center gap-2">
                <ImageIcon size={16} className="text-[#518231]" />
                {ui.imageTools}
              </span>
              <ChevronDown size={16} className={`text-slate-400 transition-transform ${mobileImageOpen ? 'rotate-180' : ''}`} />
            </button>
            {mobileImageOpen && (
              <div className="mt-1 space-y-1 pl-1">
                {imageToolsMenu.map(category => (
                  <div key={category.title}>
                    <button
                      onClick={() => setMobileImageCategory(mobileImageCategory === category.title ? null : category.title)}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
                    >
                      <category.icon size={16} className="text-[#518231] shrink-0" />
                      <span className="flex-1 text-left">{tCat(category.title)}</span>
                      <ChevronDown size={14} className={`text-slate-400 transition-transform ${mobileImageCategory === category.title ? 'rotate-180' : ''}`} />
                    </button>
                    {mobileImageCategory === category.title && (
                      <div className="pl-9 pr-3 py-1.5 space-y-0.5 bg-slate-50/70 dark:bg-slate-800/20 rounded-b-md mb-1">
                        {category.items.map((item: any) => (
                          <Link
                            key={item.name}
                            href={'href' in item && item.href ? resolveIntlHref(item.href) : resolveIntlHref('slug' in item && item.slug ? `/tools/${item.slug}` : resolveHref(item.name))}
                            className="block py-2 group/moblink"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <div className="text-sm font-medium text-slate-600 dark:text-slate-300 group-hover/moblink:text-[#518231] transition-colors">{item.name}</div>
                            <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{item.desc}</div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <Link
                  href="/image"
                  className="block px-3 py-2.5 text-sm font-bold text-[#518231] hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {ui.imageBrowseAll}
                </Link>
              </div>
            )}
          </div>

          {/* Calculators Mobile Accordion */}
          <div className="py-1">
            <button
              onClick={() => setMobileCalcOpen(!mobileCalcOpen)}
              className="w-full flex items-center justify-between px-3 py-3 text-sm font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
            >
              <span className="flex items-center gap-2">
                <Calculator size={16} className="text-[#518231]" />
                {ui.calculators}
              </span>
              <ChevronDown size={16} className={`text-slate-400 transition-transform ${mobileCalcOpen ? 'rotate-180' : ''}`} />
            </button>
            {mobileCalcOpen && (
              <div className="mt-1 space-y-1 pl-1">
                {navCategories.map((category) => {
                  const IconComp = calcCategoryIcons[category.id] || Calculator;
                  const catLabel = tCat(category.title);
                  return (
                    <div key={category.id}>
                      <button
                        onClick={() => setMobileCalcCategory(mobileCalcCategory === category.id ? null : category.id)}
                        className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
                      >
                        <IconComp size={16} className="text-[#518231] shrink-0" />
                        <span className="flex-1 text-left">{catLabel}</span>
                        <ChevronDown size={14} className={`text-slate-400 transition-transform ${mobileCalcCategory === category.id ? 'rotate-180' : ''}`} />
                      </button>
                      {mobileCalcCategory === category.id && (
                        <div className="pl-9 pr-3 py-1.5 space-y-0.5 bg-slate-50/70 dark:bg-slate-800/20 rounded-b-md mb-1">
                          {category.links.slice(0, 50).map(link => (
                            <Link
                              key={link}
                              href={resolveIntlHref(resolveHref(link))}
                              className="block py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#518231] transition-colors"
                              onClick={() => setIsMobileMenuOpen(false)}
                            >
                              {link}
                            </Link>
                          ))}
                          <Link
                            href={resolveIntlHref(
                              category.id === 'site-calculators'
                                ? '/embed-widgets'
                                : `/calculators/category/${category.id === 'fitness' ? 'health' : category.id === 'statistics' ? 'math' : category.id}`
                            )}
                            className="block py-2 text-sm font-semibold text-[#518231]"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            {ui.viewAllPrefix} {catLabel} →
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
                <Link
                  href="/calculators"
                  className="block px-3 py-2.5 text-sm font-bold text-[#518231] hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {ui.calcBrowseAll}
                </Link>
              </div>
            )}
          </div>

          <div className="py-1 border-t border-slate-100 dark:border-slate-800 pt-2 flex flex-col gap-1">
            <Link
              href="/guides"
              className="block px-3 py-2.5 text-sm font-bold text-slate-800 dark:text-slate-200 hover:text-[#518231] hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {ui.guides}
            </Link>
            <Link
              href="/community"
              className="block px-3 py-2.5 text-sm font-bold text-slate-800 dark:text-slate-200 hover:text-[#518231] hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {ui.community}
            </Link>
          </div>

        </div>

        {/* Mobile Menu Footer — Auth + Notifications */}
        <div className="border-t border-slate-100 dark:border-slate-800 px-4 py-4 flex items-center justify-between gap-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{ui.quickActions}</span>
          <div className="flex items-center gap-2">
            <NotificationsPanel />
            <AuthButton />
          </div>
        </div>
      </div>
      )}
    </header>
  );
}

// ── Reusable Dev Menu Column Sub-component ──
interface DevMenuCategoryItem {
  name: string;
  desc: string;
  slug?: string;
  isNew?: boolean;
  href?: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
}
interface DevMenuCat {
  title: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  items: DevMenuCategoryItem[];
}

function DevMenuColumn({
  category,
  titleOverride,
  newBadge = "NEW",
  handleLinkClick,
  compact = false
}: {
  category: DevMenuCat;
  titleOverride?: string;
  newBadge?: string;
  handleLinkClick: () => void;
  compact?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-slate-100 dark:border-slate-800">
        <div className="p-1 bg-slate-50 dark:bg-slate-800 rounded-md shrink-0">
          <category.icon size={13} className="text-[#518231]" />
        </div>
        <h3 className="text-[11px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide leading-tight">
          {titleOverride || category.title}
        </h3>
      </div>
      <ul className={`space-y-0 ${compact ? 'max-h-[200px]' : 'max-h-[360px]'} overflow-y-auto custom-scrollbar`}>
        {category.items.map((item: any) => (
          <li key={item.name}>
            <Link
              href={'href' in item && item.href ? resolveIntlHref(item.href) : resolveIntlHref('slug' in item && item.slug ? `/tools/${item.slug}` : resolveHref(item.name))}
              onClick={handleLinkClick}
              className={`flex items-center px-2 py-1.5 text-[13px] rounded-md transition-all leading-tight ${
                item.isNew 
                  ? 'text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-900/20 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#518231] dark:hover:text-[#6fa844] hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              {item.icon && <item.icon size={14} className="mr-1.5 shrink-0" />}
              <span className="truncate">{item.name}</span>
              {item.isNew && <span className="text-[9px] font-bold text-white bg-violet-600 rounded-full px-1.5 py-0.5 leading-none ml-auto shrink-0">{newBadge}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
