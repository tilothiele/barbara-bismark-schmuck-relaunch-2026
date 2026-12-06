import Link from "next/link";

export default function NotFound() {
  return (
    <div className="notfound">
      <div className="container">
        <p className="kicker">404</p>
        <h1 style={{ maxWidth: "16ch" }}>
          Diese Seite gibt es — zumindest noch nicht — nicht.
        </h1>
        <p className="lead" style={{ maxWidth: "48ch", margin: "1.25rem 0 2.25rem" }}>
          Vielleicht liegt das Stück schon ausgestellt, oder die Adresse ist
          umgezogen. Zurück in die Werkstatt:
        </p>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <Link className="button" href="/schmuck">
            Schmuck ansehen
          </Link>
          <Link className="button button-ghost" href="/kontakt-aktuelles">
            Kontakt &amp; Zeiten
          </Link>
        </div>
      </div>
    </div>
  );
}
