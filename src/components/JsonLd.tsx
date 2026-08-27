/**
 * Injeta dados estruturados schema.org.
 *
 * Precisa ser renderizado no servidor para que o Google leia o JSON já no HTML
 * inicial — se dependesse de JavaScript do cliente, boa parte dos crawlers
 * simplesmente não veria.
 */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // O conteúdo é gerado por nós, nunca por entrada do usuário.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
