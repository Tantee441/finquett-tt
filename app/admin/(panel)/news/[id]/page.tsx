import { notFound } from "next/navigation";
import { NewsEditor } from "@/components/admin/NewsEditor";
import { getNewsDesk } from "@/lib/admin";

export const metadata = { title: "แก้ข่าว" };


export default async function NewsEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const desk = await getNewsDesk();
  if (!desk.news.some((n) => n.id === id)) notFound();
  return <NewsEditor desk={desk} itemId={id} />;
}
