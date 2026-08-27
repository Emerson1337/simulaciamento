/**
 * Espaço reservado para anúncio.
 *
 * Renderiza uma caixa com altura mínima fixa mesmo vazio: quando o script do
 * AdSense entrar, o anúncio ocupa um espaço que já existia e o layout não pula
 * (Cumulative Layout Shift é um fator de ranqueamento no Core Web Vitals).
 *
 * Para ativar: adicione o script do AdSense no layout e troque o conteúdo
 * interno pelo <ins className="adsbygoogle" />.
 */

type Format = "leaderboard" | "rectangle" | "inline";

export default function AdSlot({
  format = "inline",
  label = "Espaço publicitário",
}: {
  format?: Format;
  label?: string;
}) {
  return (
    <aside className="ad-slot" data-format={format} aria-hidden="true">
      {label}
    </aside>
  );
}
