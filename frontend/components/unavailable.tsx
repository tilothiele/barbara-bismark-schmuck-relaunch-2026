import type { ReactNode } from "react";

/**
 * Dezent erscheinender Fallback, wenn der Inhalt der Seiten nicht von der
 * Werkstatt-Auslieferung geliefert werden konnte (z. B. bei einem Image-Build
 * ohne erreichbares Backend — die Inhalte folgen zur Laufzeit per ISR).
 */
export function Unavailable({ kicker = "Werkstatt", children }: { kicker?: string; children?: ReactNode }) {
  return (
    <section className="section">
      <div className="container">
        <p className="kicker">{kicker}</p>
        <h2>Inhalt nicht verfügbar</h2>
        <p className="lead">
          Diese Seite konnte gerade nicht geladen werden. Bitte versuchen Sie es
          in einigen Minuten erneut.
        </p>
        {children}
      </div>
    </section>
  );
}
