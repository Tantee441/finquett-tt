/** Only same-site relative paths may be used as a post-login destination. */
export function safeNext(v: string | null | undefined) {
  return v && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : null;
}
