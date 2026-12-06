import Link from "next/link";
import type { GlobalSettings, NavItem } from "@/lib/types";

interface FooterProps {
  global?: GlobalSettings | null;
  menu?: NavItem[];
}

export function Footer({ global, menu }: FooterProps) {
  const brand = global?.brandName || "Barbara Bismark";
  const sub = global?.brandSub || "Schmuckwerkstatt";
  const street = global?.street;
  const city = global?.city;
  const note = global?.addressNote;
  const phones = (global?.phone || []).map((p) => p.text).filter(Boolean);
  const hours = (global?.openingHours || []).map((h) => h.text).filter(Boolean);
  const footNote = global?.footerNote;
  const items = menu && menu.length > 0 ? menu : [];

  return (
    <footer className="site-footer">
      <div className="container inner">
        <div>
          <p className="foot-brand">
            {brand} <em style={{ fontStyle: "italic", fontWeight: 400 }}>·</em> {sub}
          </p>
          {street && <p>{street}</p>}
          {city && <p>{city}</p>}
          {note && <p>{note}</p>}
        </div>
        <div>
          <h4>Öffnungszeiten</h4>
          <ul>
            {hours.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Kontakt</h4>
          <ul>
            {phones.map((p) => (
              <li key={p}>
                <a href={`tel:${p.replace(/[^\d+]/g, "")}`}>{p}</a>
              </li>
            ))}
          </ul>
        </div>
        {items.length > 0 && (
          <div>
            <h4>Menü</h4>
            <ul>
              {items.map((item) => (
                <li key={item.url}>
                  <Link href={item.url}>{item.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="foot-note">
          {footNote ||
            "Handgefertigter Schmuck aus Krefeld — Unikate, Kleinserien und Dauerbrenner in Gold und Silber."}
        </p>
      </div>
    </footer>
  );
}
