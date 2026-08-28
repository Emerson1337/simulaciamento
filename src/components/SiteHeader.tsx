import Link from "next/link";
import Logo from "./Logo";
import ModeSwitch from "./ModeSwitch";
import ProfileTrigger from "./ProfileTrigger";
import ThemeToggle from "./ThemeToggle";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap bar">
        <Link href="/" className="brand" aria-label="Simulaciamento — início">
          <Logo />
        </Link>
        <span className="grow" />
        <ModeSwitch />
        <ProfileTrigger />
        <ThemeToggle />
      </div>
    </header>
  );
}
