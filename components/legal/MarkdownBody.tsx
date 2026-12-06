import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import Markdown, { defaultUrlTransform, type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { remarkPolicyHeadings } from "@/lib/policies";

const TOKEN = /FQPENDING([0-9a-f]+)END/;

/**
 * Replace each `[รอยืนยัน: ...]` with a hex token before Markdown runs, so
 * emails are not autolinked and `_ga_*` is not parsed as emphasis.
 */
export function shieldPlaceholders(markdown: string): string {
  return markdown.replace(/\[รอยืนยัน:[^\]]*\]/g, (match) => `FQPENDING${Buffer.from(match, "utf8").toString("hex")}END`);
}

function PlaceholderText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <mark className="policy-pending">
      {parts.map((part, index) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? <code key={index}>{part.slice(1, -1)}</code> : <Fragment key={index}>{part}</Fragment>,
      )}
    </mark>
  );
}

/** Highlight draft blanks. Only splits text nodes; nested elements highlight themselves. */
export function highlightText(node: ReactNode): ReactNode {
  if (typeof node === "string") return restorePending(node);
  if (Array.isArray(node)) {
    return node.map((child, index) => <Fragment key={index}>{typeof child === "string" ? restorePending(child) : child}</Fragment>);
  }
  return node;
}

function restorePending(text: string): ReactNode {
  if (text.includes("FQPENDING")) {
    return text.split(/(FQPENDING[0-9a-f]+END)/g).map((part, index) => {
      const match = TOKEN.exec(part);
      if (!match) return <Fragment key={index}>{part}</Fragment>;
      return <PlaceholderText key={index} text={Buffer.from(match[1], "hex").toString("utf8")} />;
    });
  }
  if (!text.includes("[รอยืนยัน:")) return text;
  return text.split(/(\[รอยืนยัน:[^\]]*\])/g).map((part, index) =>
    part.startsWith("[รอยืนยัน:") ? <PlaceholderText key={index} text={part} /> : <Fragment key={index}>{part}</Fragment>,
  );
}

function safeUrl(url: string): string {
  const next = defaultUrlTransform(url);
  if (!next) return "";
  if (next.startsWith("/") || next.startsWith("#") || next.startsWith("mailto:")) return next;
  if (/^https?:\/\//i.test(next)) return next;
  return "";
}

function MdLink({ href, children }: { href?: string; children?: ReactNode }) {
  const url = href ? safeUrl(href) : "";
  const body = highlightText(children);
  if (!url) return <span>{body}</span>;
  if (url.startsWith("/")) {
    return (
      <Link href={url} className="policy-link">
        {body}
      </Link>
    );
  }
  if (url.startsWith("#")) {
    return (
      <a href={url} className="policy-link">
        {body}
      </a>
    );
  }
  return (
    <a href={url} className="policy-link" rel="noopener noreferrer" target="_blank">
      {body}
    </a>
  );
}

const components: Components = {
  a: ({ href, children }) => <MdLink href={href}>{children}</MdLink>,
  p: ({ children }) => <p>{highlightText(children)}</p>,
  li: ({ children }) => <li>{highlightText(children)}</li>,
  strong: ({ children }) => <strong>{highlightText(children)}</strong>,
  em: ({ children }) => <em>{highlightText(children)}</em>,
  h2: ({ id, children }) => <h2 id={id}>{highlightText(children)}</h2>,
  h3: ({ id, children }) => <h3 id={id}>{highlightText(children)}</h3>,
  td: ({ children }) => <td>{highlightText(children)}</td>,
  th: ({ children }) => <th>{highlightText(children)}</th>,
  blockquote: ({ children }) => <blockquote>{children}</blockquote>,
  table: ({ children }) => (
    <div className="policy-table-wrap">
      <table>{children}</table>
    </div>
  ),
};

/**
 * Renders policy Markdown on the server.
 * `skipHtml` drops raw HTML. No rehype-raw, so drafted text cannot inject markup.
 */
export function MarkdownBody({ markdown }: { markdown: string }) {
  return (
    <div className="policy-prose">
      <Markdown
        skipHtml
        remarkPlugins={[remarkGfm, remarkPolicyHeadings]}
        urlTransform={safeUrl}
        components={components}
      >
        {shieldPlaceholders(markdown)}
      </Markdown>
    </div>
  );
}
