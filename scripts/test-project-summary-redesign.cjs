const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relativePath) =>
  fs.readFileSync(path.join(root, relativePath), "utf8");

test("summary uses a responsive three-column composition", () => {
  const source = read(
    "src/modules/Projects/routes/Project/outlet/Summary/Summary.tsx",
  );

  assert.match(source, /xl:grid-cols-3/);
  assert.match(source, /ProjectInfoCard[\s\S]*RecordsSummaryCard/);
  assert.match(source, /ProjectTimelineCard[\s\S]*ProjectProgressCard/);
});

test("currency toggle is one accessible sliding PEN and USD control", () => {
  const toggle = read(
    "src/modules/Projects/routes/Project/outlet/Summary/components/CurrencyToggle.tsx",
  );
  const economic = read(
    "src/modules/Projects/routes/Project/outlet/Summary/sections/EconomicSummaryCard.tsx",
  );

  assert.match(toggle, /role="radiogroup"/);
  assert.match(toggle, /aria-checked/);
  assert.match(toggle, /🇵🇪/);
  assert.match(toggle, /🇺🇸/);
  assert.match(toggle, /translate-x-full/);
  assert.match(toggle, /motion-safe:transition-transform/);
  assert.match(toggle, /ArrowLeft|ArrowRight/);
  assert.match(economic, /CurrencyToggle/);
  assert.doesNotMatch(economic, /CurrencyFilter/);
});

test("economic amounts preserve original currencies and tabular formatting", () => {
  const economic = read(
    "src/modules/Projects/routes/Project/outlet/Summary/sections/EconomicSummaryCard.tsx",
  );
  const money = read(
    "src/modules/Projects/routes/Project/outlet/Summary/components/MoneyTrendCard.tsx",
  );
  const formatter = read(
    "src/modules/Projects/routes/Project/outlet/Summary/components/summaryMoney.ts",
  );

  assert.match(formatter, /US\$/);
  assert.match(economic, /tabular-nums/);
  assert.match(economic, /Utilidad neta/);
  assert.match(money, /tabular-nums/);
});

test("project identity, record links and empty progress remain actionable", () => {
  const project = read("src/modules/Projects/routes/Project/Project.tsx");
  const records = read(
    "src/modules/Projects/routes/Project/outlet/Summary/sections/RecordsSummaryCard.tsx",
  );
  const progress = read(
    "src/modules/Projects/routes/Project/outlet/Summary/components/ProjectProgress.tsx",
  );

  assert.match(project, /StatusBadge/);
  for (const route of [
    "purchase-orders",
    "requests",
    "petty-cash",
    "incomes",
    "emergencies",
  ]) {
    assert.match(records, new RegExp(`"${route}"`));
  }
  assert.match(progress, /Ver diagrama de Gantt/);
});

test("timeline distinguishes future and expired schedules", () => {
  const source = read(
    "src/modules/Projects/routes/Project/outlet/Summary/components/ProjectTimeline.tsx",
  );

  assert.match(source, /Comienza en/);
  assert.match(source, /Finalizó hace/);
  assert.match(source, /Progreso temporal/);
});
