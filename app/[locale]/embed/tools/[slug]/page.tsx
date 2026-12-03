import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { allToolsConfig, getToolConfig } from "@/lib/data/tools";
import { ToastProvider } from "@/app/components/platform/ui/Toast";
import { ToolViewWrapper } from "@/app/components/ToolViewWrapper";
import { EmbedFrameWrapper } from "@/app/components/EmbedFrameWrapper";
import { getCanonicalUrl } from "@/lib/utils/seoUtils";
import { localizeFallbackToolTitle } from "@/lib/utils/toolLocalization";

export const dynamic = "force-static";
export const revalidate = false;

export function generateStaticParams() {
  const locales = ["en", "es", "fr", "de"];
  return locales.flatMap((locale) =>
    Object.keys(allToolsConfig).map((slug) => ({ locale, slug }))
  );
}

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
};

export default async function EmbedToolPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const config = getToolConfig(slug);
  if (!config) {
    notFound();
  }

  const allMessages = (await getMessages()) as Record<string, any>;
  const toolMessages = {
    Tools: allMessages?.Tools,
    tools: allMessages?.tools,
    HmacGenerator: allMessages?.HmacGenerator,
    PasswordGenerator: allMessages?.PasswordGenerator,
    QrCodeGenerator: allMessages?.QrCodeGenerator,
  };

  const toolTitle =
    locale !== "en"
      ? localizeFallbackToolTitle(config.title, locale)
      : config.title;
  const canonicalUrl = getCanonicalUrl("/tools/[slug]", locale, config.slug);

  return (
    <EmbedFrameWrapper
      calcTitle={toolTitle}
      canonicalUrl={canonicalUrl}
      locale={locale}
    >
      <NextIntlClientProvider locale={locale} messages={toolMessages}>
        <ToastProvider>
          <ToolViewWrapper
            slug={config.slug}
            title={toolTitle}
            shortDesc={config.shortDescription}
            locale={locale}
            features={config.features}
            sampleExample={config.examples?.[0]}
          />
        </ToastProvider>
      </NextIntlClientProvider>
    </EmbedFrameWrapper>
  );
}
