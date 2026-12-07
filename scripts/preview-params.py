"""Add generateStaticParams to the dynamic routes for the static preview export only.

The live site must render these routes on request: with generateStaticParams Next.js builds
them as static pages, and reading the login cookie then fails with DYNAMIC_SERVER_USAGE (500).

Usage:
  python3 scripts/preview-params.py apply
  PREVIEW_EXPORT=1 npx next build && python3 scripts/make-preview.py .preview-build <dest>
  python3 scripts/preview-params.py revert
"""
import sys

SNIPPETS = {
    "app/admin/(panel)/members/[id]/page.tsx": "\nexport async function generateStaticParams() {\n  // Only the static preview export pre-renders these; the real site renders them on request\n  // (so a build never needs database access).\n  if (process.env.PREVIEW_EXPORT !== \"1\") return [];\n  const ids = await listMemberIds();\n  return ids.map((id) => ({ id }));\n}\n",
    "app/admin/(panel)/news/[id]/page.tsx": "\nexport async function generateStaticParams() {\n  // Only the static preview export pre-renders these; the real site renders them on request\n  // (so a build never needs database access).\n  if (process.env.PREVIEW_EXPORT !== \"1\") return [];\n  const desk = await getNewsDesk();\n  return desk.news.map((n) => ({ id: n.id }));\n}\n",
    "app/wrap/[period]/page.tsx": "\nexport function generateStaticParams() {\n  return [{ period: \"weekly\" }, { period: \"monthly\" }];\n}\n",
    "app/wrap/[period]/story/page.tsx": "\nexport function generateStaticParams() {\n  return [{ period: \"weekly\" }, { period: \"monthly\" }];\n}\n"
}
IMPORTS = {
    "app/admin/(panel)/members/[id]/page.tsx": "import { listMemberIds } from \"@/lib/admin\";\n"
}
MARK = "// preview-params\n"


def apply():
    for path, snippet in SNIPPETS.items():
        s = open(path).read()
        if MARK in s:
            continue
        lines = s.split("\n")
        last = max(i for i, l in enumerate(lines) if l.startswith("import "))
        head = "\n".join(lines[: last + 1]) + "\n"
        rest = "\n".join(lines[last + 1 :])
        open(path, "w").write(head + MARK + IMPORTS.get(path, "") + snippet + MARK + rest)


def revert():
    for path in SNIPPETS:
        s = open(path).read()
        if MARK in s:
            a = s.index(MARK)
            b = s.index(MARK, a + len(MARK)) + len(MARK)
            open(path, "w").write(s[:a] + s[b:])


{"apply": apply, "revert": revert}[sys.argv[1]]()
