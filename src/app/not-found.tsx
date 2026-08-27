import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap-narrow">
      <header className="page-head">
        <h1>Página não encontrada</h1>
        <p className="sub">O endereço que você abriu não existe — ou deixou de existir.</p>
      </header>
      <div className="prose">
        <p>Talvez você esteja procurando uma das calculadoras:</p>
        <ul>
          <li>
            <Link href="/imovel">Simulador de financiamento imobiliário</Link>
          </li>
          <li>
            <Link href="/carro">Simulador de financiamento de carro</Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
