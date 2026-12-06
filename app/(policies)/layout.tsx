import type { Metadata } from "next";

/** Draft policy pages stay out of search indexes until counsel signs off. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function PoliciesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
