import Link from "next/link";
import { supabaseEnabled } from "@/lib/supabase/env";
import { Badge, Kpi, PageHead, Panel } from "@/components/admin/Bits";
import { BarChart, Donut, LineChart } from "@/components/admin/Charts";
import { baht, num, pct, thaiShort, thaiStamp } from "@/lib/admin/format";
import { NEWS_STATUS_LABEL, PAYMENT_STATUS_LABEL, PLAN_LABEL } from "@/lib/admin/labels";
import type { DashboardData } from "@/lib/admin/queries";

export function DashboardView({ data }: { data: DashboardData }) {
  const { kpis: k, daily } = data;
  const labels = daily.map((d) => thaiShort(d.date));
  const compact = (n: number) => (n >= 1000 ? `${Math.round(n / 100) / 10} พัน` : num(Math.round(n)));
  return (
    <>
      <PageHead title="แดชบอร์ด" lede={`ภาพรวม ณ ${thaiStamp(data.now)} น. ${supabaseEnabled() ? "ตัวเลขมาจากฐานข้อมูลจริง" : "ตัวเลขมาจากข้อมูลตัวอย่างชุดเดียวกันกับตารางสมาชิก การเงิน และคิวข่าว"}`} />
      <div className="adm-stack" style={{ marginBottom: 12 }}>
        {data.alerts.map((a) => (
          <Link key={a.id} href={a.href} className={`adm-alert ${a.tone}`}>
            <span>
              <b>{a.title}</b>
              <span>{a.detail}</span>
            </span>
            <Badge tone={a.tone === "danger" ? "bad" : "warn"}>ดู</Badge>
          </Link>
        ))}
      </div>
      <div className="adm-kpis">
        <Kpi label="สมาชิกทั้งหมด" value={num(k.totalMembers)} hint={`ใหม่วันนี้ ${num(k.newToday)} · 7 วัน ${num(k.new7d)} · 30 วัน ${num(k.new30d)}`} />
        <Kpi label="ผู้ใช้รายวัน / รายเดือน" value={`${num(k.dau)} / ${num(k.mau)}`} hint="ใช้งานใน 24 ชั่วโมง และ 30 วัน" />
        <Kpi label="Pro / Free" value={`${num(k.proCount)} / ${num(k.freeCount)}`} hint={`อัตราเป็น Pro ${pct(k.conversion)}`} />
        <Kpi label="MRR" value={baht(k.mrr)} hint={`ARR ${baht(k.arr)} · ไม่รวมช่วงทดลองและบัญชีที่ระงับ`} />
        <Kpi label="รายได้เดือนนี้" value={baht(k.revenueMonth)} hint="เงินที่ตัดสำเร็จ หักยอดคืนเงินแล้ว" />
        <Kpi label="ต้นทุน AI เดือนนี้" value={baht(k.aiCostMonth)} hint="สรุปข่าว ถาม AI และ Finance Wrap" />
        <Kpi label="กำไรขั้นต้นหลังหัก AI" value={pct(k.grossMargin)} hint="(รายได้เดือนนี้ − ต้นทุน AI) / รายได้เดือนนี้" />
        <Kpi label="Churn 30 วัน" value={pct(k.churn)} hint="Pro ที่ยกเลิก / (Pro ที่ยังจ่าย + ที่ยกเลิก)" />
      </div>
      <div className="adm-grid-2">
        <Panel title="สมาชิกสะสม">
          <LineChart labels={labels} series={[{ name: "สมาชิกสะสม", color: "#233C78", values: daily.map((d) => d.cumulativeMembers) }]} format={compact} />
        </Panel>
        <Panel title="รายได้เทียบต้นทุน AI">
          <LineChart
            labels={labels}
            format={compact}
            series={[
              { name: "รายได้", color: "#233C78", values: daily.map((d) => d.revenue) },
              { name: "ต้นทุน AI", color: "#E87B35", values: daily.map((d) => d.aiCost) },
            ]}
          />
        </Panel>
      </div>
      <div className="adm-grid-3">
        <Panel title="สัดส่วนแพ็กเกจ">
          <Donut
            center={pct(k.conversion)}
            caption="เป็น Pro"
            parts={[
              { label: "Pro", value: k.proCount, color: "#E87B35" },
              { label: "Free", value: k.freeCount, color: "#233C78" },
            ]}
          />
        </Panel>
        <Panel title="ข่าวที่ดึงเข้าต่อวัน">
          <BarChart labels={labels} values={daily.map((d) => d.newsIngested)} color="#233C78" />
        </Panel>
        <Panel title="คำขอ AI ต่อวัน">
          <BarChart labels={labels} values={daily.map((d) => d.aiRequests)} color="#E87B35" />
        </Panel>
      </div>
      <Panel title="ท่อข่าวอัตโนมัติ" extra={<Link href="/admin/news">เปิดภาพรวมข่าว</Link>}>
        <div className="adm-flow">
          {data.pipeline.map((p) => (
            <article key={p.status}>
              <b>{num(p.count)}</b>
              <span>{NEWS_STATUS_LABEL[p.status]}</span>
            </article>
          ))}
        </div>
        <p className="adm-note">ค่าเริ่มต้นคือดึงเข้า → สรุปด้วย AI → เข้าสล็อตของหมวด → เผยแพร่ คนตรวจเฉพาะหมวดที่เปิดบังคับตรวจ และรายการที่สรุปไม่สำเร็จ</p>
      </Panel>
      <div className="adm-grid-2" style={{ marginTop: 12 }}>
        <Panel title="สมัครล่าสุด">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">ชื่อ</th>
                  <th scope="col">แพ็กเกจ</th>
                  <th scope="col">สมัครเมื่อ</th>
                </tr>
              </thead>
              <tbody>
                {data.recentSignups.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <Link href={`/admin/members/${m.id}`}>{m.name}</Link>
                      <div className="adm-muted">{m.email}</div>
                    </td>
                    <td>
                      <Badge tone={m.plan === "pro" ? "pro" : "muted"}>{PLAN_LABEL[m.plan]}</Badge>
                    </td>
                    <td className="adm-num">{thaiStamp(m.signupAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="การชำระเงินล่าสุด" extra={<Link href="/admin/payments">ทั้งหมด</Link>}>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">สมาชิก</th>
                  <th scope="col">สถานะ</th>
                  <th scope="col">จำนวน</th>
                </tr>
              </thead>
              <tbody>
                {data.recentPayments.map((p) => (
                  <tr key={p.id}>
                    <td>
                      {p.memberName}
                      <div className="adm-muted">{thaiStamp(p.paidAt)}</div>
                    </td>
                    <td>
                      <Badge tone={p.status === "success" ? "good" : p.status === "failed" ? "bad" : "warn"}>{PAYMENT_STATUS_LABEL[p.status]}</Badge>
                    </td>
                    <td className="adm-num">{baht(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  );
}
