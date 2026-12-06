"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { consentAllows, readConsent, writeConsent, type ConsentChoice, type ConsentRecord } from "@/lib/consent";
import { CookieBanner } from "@/components/consent/CookieBanner";
import { ConsentContext, type ConsentContextValue } from "@/components/consent/consent-context";
import "./consent.css";

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [record, setRecord] = useState<ConsentRecord | null>(null);
  const [ready, setReady] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    setRecord(readConsent());
    setReady(true);
  }, []);

  useEffect(() => {
    const banner = ready && !record && !settingsOpen;
    document.documentElement.classList.toggle("has-consent-banner", banner);
    return () => document.documentElement.classList.remove("has-consent-banner");
  }, [ready, record, settingsOpen]);

  const acceptAll = useCallback(() => {
    setRecord(writeConsent({ analytics: true, marketing: true }));
    setSettingsOpen(false);
  }, []);

  const rejectNonEssential = useCallback(() => {
    setRecord(writeConsent({ analytics: false, marketing: false }));
    setSettingsOpen(false);
  }, []);

  const save = useCallback((choice: ConsentChoice) => {
    setRecord(writeConsent(choice));
    setSettingsOpen(false);
  }, []);

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  const value = useMemo<ConsentContextValue>(
    () => ({
      record,
      ready,
      settingsOpen,
      openSettings,
      closeSettings,
      acceptAll,
      rejectNonEssential,
      save,
      hasConsent: (category) => consentAllows(ready ? record : null, category),
    }),
    [record, ready, settingsOpen, openSettings, closeSettings, acceptAll, rejectNonEssential, save],
  );

  return (
    <ConsentContext.Provider value={value}>
      {children}
      <CookieBanner />
    </ConsentContext.Provider>
  );
}

export { useConsent } from "@/components/consent/consent-context";
