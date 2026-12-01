import { createElement, type ReactNode } from "react";
import { assetUrl } from "@/lib/api";
import type { RichNode } from "@/types/blog";

/** Only allow safe link targets (blocks javascript: URLs coming from stored content). */
const safeHref = (href: unknown) => (typeof href === "string" && /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href) ? href : undefined);

function renderText(node: RichNode, key: number): ReactNode {
  let out: ReactNode = node.text ?? "";
  for (const mark of node.marks ?? []) {
    switch (mark.type) {
      case "bold":
        out = <strong>{out}</strong>;
        break;
      case "italic":
        out = <em>{out}</em>;
        break;
      case "underline":
        out = <u>{out}</u>;
        break;
      case "strike":
        out = <s>{out}</s>;
        break;
      case "code":
        out = <code>{out}</code>;
        break;
      case "link": {
        const href = safeHref(mark.attrs?.href);
        const external = href?.startsWith("http");
        out = href ? (
          <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>
            {out}
          </a>
        ) : (
          out
        );
        break;
      }
    }
  }
  return <span key={key}>{out}</span>;
}

function renderNode(node: RichNode, key: number): ReactNode {
  const children = () => node.content?.map(renderNode);

  switch (node.type) {
    case "text":
      return renderText(node, key);
    case "paragraph":
      return <p key={key}>{children()}</p>;
    case "heading": {
      // The page already has an <h1>; body headings start at h2.
      const level = Math.min(Math.max(Number(node.attrs?.level) || 2, 2), 4);
      return createElement(`h${level}`, { key }, children());
    }
    case "bulletList":
      return <ul key={key}>{children()}</ul>;
    case "orderedList":
      return <ol key={key}>{children()}</ol>;
    case "listItem":
      return <li key={key}>{children()}</li>;
    case "blockquote":
      return <blockquote key={key}>{children()}</blockquote>;
    case "codeBlock":
      return (
        <pre key={key}>
          <code>{children()}</code>
        </pre>
      );
    case "hardBreak":
      return <br key={key} />;
    case "horizontalRule":
      return <hr key={key} />;
    case "image": {
      const src = typeof node.attrs?.src === "string" ? assetUrl(node.attrs.src) : "";
      // eslint-disable-next-line @next/next/no-img-element
      return src ? <img key={key} src={src} alt={String(node.attrs?.alt ?? "")} loading="lazy" /> : null;
    }
    case "table":
      return (
        <div key={key} className="overflow-x-auto">
          <table>
            <tbody>{children()}</tbody>
          </table>
        </div>
      );
    case "tableRow":
      return <tr key={key}>{children()}</tr>;
    case "tableHeader":
      return <th key={key}>{children()}</th>;
    case "tableCell":
      return <td key={key}>{children()}</td>;
    default:
      return node.content ? <div key={key}>{children()}</div> : null;
  }
}

/** Renders ProseMirror / TipTap JSON saved by the admin editor. */
export default function RichContent({ doc }: { doc: RichNode | null }) {
  if (!doc?.content?.length) return null;
  return <div className="blog-content">{doc.content.map(renderNode)}</div>;
}
