import React from "react";
import type { StrapiBlock, StrapiInline } from "./types";

/**
 * Rendert Strapi-5-„blocks“-Inhalt auf der Serverseite.
 * Unterstützt: paragraph, heading, blockquote, bulletList, orderedList,
 * listItem, text (mit marks bold/italic/underline), link, hr, media.
 */

function inline(children: StrapiInline[] | undefined, marks: { bold?: boolean; italic?: boolean; underline?: boolean } = {}): React.ReactNode {
  const nodes = (children || []).map((c, i) => {
    if (c.type === "text") {
      let el: React.ReactNode = c.text ?? "";
      if (marks.bold || (c.marks || []).some((m) => m.type === "bold")) el = <strong key={`b${i}`}>{el}</strong>;
      if (marks.italic || (c.marks || []).some((m) => m.type === "italic")) el = <em key={`i${i}`}>{el}</em>;
      if (marks.underline || (c.marks || []).some((m) => m.type === "underline")) {
        el = (
          <span key={`u${i}`} style={{ textDecoration: "underline", textUnderlineOffset: "0.18em" }}>
            {el}
          </span>
        );
      }
      return el;
    }
    if (c.type === "link") {
      const href = c.attrs?.href || "";
      if (!href) return c.children ? inline(c.children) : null;
      const ext = /^https?:\/\//.test(href) && !href.includes("bismark-schmuck");
      return (
        <a
          key={`l${i}`}
          href={href}
          {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {inline(c.children)}
        </a>
      );
    }
    return c && typeof c === "object" && "children" in c ? inline((c as { children?: StrapiInline[] }).children) : null;
  });
  return nodes;
}

function TextSpan({ block }: { block: StrapiBlock }) {
  return React.createElement("span", {}, inline(block.children));
}

export function Prose({ blocks }: { blocks: StrapiBlock[] | null | undefined }) {
  if (!Array.isArray(blocks) || blocks.length === 0) return null;
  return <>{blocks.map((b, i) => <Block key={i} block={b} />)}</>;
}

function Block({ block }: { block: StrapiBlock }) {
  const { type, attrs = {} } = block;
  switch (type) {
    case "paragraph":
      return <p>{inline(block.children)}</p>;
    case "heading": {
      const level = Math.min(Math.max(Number(attrs.level) || 2, 2), 6);
      return React.createElement(`h${level}`, {}, inline(block.children));
    }
    case "blockquote":
      return <blockquote style={{ margin: "0 0 1em; padding-left: 1rem; border-left: " + "var(--line)" }}>{inline(block.children)}</blockquote>;
    case "bulletList":
      return (
        <ul style={{ margin: "0 0 1em; padding-left: 1.25rem" }}>
          {(block.children || []).map((c, i) => (
            <li key={i}>{inline((c as StrapiBlock).children as StrapiInline[])}</li>
          ))}
        </ul>
      );
    case "orderedList":
      return (
        <ol style={{ margin: "0 0 1em; padding-left: 1.25rem" }}>
          {(block.children || []).map((c, i) => (
            <li key={i}>{inline((c as StrapiBlock).children as StrapiInline[])}</li>
          ))}
        </ol>
      );
    case "listItem":
      return <li>{inline(block.children)}</li>;
    case "horizontalRule":
      return <hr className="rule" />;
    case "media":
      return null; // Medien werden über dedizierte Komponenten behandelt
    default:
      // Unbekannte Knoten: kindlich die Kinder ausgeben, aber nichts Erfinden.
      return (
        <div>
          {"children" in block && block.children ? inline(block.children as StrapiInline[]) : null}
        </div>
      );
  }
}

export function ProseInline({ children }: { children: StrapiInline[] | undefined }) {
  return React.createElement(React.Fragment, null, inline(children));
}
