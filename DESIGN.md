# Designplan — barba-bismark-schmuck.de Relaunch

## Subjekt & Aufgabe
Handgefertigter Schmuck (Gold, Silber), Inspiration aus der Natur: Pflanzenabgüsse,
Fundstücke, Farbe & Form. Zielgruppe: Kundinnen in Krefeld & Umgebung, kunstinteressiert,
Geschenk- und Unikate-Käufe. Hauptsache der Seite: die drei Kollektionen **galerihaft**
präsentieren, Handwerk erzählen, Besuch/Kontakt vermitteln.

## Farbwelt (aus dem Brief)
| Name | Hex | Einsatz |
|---|---|---|
| Pergament | `#F5F1E9` | Seitenhintergrund, Footer-Text |
| Sand | `#D8CBB9` | Linien, Captions, dezenteste Flächen |
| Anthrazit | `#292824` | Text, dunkle Footer-Fläche |
| Salbei | `#9A9C85` | Linien-Akzente, Hover, Fokus |

Abgeleitete Töne (berechnet, keine Auswahl): `#6E6A5F` (sekundärer Text), `#74765E`
(satte Salbei-Variante für Text-Links/Fokus, da `#9A9C85` auf Creme keinen Textkontrast
erbringt), `#FFFDF8` (Bildebene).

## Typografie
- **Cormorant Garamond** (Display): große Überschriften, Stück-Namen. 300–600, Kursiv
  als Betonung. Sehr „Galerie".
- **Manrope** (Text & UI): Fließtext, Navigation, Buttons. 400/500/600.
- Maßstab (mobile first): Basis 16px; H1 `clamp(2.6rem, 8vw, 4.75rem)`;
  H2 `clamp(1.9rem, 4.5vw, 2.75rem)`. Lesemasse max. ~72 Zeichen, Zeilenhöhe
  1.55–1.7 bei Serifen.

## Layout
- Kein Card-Kit: keine Borda radien, keine Schatten, keine Gradienten. Bildebene = Creme.
- **Museums-Label**: unter jedem Schmuckstück eine feine Sand-Linie, dann Name (Serif),
  dann Material (klein, gedämpft). Der einzige Struktur-Begleiter der Seite.
- Mobile: einspaltig. Desktop (ab 1080px): Hero mit Bild rechts, Kolleksionen 3-spaltig,
  Galerie 3-spaltig, Über-mich zweispaltig.
- Footer: die einzige dunkle Fläche (Anthrazit), Ruhe am Ende der Seite.

## Prinzipien
1. Weißraum ist das Hauptmaterial — Dekoration nur, wo sie Information trägt.
2. Das Bild trägt die Farben; die UI bleibt zweifarbig (Anthrazit/Pergament) mit Salbei
   nur für Interaktion.
3. Ein inszenierter Moment pro Seite (Hero-Fade-in), keine verstreuten Animationen.
4. Copy auf Deutsch, sachlich und konkret („Handgefertigt in Krefeld"), keine
   Marketing-Adjektive, keine ALL CAPS, keine Pfeile in Buttons.
5. Mobile first, sichtbarer Tastaturfokus, `prefers-reduced-motion` respektiert.

## Bewusst abgewichen
Kein Terrakotta-Akzent, keine SaaS-Karten, keine Eyebrow-Labels, keine Punkt-Metazeilen.
Salbeigrün + Museums-Labels + Cormorant als Signatur.
