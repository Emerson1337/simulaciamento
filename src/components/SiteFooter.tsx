import Link from "next/link";
import { SITE } from "@/lib/site";
import { reviewedAt } from "@/lib/market";
import Logo from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="cols">
          <div>
            <span className="brand">
              <Logo size={26} />
            </span>
            <p className="tag">
              Calculadora gratuita de financiamento, com todos os custos na mesma tela. Roda no seu
              navegador, sem cadastro.
            </p>
          </div>
          <div>
            <h4>Simuladores</h4>
            <ul>
              <li>
                <Link href="/imovel">Financiamento de imóvel</Link>
              </li>
              <li>
                <Link href="/carro">Financiamento de carro</Link>
              </li>
              <li>
                <Link href="/juros-compostos">Calculadora de juros compostos</Link>
              </li>
              <li>
                <Link href="/perfil">Seu perfil</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Impostos e taxas</h4>
            <ul>
              <li>
                <Link href="/impostos/ipva-por-estado">IPVA por estado</Link>
              </li>
              <li>
                <Link href="/impostos/itbi-por-cidade">ITBI e IPTU por capital</Link>
              </li>
              <li>
                <Link href="/custos-de-compra">Custos além do preço do bem</Link>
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
                <Link href="/sobre">Sobre e metodologia</Link>
              </li>
              <li>
                <a href={SITE.github} rel="noopener noreferrer" target="_blank">
                  Código no GitHub
                </a>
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
          <p>Taxas de referência coletadas em {reviewedAt}. Código aberto sob licença MIT.</p>
        </div>
      </div>
    </footer>
  );
}
