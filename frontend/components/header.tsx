"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  title: string;
  url: string;
}

interface HeaderProps {
  brand?: string;
  menu?: NavItem[];
  /** Vollständige Bild-URL des Logos (aus `global.logo` im CMS). */
  logoSrc?: string;
  logoAlt?: string;
}

const FALLBACK_MENU: NavItem[] = [
  { title: "Home", url: "/" },
  { title: "Schmuck", url: "/schmuck" },
  { title: "Über mich", url: "/ueber-mich" },
  { title: "Kontakt & Aktuelles", url: "/kontakt-aktuelles" },
  { title: "Impressum", url: "/impressum" },
];

export function Header({ brand = "Barbara Bismark", menu, logoSrc, logoAlt }: HeaderProps) {
  const path = usePathname();
  const items = menu && menu.length > 0 ? menu : FALLBACK_MENU;

  const isActive = (url: string) =>
    url === "/" ? path === "/" : path === url || path.startsWith(`${url}/`);

  return (
    <header className="site-header">
      <div className="container inner">
        <Link href="/" className="brand" aria-label={`${brand} — zur Startseite`}>
          {logoSrc ? (
            <span className="brand-logo">
              <Image
                src={logoSrc}
                alt=""
                width={286}
                height={63}
                style={{ height: "100%", width: "auto" }}
                sizes="(min-width: 720px) 143px, 110px"
              />
            </span>
          ) : (
            brand
          )}
        </Link>
        <nav className="site-nav" aria-label="Hauptnavigation">
          {items.map((item) => (
            <Link
              key={item.url}
              href={item.url}
              aria-current={isActive(item.url) ? "page" : undefined}
            >
              {item.title}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
