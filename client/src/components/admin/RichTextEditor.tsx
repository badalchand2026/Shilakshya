"use client";

import { useEffect, useRef } from "react";

// A small rich-text editor with no extra dependencies. It reads and writes the same JSON document format
// (paragraph, heading, lists, quote, link, image …) that the blog pages already render.

type Node = { type: string; attrs?: Record<string, unknown>; content?: Node[]; text?: string; marks?: { type: string; attrs?: Record<string, unknown> }[] };

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const safeUrl = (u: unknown) => (typeof u === "string" && /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(u.trim()) ? u.trim() : "");

/* ---------- JSON → HTML (to fill the editor) ---------- */
function textToHtml(node: Node): string {
  let out = escapeHtml(node.text ?? "");
  for (const mark of node.marks ?? []) {
    if (mark.type === "bold") out = `<strong>${out}</strong>`;
    else if (mark.type === "italic") out = `<em>${out}</em>`;
    else if (mark.type === "underline") out = `<u>${out}</u>`;
    else if (mark.type === "strike") out = `<s>${out}</s>`;
    else if (mark.type === "code") out = `<code>${out}</code>`;
    else if (mark.type === "link") {
      const href = safeUrl(mark.attrs?.href);
      if (href) out = `<a href="${escapeHtml(href)}">${out}</a>`;
    }
  }
  return out;
}

function nodeToHtml(node: Node): string {
  const inner = () => (node.content ?? []).map(nodeToHtml).join("");
  switch (node.type) {
    case "text":
      return textToHtml(node);
    case "paragraph":
      return `<p>${inner() || "<br>"}</p>`;
    case "heading": {
      const level = Math.min(Math.max(Number(node.attrs?.level) || 2, 2), 3);
      return `<h${level}>${inner()}</h${level}>`;
    }
    case "bulletList":
      return `<ul>${inner()}</ul>`;
    case "orderedList":
      return `<ol>${inner()}</ol>`;
    case "listItem":
      return `<li>${inner()}</li>`;
    case "blockquote":
      return `<blockquote>${inner()}</blockquote>`;
    case "codeBlock":
      return `<pre><code>${inner()}</code></pre>`;
    case "hardBreak":
      return "<br>";
    case "horizontalRule":
      return "<hr>";
    case "image": {
      const src = safeUrl(node.attrs?.src);
      return src ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(String(node.attrs?.alt ?? ""))}">` : "";
    }
    default:
      return inner();
  }
}

export const docToHtml = (doc: unknown) => {
  const root = doc as Node | null;
  return root && Array.isArray(root.content) ? root.content.map(nodeToHtml).join("") : "";
};

/* ---------- HTML (DOM) → JSON (what gets saved) ---------- */
type Mark = { type: string; attrs?: Record<string, unknown> };

function inlineNodes(el: globalThis.Node, marks: Mark[] = []): Node[] {
  const out: Node[] = [];
  el.childNodes.forEach((child) => {
    if (child.nodeType === 3) {
      const text = child.textContent ?? "";
      if (text) out.push({ type: "text", text, ...(marks.length && { marks }) });
      return;
    }
    if (child.nodeType !== 1) return;
    const tag = (child as HTMLElement).tagName;
    if (tag === "BR") return void out.push({ type: "hardBreak" });
    if (tag === "IMG") return;
    const next = [...marks];
    if (tag === "B" || tag === "STRONG") next.push({ type: "bold" });
    else if (tag === "I" || tag === "EM") next.push({ type: "italic" });
    else if (tag === "U") next.push({ type: "underline" });
    else if (tag === "S" || tag === "STRIKE" || tag === "DEL") next.push({ type: "strike" });
    else if (tag === "CODE") next.push({ type: "code" });
    else if (tag === "A") {
      const href = safeUrl((child as HTMLAnchorElement).getAttribute("href"));
      if (href) next.push({ type: "link", attrs: { href } });
    }
    out.push(...inlineNodes(child, next));
  });
  return out;
}

const paragraphOf = (el: globalThis.Node): Node => {
  const content = inlineNodes(el);
  return content.length ? { type: "paragraph", content } : { type: "paragraph" };
};

