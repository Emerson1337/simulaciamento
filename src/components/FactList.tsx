export interface Fact {
  label: string;
  value: string;
}

/**
 * Lista de valores auxiliares.
 *
 * Existe para não empilhar seis números numa frase separada por pontos: em
 * colunas, cada rótulo fica junto do seu valor e o olho encontra o que procura
 * sem reler a linha inteira.
 */
export default function FactList({ items, title }: { items: Fact[]; title?: string }) {
  if (items.length === 0) return null;

  return (
    <div className="fact-list">
      {title ? <p className="fact-title">{title}</p> : null}
      <dl>
        {items.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd className="num">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
