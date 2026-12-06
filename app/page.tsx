import { getSession } from "@/lib/session";
import { api } from "@/lib/api";
import { LandingPage } from "@/components/landing/LandingPage";
import { AppShell } from "@/components/app/AppShell";
import { HomePage } from "@/components/app/home/HomePage";
import { MobileHome } from "@/components/mobile/home/MobileHome";

/** `/` (HANDOFF §4): landing page without a session, app home with one. */
export default async function Root() {
  const session = await getSession();
  if (!session || process.env.PREVIEW_EXPORT === "1") return <LandingPage />;
  const round = await api.getLatestRound();
  const [news, market, hero] = await Promise.all([api.getNews({ round, plan: session.plan }), api.getMarket(), api.getStory("asia-cb", session.plan)]);
  return (
    <AppShell session={session} active="home" mobileNav="home" mobile={<MobileHome session={session} round={round} news={news} hero={hero} market={market} />}>
      <HomePage session={session} />
    </AppShell>
  );
}
