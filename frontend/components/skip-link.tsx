"use client";

import { useState } from "react";

/** Barrierefreier Skip-Link, der erst beim Fokussieren sichtbar wird. */
export function SkipLink() {
  const [focus, setFocus] = useState(false);
  return (
    <a
      href="#inhalt"
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={{
        position: "absolute",
        left: focus ? "1rem" : "-9999px",
        top: "1rem",
        zIndex: 100,
        background: "var(--charcoal)",
        color: "var(--parchment)",
        padding: "0.75rem 1.25rem",
        font: "500 0.875rem var(--font-sans)",
      }}
    >
      Zum Inhalt springen
    </a>
  );
}