function blockNodes(parent: globalThis.Node): Node[] {
  const out: Node[] = [];
  let loose: globalThis.Node[] = []; // stray inline content sitting directly in the editor

  const flush = () => {
    if (!loose.length) return;
    const holder = document.createElement("div");
    loose.forEach((n) => holder.appendChild(n.cloneNode(true)));
    const para = paragraphOf(holder);
    if (para.content) out.push(para);
    loose = [];
  };

  parent.childNodes.forEach((child) => {
    if (child.nodeType === 3) return void (child.textContent?.trim() ? loose.push(child) : undefined);
    if (child.nodeType !== 1) return;
    const el = child as HTMLElement;
    switch (el.tagName) {
      case "P":
      case "DIV":
        flush();
        // a DIV may wrap further blocks
        if (el.querySelector("p,h1,h2,h3,h4,ul,ol,blockquote,hr")) out.push(...blockNodes(el));
        else out.push(paragraphOf(el));
        break;
      case "H1":
      case "H2":
      case "H3":
      case "H4":
      case "H5":
      case "H6": {
        flush();
        const level = Math.min(Math.max(Number(el.tagName[1]), 2), 3);
        const content = inlineNodes(el);
        out.push({ type: "heading", attrs: { level }, ...(content.length && { content }) });
        break;
      }
      case "UL":
      case "OL":
        flush();
        out.push({
          type: el.tagName === "UL" ? "bulletList" : "orderedList",
          content: Array.from(el.children)
            .filter((li) => li.tagName === "LI")
            .map((li) => ({ type: "listItem", content: [paragraphOf(li)] })),
        });
        break;
      case "BLOCKQUOTE": {
        flush();
        const inner = blockNodes(el);
        out.push({ type: "blockquote", content: inner.length ? inner : [paragraphOf(el)] });
        break;
      }
      case "PRE":
        flush();
        out.push({ type: "codeBlock", content: [{ type: "text", text: el.textContent ?? "" }] });
        break;
      case "HR":
        flush();
        out.push({ type: "horizontalRule" });
        break;
      case "IMG": {
        flush();
        const src = safeUrl(el.getAttribute("src"));
        if (src) out.push({ type: "image", attrs: { src, alt: el.getAttribute("alt") ?? "" } });
        break;
      }
      default:
        loose.push(el);
    }
  });
  flush();
  return out;
}

export function htmlToDoc(root: HTMLElement): Node | null {
  const content = blockNodes(root);
  const hasContent = content.some((n) => n.type !== "paragraph" || n.content?.length);
  return hasContent ? { type: "doc", content } : null;
}

/* ---------- component ---------- */
const buttons: { label: string; title: string; cmd: string; arg?: string }[] = [
  { label: "B", title: "Bold", cmd: "bold" },
  { label: "I", title: "Italic", cmd: "italic" },
  { label: "U", title: "Underline", cmd: "underline" },
  { label: "S", title: "Strikethrough", cmd: "strikeThrough" },
  { label: "|", title: "", cmd: "" },
  { label: "H2", title: "Heading", cmd: "formatBlock", arg: "h2" },
  { label: "H3", title: "Sub-heading", cmd: "formatBlock", arg: "h3" },
  { label: "¶", title: "Paragraph", cmd: "formatBlock", arg: "p" },
  { label: "|", title: "", cmd: "" },
  { label: "• List", title: "Bulleted list", cmd: "insertUnorderedList" },
  { label: "1. List", title: "Numbered list", cmd: "insertOrderedList" },
  { label: "❝", title: "Quote", cmd: "formatBlock", arg: "blockquote" },
  { label: "―", title: "Divider", cmd: "insertHorizontalRule" },
];

export default function RichTextEditor({ value, onChange, onRequestImage }: { value: unknown; onChange: (doc: Node | null) => void; onRequestImage?: (insert: (url: string, alt: string) => void) => void }) {
  const ref = useRef<HTMLDivElement>(null);

  // Fill the editor once; afterwards the editor owns its content.
  useEffect(() => {
    if (ref.current) ref.current.innerHTML = docToHtml(value) || "<p><br></p>";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emit = () => ref.current && onChange(htmlToDoc(ref.current));

  const run = (cmd: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    emit();
  };

  const link = () => {
    const url = window.prompt("Link address (https://…)");
    if (!url) return;
    if (!safeUrl(url)) return window.alert("Please enter a web address that starts with https://");
    run("createLink", url.trim());
  };
  const image = () => {
    if (onRequestImage) {
      // remember where the cursor is, because the picker dialog takes the focus away
      const sel = window.getSelection();
      const saved = sel && sel.rangeCount && ref.current?.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
      onRequestImage((url, alt) => {
        ref.current?.focus();
        if (saved) {
          const s = window.getSelection();
          s?.removeAllRanges();
          s?.addRange(saved);
        }
        document.execCommand("insertHTML", false, `<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}">`);
        emit();
      });
      return;
    }
    const url = window.prompt("Image address (https://… or /uploads/…)");
    if (!url) return;
    if (!safeUrl(url)) return window.alert("Please enter an image address that starts with https:// or /");
    run("insertImage", url.trim());
  };

  return (
    <div className="adm-rte">
      <div className="adm-rte-bar" role="toolbar" aria-label="Text formatting">
        {buttons.map((b, i) =>
          b.cmd ? (
            <button key={i} type="button" title={b.title} aria-label={b.title} onMouseDown={(e) => e.preventDefault()} onClick={() => run(b.cmd, b.arg)}>
              {b.label}
            </button>
          ) : (
            <i key={i} />
          ),
        )}
        <button type="button" title="Add link" onMouseDown={(e) => e.preventDefault()} onClick={link}>
          Link
        </button>
        <button type="button" title="Remove link" onMouseDown={(e) => e.preventDefault()} onClick={() => run("unlink")}>
          Unlink
        </button>
        <button type="button" title="Insert image" onMouseDown={(e) => e.preventDefault()} onClick={image}>
          Image
        </button>
      </div>
      <div ref={ref} className="adm-rte-body" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Post content" onInput={emit} onBlur={emit} />
    </div>
  );
}
