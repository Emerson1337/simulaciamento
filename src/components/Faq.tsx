import JsonLd from "./JsonLd";
import { faqJsonLd } from "@/lib/site";

export interface FaqEntry {
  question: string;
  answer: string;
}

/**
 * Perguntas frequentes com dados estruturados.
 *
 * O bloco FAQPage é o que permite ao Google exibir as perguntas direto no
 * resultado de busca — e as perguntas são exatamente o que as pessoas digitam,
 * o que traz tráfego de cauda longa para uma calculadora.
 */
export default function Faq({ items, title = "Perguntas frequentes" }: { items: FaqEntry[]; title?: string }) {
  return (
    <>
      <JsonLd data={faqJsonLd(items)} />
      <h2>{title}</h2>
      <div>
        {items.map((item) => (
          <div className="faq-item" key={item.question}>
            <h3>{item.question}</h3>
            <p>{item.answer}</p>
          </div>
        ))}
      </div>
    </>
  );
}
