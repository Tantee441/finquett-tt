import { Ticker } from "@/components/landing/Ticker";
import { SideNav, type NavKey } from "./SideNav";
import type { Session } from "@/lib/session";

/** Page frame for signed-in pages: ticker, glow, side menu (HANDOFF §5, §11). */
export function AppShell({ session, active, children, wrap = true }: { session: Session; active: NavKey; children: React.ReactNode; wrap?: boolean }) {
  return (
    <div className="fq-page">
      <Ticker />
      <div className="fq-glow-a" aria-hidden="true" />
      <div className="fq-glow-b" aria-hidden="true" />
      <div className="fq-app">
        <SideNav active={active} session={session} />
        <main className="fq-main" id="main">
          {wrap ? <div className="fq-wrap">{children}</div> : children}
        </main>
      </div>
    </div>
  );
}
