import assert from "node:assert/strict";
import test from "node:test";
import { findPolicyIssues } from "./policy-scan.mjs";

test("flags a placeholder and ignores surrounding prose", () => {
  const issues = findPolicyIssues("privacy.md", "บริษัท ทรีพีเอ็น\nอีเมล: [รอยืนยัน: อีเมล]\n");
  assert.equal(issues.length, 1);
  assert.equal(issues[0].line, 2);
  assert.equal(issues[0].kind, "placeholder");
});

test("flags reviewer notes that are not placeholders", () => {
  const issues = findPolicyIssues("cookies.md", "> หมายเหตุถึงนักพัฒนา (ลบก่อนเผยแพร่): สแกนคุกกี้\n");
  assert.equal(issues.length, 1);
  assert.equal(issues[0].kind, "reviewer");
});

test("a filled policy passes", () => {
  const text = "# นโยบาย\n\n- ปรับปรุงล่าสุด: 6 ธันวาคม 2569\n\n## 1. บทนำ\n\nข้อความที่ตรวจแล้ว\n";
  assert.deepEqual(findPolicyIssues("terms.md", text), []);
});
