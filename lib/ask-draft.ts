/**
 * Hands a question to the ask screen without putting it in the URL.
 * In-memory only: a refresh or a new tab does not keep it, and nothing is
 * written to localStorage.
 */
let draft: string | undefined;
let releaseTimer: ReturnType<typeof setTimeout> | undefined;

export function setAskDraft(text: string) {
  draft = text;
  if (releaseTimer) {
    clearTimeout(releaseTimer);
    releaseTimer = undefined;
  }
}

export function readAskDraft(): string | undefined {
  return draft;
}

/** Cancels a pending clear. Call from the ask screen's mount effect. */
export function holdAskDraft() {
  if (releaseTimer) {
    clearTimeout(releaseTimer);
    releaseTimer = undefined;
  }
}

/**
 * Clears the draft after the current turn. A Strict Mode remount can cancel
 * this by calling holdAskDraft again before the timer fires.
 */
export function scheduleReleaseAskDraft() {
  if (releaseTimer) clearTimeout(releaseTimer);
  releaseTimer = setTimeout(() => {
    draft = undefined;
    releaseTimer = undefined;
  }, 0);
}
