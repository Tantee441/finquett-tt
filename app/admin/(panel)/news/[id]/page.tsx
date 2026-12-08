import { notFound } from "next/navigation";
import { NewsEditor } from "@/components/admin/NewsEditor";
import { getNewsDeskFor } from "@/lib/admin";

export const metadata = { title: "แก้ข่าว" };


export default async function NewsEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const desk = await getNewsDeskFor(id);
  if (!desk) notFound();
  return <NewsEditor desk={desk} itemId={id} />;
}
