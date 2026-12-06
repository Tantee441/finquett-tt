/** Public display name: full given name, then the first letter of the surname. */
export function maskSurname(first: string, last: string): string {
  return `${first} ${last[0] ?? ""}***`;
}
