const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("SSOMA and document lists use the shared list primitives", () => {
  for (const file of [
    "src/modules/SSOMA/SsomaTalks.tsx",
    "src/modules/DocumentExpirations/DocumentExpirations.tsx",
    "src/modules/Emergencies/EmergencyTable.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /PageHeader/);
    assert.match(source, /ListToolbar/);
    assert.match(source, /SearchInput/);
  }
});

test("payroll and evaluation list surfaces use shared headers and toolbars selectively", () => {
  for (const file of [
    "src/modules/Payrolls/GeneralPayrolls.tsx",
    "src/modules/StaffPayrolls/StaffPeople.tsx",
    "src/modules/WorkerMonthlyEvaluations/WorkerMonthlyEvaluations.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /PageHeader/);
    assert.match(source, /ListToolbar/);
  }

  const periods = read("src/modules/StaffPayrolls/StaffPayrolls.tsx");
  assert.match(periods, /PageHeader/);
});

test("specialized operational editors remain outside the toolbar migration", () => {
  const weekly = read("src/modules/Payrolls/GeneralWeeklyPayroll.tsx");
  const clothing = read("src/modules/WorkClothing/WorkClothing.tsx");
  assert.doesNotMatch(weekly, /ListToolbar/);
  assert.match(weekly, /PayrollGrid/);
  assert.match(clothing, /PageHeader/);
  assert.doesNotMatch(clothing, /HeaderPanel/);
});
