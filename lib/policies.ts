import { cache } from "react";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { Plugin } from "unified";
import { POLICIES, policyBySlug, type PolicySlug } from "@/lib/policy-catalog";

export type TocItem = { id: string; text: string; depth: 2 | 3 };

export type PolicyDoc = {
  slug: PolicySlug;
  href: string;
  label: string;
  title: string;
  tabTitle: string;
  effective: string;
  updated: string | null;
  version: string;
  toc: TocItem[];
  /** Markdown without the H1, which the page renders as the document title. */
  body: string;
};

type MdNode = {
  type: string;
  depth?: number;
  value?: string;
  children?: MdNode[];
  data?: { hProperties?: Record<string, string> };
};

function nodeText(node: MdNode): string {
  if (typeof node.value === "string") return node.value;
  return (node.children ?? []).map(nodeText).join("");
}

/** Same ids the table of contents and the heading plugin assign. */
function assignHeadingId(node: MdNode, counts: { h2: number; h3: number }): string | null {
  if (node.type !== "heading" || (node.depth !== 2 && node.depth !== 3)) return null;
  const text = nodeText(node).trim();
  if (node.depth === 2) {
    counts.h2 += 1;
    counts.h3 = 0;
    return text.includes("ติดต่อเรา") ? "contact" : `s-${counts.h2}`;
  }
  counts.h3 += 1;
  return `s-${counts.h2}-${counts.h3}`;
}

export function tableOfContents(markdown: string): TocItem[] {
  const items: TocItem[] = [];
  const counts = { h2: 0, h3: 0 };
  for (const line of markdown.split("\n")) {
    const match = /^(#{2,3}) (.+)$/.exec(line);
    if (!match) continue;
    const depth = match[1].length === 2 ? 2 : 3;
    const text = match[2].trim();
    const id = assignHeadingId({ type: "heading", depth, children: [{ type: "text", value: text }] }, counts);
    if (id) items.push({ id, text, depth });
  }
  return items;
}

/** Sets heading ids that match `tableOfContents`. */
export const remarkPolicyHeadings: Plugin = () => (tree) => {
  const counts = { h2: 0, h3: 0 };
  const walk = (node: MdNode) => {
    const id = assignHeadingId(node, counts);
    if (id) {
      const data = node.data ?? {};
      node.data = data;
      data.hProperties = { ...data.hProperties, id };
    }
    node.children?.forEach(walk);
  };
  walk(tree as MdNode);
};

function field(markdown: string, label: string): string | null {
  const match = new RegExp(`^- ${label}:\\s*(.+)$`, "m").exec(markdown);
  return match ? match[1].trim() : null;
}

function shortTitle(title: string): string {
  return title.replace(/\s*\([^)]*\)\s*$/, "").trim();
}

export function parsePolicy(slug: PolicySlug, markdown: string): PolicyDoc {
  const meta = policyBySlug(slug);
  if (!meta) throw new Error(`Unknown policy: ${slug}`);
  const titleMatch = /^# (.+)$/m.exec(markdown);
  const title = titleMatch ? titleMatch[1].trim() : meta.label;
  const body = markdown.replace(/^# .+\n+/, "");
  return {
    slug,
    href: meta.href,
    label: meta.label,
    title,
    tabTitle: shortTitle(title),
    effective: field(markdown, "วันที่มีผลบังคับใช้") ?? "ไม่ได้ระบุในร่างนี้",
    updated: field(markdown, "ปรับปรุงล่าสุด"),
    version: field(markdown, "ฉบับ") ?? "ไม่ได้ระบุในร่างนี้",
    toc: tableOfContents(markdown),
    body,
  };
}

export const loadPolicy = cache((slug: PolicySlug): PolicyDoc => {
  const meta = policyBySlug(slug);
  if (!meta) throw new Error(`Unknown policy: ${slug}`);
  const file = path.join(process.cwd(), "content", "policies", meta.file);
  return parsePolicy(slug, readFileSync(file, "utf8"));
});

export function policyHead(slug: PolicySlug): Metadata {
  const doc = loadPolicy(slug);
  const description = `ร่าง${doc.tabTitle} ของ FINQUETT สำหรับเจ้าของและทนายความตรวจ ยังไม่เผยแพร่`;
  const fullTitle = `${doc.tabTitle} | FINQUETT`;
  return {
    title: doc.tabTitle,
    description,
    robots: { index: false, follow: false },
    openGraph: { title: fullTitle, description },
    twitter: { card: "summary", title: fullTitle, description },
  };
}

export { POLICIES };
