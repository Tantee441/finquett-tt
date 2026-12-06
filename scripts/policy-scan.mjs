/** Shared scanner for `npm run check:policies`. */

export const PLACEHOLDER = "[รอยืนยัน:";

const REVIEWER_MARKERS = ["ผู้ตรวจร่าง", "หมายเหตุถึงนักพัฒนา"];

/**
 * @param {string} file
 * @param {string} text
 * @returns {{ file: string, line: number, kind: "placeholder" | "reviewer", text: string }[]}
 */
export function findPolicyIssues(file, text) {
  const issues = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes(PLACEHOLDER)) {
      issues.push({ file, line: i + 1, kind: "placeholder", text: line.trim() });
    } else if (REVIEWER_MARKERS.some((marker) => line.includes(marker))) {
      issues.push({ file, line: i + 1, kind: "reviewer", text: line.trim() });
    }
  }
  return issues;
}
