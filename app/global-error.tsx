"use client";
import { ErrorScreen } from "@/components/ui/ErrorScreen";

/** Last resort when the root layout itself fails: must render its own <html>. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="th">
      <body style={{ margin: 0, background: "#F3F6FB", fontFamily: "system-ui, sans-serif" }}>
        <ErrorScreen error={error} />
      </body>
    </html>
  );
}
