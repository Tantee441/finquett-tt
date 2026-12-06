import { SettingsView } from "@/components/admin/SettingsView";
import { getSettings } from "@/lib/admin";

export const metadata = { title: "ตั้งค่าระบบ" };

export default async function SettingsPage() {
  const settings = await getSettings();
  return <SettingsView settings={settings} />;
}