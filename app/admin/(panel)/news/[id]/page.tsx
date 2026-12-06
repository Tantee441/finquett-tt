import { notFound } from "next/navigation";
import { NewsEditor } from "@/components/admin/NewsEditor";
import { getNewsDesk } from "@/lib/admin";

export const metadata = { title: "แก้ข่าว" };

export async function generateStaticParams() {
  // Only the static preview export pre-renders these; the real site renders them on request
  // (so a build never needs database access).
  if (process.env.PREVIEW_EXPORT !== "1") return [];
  const desk = await getNewsDesk();
  return desk.news.map((n) => ({ id: n.id }));
}

export default async function NewsEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const desk = await getNewsDesk();
  if (!desk.news.some((n) => n.id === id)) notFound();
  return <NewsEditor desk={desk} itemId={id} />;
}
