import type { NewsItem, Plan } from "@/lib/api/types";
import { getLang, getT } from "@/lib/lang-server";
import { proRows } from "@/lib/story";
import { ProSection } from "./ProSection";
import { ProAnalysisLoader } from "./ProAnalysisLoader";

/** The three Pro blocks of a story. Pro members without an analysis yet get it made on the spot. */
export async function ProBlocks({ n, plan }: { n: NewsItem; plan: Plan }) {
  const t = await getT();
  const lang = await getLang();
  if (plan === "pro" && !n.pro) return <ProAnalysisLoader id={n.id} />;
  const rows = proRows(n, lang);
  const c = n.proCounts ?? { facts: 0, timeline: 0 };
  return (
    <>
      <ProSection title={t("ข้อเท็จจริงสำคัญ", "Key facts")} lock={c.facts ? t(`ดูข้อเท็จจริงสำคัญ ${c.facts} ข้อ`, `See ${c.facts} key facts`) : t("ดูตัวเลขและข้อเท็จจริงสำคัญ", "See the key figures")} rows={rows.facts} count={c.facts || 4} />
      <ProSection title={t("การวิเคราะห์โดย AI", "AI analysis")} lock={t("ดูการวิเคราะห์และผลกระทบเชิงลึก", "See the in-depth analysis and impact")} rows={rows.analysis} count={4} />
      <ProSection title={t("ลำดับเหตุการณ์", "Timeline")} lock={c.timeline ? t(`ดูลำดับเหตุการณ์ ${c.timeline} เหตุการณ์`, `See ${c.timeline} timeline events`) : t("ดูลำดับเหตุการณ์ที่เกี่ยวข้อง", "See the related timeline")} rows={rows.timeline} count={c.timeline || 3} />
    </>
  );
}
