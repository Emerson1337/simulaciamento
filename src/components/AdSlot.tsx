/**
 * Espaço reservado para anúncio.
 *
 * Desligado: com o volume de acesso esperado, a receita não paga o custo de
 * carregar script de terceiros e de cobrar consentimento de cookie. Os pontos
 * onde o anúncio entraria seguem marcados nas páginas — ligar é trocar a
 * constante abaixo para `true`.
 *
 * Quando voltar a valer a pena: o componente devolve uma caixa com altura
 * mínima fixa, para o anúncio ocupar um espaço que já existia e o layout não
 * pular (CLS é fator de ranqueamento no Core Web Vitals). Aí basta somar o
 * script do AdSense no layout e trocar o conteúdo interno pelo
 * `<ins className="adsbygoogle" />`.
 */

const ADS_ENABLED = false;

type Format = "leaderboard" | "rectangle" | "inline";

export default function AdSlot({
  format = "inline",
  label = "Espaço publicitário",
}: {
  format?: Format;
  label?: string;
}) {
  if (!ADS_ENABLED) return null;

  return (
    <aside className="ad-slot" data-format={format} aria-hidden="true">
      {label}
    </aside>
  );
}
