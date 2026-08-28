/**
 * Configuração central de SEO. Um único lugar para trocar o domínio quando o
 * projeto sair do *.vercel.app para um domínio próprio.
 */

export const SITE = {
  name: "Simulaciamento",
  shortName: "Simulaciamento",
  tagline: "Simulador de financiamento com todos os custos",
  // Trocar por NEXT_PUBLIC_SITE_URL na Vercel quando houver domínio próprio.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://simulaciamento.vercel.app",
  locale: "pt_BR",
  description:
    "Calculadora gratuita de financiamento de imóvel e de carro. Simule SAC e Price, inclua ITBI, cartório, IPVA, seguro e combustível, teste amortizações extras e veja em quantos anos você quita.",
  keywords: [
    "simulaciamento",
    "simulador de financiamento",
    "calculadora de financiamento",
    "financiamento imobiliário",
    "financiamento de veículo",
    "tabela SAC",
    "tabela Price",
    "amortização extra",
    "simulador de parcelas",
    "ITBI",
    "IPVA",
  ],
  author: "Emerson Lucena",
  github: "https://github.com/Emerson1337/simulaciamento",
} as const;

export const absoluteUrl = (path = "/"): string =>
  new URL(path, SITE.url).toString();

/** Dados estruturados: ajudam o Google a entender que isto é uma ferramenta. */
export function webApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    inLanguage: "pt-BR",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}
