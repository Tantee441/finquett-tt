import { Ticker } from "@/components/landing/Ticker";
import { SideNav, type NavKey } from "./SideNav";
import { FloatingNav, type MobileTab } from "@/components/mobile/FloatingNav";
import type { Session } from "@/lib/session";
import { ProGrantPopup } from "./ProGrantPopup";

type Props = {
  session: Session;
  active: NavKey;
  children: React.ReactNode;
  wrap?: boolean;
  /** Phone layout (< 700 px). When given, it replaces the desktop/tablet frame on phones. */
  mobile?: React.ReactNode;
  /** Floating bottom menu on phones; only for /, /news, /news/calendar, /ai, /profile (HANDOFF §4). */
  mobileNav?: MobileTab;
  /** Phone layout = the same content in a phone frame (sub-pages whose desktop content already stacks). */
  mobileSame?: boolean;
};

/** Page frame for signed-in pages: ticker, glow, side menu (HANDOFF §5, §11); phone frame below 700 px. */
export function AppShell({ session, active, children, wrap = true, mobile: mobileProp, mobileNav, mobileSame }: Props) {
  const mobile = mobileProp ?? (mobileSame ? <div className="fq-mpad fq-msame">{children}</div> : undefined);
  return (
    <>
      <div className={mobile ? "fq-page fq-desk" : "fq-page"}>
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
      {mobile && (
        <div className="fq-mob" data-nav={mobileNav ? "1" : undefined}>
          <div className="fq-mob-glow-a" aria-hidden="true" />
          <div className="fq-mob-glow-b" aria-hidden="true" />
          <main className="fq-mob-main">{mobile}</main>
          {mobileNav && <FloatingNav active={mobileNav} />}
        </div>
      )}
      <ProGrantPopup />
    </>
  );
}
