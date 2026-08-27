import Link from "next/link";
import { SITE } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="cols">
          <div>
            <h4>Simuladores</h4>
            <ul>
              <li>
                <Link href="/imovel">Financiamento de imóvel</Link>
              </li>
              <li>
                <Link href="/carro">Financiamento de carro</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Entenda</h4>
            <ul>
              <li>
                <Link href="/sac-ou-price">SAC ou Price: qual escolher</Link>
              </li>
              <li>
                <Link href="/amortizacao">Como funciona a amortização extra</Link>
              </li>
              <li>
                <Link href="/custos-de-compra">Custos além do preço do bem</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Projeto</h4>
            <ul>
              <li>
                <a href={SITE.github} rel="noopener noreferrer" target="_blank">
                  Código no GitHub
                </a>
              </li>
              <li>
                <Link href="/sobre">Sobre e metodologia</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="disclaimer">
          <p>
            <strong>Esta é uma ferramenta de simulação, não uma oferta de crédito.</strong> Os
            resultados são estimativas calculadas a partir dos valores que você informa. A taxa, o
            prazo e a aprovação de qualquer financiamento dependem da análise de crédito do banco.
            Confirme alíquotas de ITBI e IPVA na prefeitura e na Sefaz do seu estado, e emolumentos
            no cartório da sua região — eles mudam todo ano.
          </p>
          <p>
            Taxas de referência coletadas em agosto de 2026. Código aberto sob licença MIT.
          </p>
        </div>
      </div>
    </footer>
  );
}
