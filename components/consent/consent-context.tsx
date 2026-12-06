"use client";

import { createContext, useContext } from "react";
import type { ConsentCategory, ConsentChoice, ConsentRecord } from "@/lib/consent";

export type ConsentContextValue = {
  record: ConsentRecord | null;
  ready: boolean;
  settingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  save: (choice: ConsentChoice) => void;
  /** Reactive mirror of `hasConsent` from `@/lib/consent` for components inside the provider. */
  hasConsent: (category: ConsentCategory) => boolean;
};

export const ConsentContext = createContext<ConsentContextValue | null>(null);

export function useConsent(): ConsentContextValue {
  const value = useContext(ConsentContext);
  if (!value) throw new Error("useConsent must be used inside ConsentProvider");
  return value;
}
