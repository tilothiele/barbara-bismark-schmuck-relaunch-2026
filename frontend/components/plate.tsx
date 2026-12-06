import Image from "next/image";
import { altOf, mediaUrl } from "@/lib/media";
import type { StrapiMedia } from "@/lib/types";

interface PlateProps {
  media?: StrapiMedia | null;
  name?: string | null;
  material?: string | null;
  caption?: string | null;
  className?: string;
}

/**
 * Museums-Label: Bild, darunter feine Sand-Linie, Name (Serif), Material (klein).
 * Das einzige „Kartenspiel“ der Seite (siehe DESIGN.md).
 */
export function Plate({ media, name, material, caption, className }: PlateProps) {
  if (!media) {
    return (
      <figure className={`plate ${className || ""}`}>
        <div className="frame" style={{ aspectRatio: "4 / 3" }} aria-hidden />
        {(name || material || caption) && (
          <figcaption>
            <div className="plate-rule" />
            {name && <p className="plate-name">{name}</p>}
            {material && <p className="plate-material">{material}</p>}
            {caption && <p className="plate-caption">{caption}</p>}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <figure className={`plate ${className || ""}`}>
      <div className="frame">
        <Image
          src={mediaUrl(media)}
          alt={name && !altOf(media) ? name : altOf(media)}
          width={media.width || 484}
          height={media.height || 363}
          sizes="(min-width: 1080px) 33vw, (min-width: 720px) 50vw, 100vw"
          style={{ width: "100%", height: "100%" }}
        />
      </div>
      {(name || material || caption) && (
        <figcaption>
          <div className="plate-rule" />
          {name && <p className="plate-name">{name}</p>}
          {material && <p className="plate-material">{material}</p>}
          {caption && <p className="plate-caption">{caption}</p>}
        </figcaption>
      )}
    </figure>
  );
}
