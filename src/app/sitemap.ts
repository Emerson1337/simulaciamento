import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/**
 * Sitemap gerado em build. As duas calculadoras têm prioridade máxima porque
 * são as páginas que devem ranquear; o conteúdo de apoio existe para dar
 * contexto temático e capturar buscas de cauda longa.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-08-27");

  return [
    { url: absoluteUrl("/"), lastModified, changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl("/imovel"), lastModified, changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl("/carro"), lastModified, changeFrequency: "monthly", priority: 1 },
    {
      url: absoluteUrl("/juros-compostos"),
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: absoluteUrl("/impostos/ipva-por-estado"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/impostos/itbi-por-cidade"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: absoluteUrl("/impostos"), lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/perfil"), lastModified, changeFrequency: "yearly", priority: 0.5 },
    { url: absoluteUrl("/sac-ou-price"), lastModified, changeFrequency: "yearly", priority: 0.7 },
    { url: absoluteUrl("/amortizacao"), lastModified, changeFrequency: "yearly", priority: 0.7 },
    {
      url: absoluteUrl("/custos-de-compra"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    { url: absoluteUrl("/sobre"), lastModified, changeFrequency: "yearly", priority: 0.4 },
  ];
}
