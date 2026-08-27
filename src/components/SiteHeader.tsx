import Link from "next/link";
import ModeSwitch from "./ModeSwitch";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link href="/" className="brand">
          <span className="dot" aria-hidden="true" />
          Simulador de Financiamento
        </Link>
        <ModeSwitch />
      </div>
    </header>
  );
}
