import { getSession } from "@/lib/session";
import { api } from "@/lib/api";
import { supabaseEnabled } from "@/lib/supabase/env";
import { PlanLandingPage } from "@/components/plan-landing/PlanLandingPage";
import { AppShell } from "@/components/app/AppShell";
import { HomePage } from "@/components/app/home/HomePage";
import { MobileHome } from "@/components/mobile/home/MobileHome";

/** `/` (HANDOFF §4): landing page without a session, app home with one.
 * Landing pivoted from the news-summary pitch to the personal finance planner (owner-approved). */
export default async function Root() {
  const session = await getSession();
  if (!session || process.env.PREVIEW_EXPORT === "1") return <PlanLandingPage />;
  const round = await api.getLatestRound();
  const [news, market, brief, weekly, monthly] = await Promise.all([api.getNews({ round, plan: session.plan, topics: session.topics }), api.getMarket(), api.getBrief(round, session.plan), api.getWrap("weekly"), api.getWrap("monthly")]);
  // Featured card: the most important story of the round (mock keeps its design fixture).
  const heroId = supabaseEnabled() ? news.find((n) => n.importance === 3)?.id ?? news[0]?.id : "asia-cb";
  const hero = heroId ? await api.getStory(heroId, session.plan) : null;
  return (
    <AppShell session={session} active="home" mobileNav="home" mobile={<MobileHome session={session} round={round} news={news} hero={hero} market={market} wraps={{ weekly, monthly }} brief={{ ...brief, count: brief.count || news.length }} />}>
      <HomePage session={session} />
    </AppShell>
  );
}
