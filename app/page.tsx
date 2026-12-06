import { getSession } from "@/lib/session";
import { LandingPage } from "@/components/landing/LandingPage";
import { AppShell } from "@/components/app/AppShell";
import { HomePage } from "@/components/app/home/HomePage";

/** `/` (HANDOFF §4): landing page without a session, app home with one. */
export default async function Root() {
  const session = await getSession();
  if (!session || process.env.PREVIEW_EXPORT === "1") return <LandingPage />;
  return (
    <AppShell session={session} active="home">
      <HomePage session={session} />
    </AppShell>
  );
}
