const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relativePath) =>
  fs.readFileSync(path.join(root, relativePath), "utf8");

test("shared project skeletons mirror content and respect reduced motion", () => {
  const source = read("src/common/loading/ProjectDetailSkeletons.tsx");

  for (const component of [
    "TextSkeleton",
    "MetricCardSkeleton",
    "ProjectSummarySkeleton",
    "ProjectPayrollSkeleton",
    "GanttSkeleton",
  ]) {
    assert.match(source, new RegExp("export function " + component));
  }
  assert.match(source, /motion-safe:animate-pulse/);
  assert.match(source, /aria-busy="true"/);
});

test("summary replaces field spinners with scoped skeleton values", () => {
  const info = read(
    "src/modules/Projects/routes/Project/outlet/Summary/sections/ProjectInfoCard.tsx",
  );
  const economic = read(
    "src/modules/Projects/routes/Project/outlet/Summary/sections/EconomicSummaryCard.tsx",
  );
  const money = read(
    "src/modules/Projects/routes/Project/outlet/Summary/components/MoneyTrendCard.tsx",
  );

  assert.doesNotMatch(info, /CgSpinner|animate-spin/);
  assert.match(info, /TextSkeleton/);
  assert.doesNotMatch(economic, /CgSpinner|animate-spin/);
  assert.doesNotMatch(money, /CgSpinner|animate-spin/);
});

test("project purchase orders use server pagination and initial-only skeletons", () => {
  const source = read(
    "src/modules/Projects/routes/Project/outlet/PurchaseOrders/PurchaseOrderTable.tsx",
  );

  assert.match(source, /usePaginatedFetch<PurchaseOrder>/);
  assert.match(source, /project\/\$\{projectId\}\/paginated/);
  assert.match(source, /supplierId:/);
  assert.match(source, /purchaseOrderType:/);
  assert.match(source, /status:/);
  assert.match(source, /loading && !pagination/);
  assert.match(source, /pagination=\{pagination\}/);
});

test("operational tabs use layout-specific skeletons", () => {
  const pettyCash = read(
    "src/modules/Projects/routes/Project/outlet/PettyCashes/PettyCashes.tsx",
  );
  const payroll = read(
    "src/modules/Projects/routes/Project/outlet/ProjectPayrolls.tsx",
  );
  const gantt = read(
    "src/modules/Projects/routes/Project/outlet/ProjectGantt/ProjectGantt.tsx",
  );

  assert.match(pettyCash, /MetricCardSkeleton/);
  assert.doesNotMatch(pettyCash, /mealsAmountLoading \?\s*\(\s*<CgSpinner/);
  assert.match(payroll, /ProjectPayrollSkeleton/);
  assert.doesNotMatch(payroll, /h-64 animate-pulse/);
  assert.match(gantt, /GanttSkeleton/);
  assert.doesNotMatch(gantt, /loading \?\s*\(\s*<LoadingSkeletonTable/);
});

test("remaining project lists preserve previous data during updates", () => {
  const requestTable = read("src/modules/Requests/RequestTable.tsx");
  const pettyCashTable = read(
    "src/modules/Projects/routes/Project/outlet/PettyCashes/PettyCashTable.tsx",
  );
  const emergencyTable = read("src/modules/Emergencies/EmergencyTable.tsx");
  const inventory = read(
    "src/modules/Projects/routes/Project/outlet/Inventory.tsx",
  );

  assert.match(requestTable, /loading && !pagination/);
  assert.match(pettyCashTable, /loading && !pagination/);
  assert.match(emergencyTable, /ListToolbar[\s\S]*loading \?/);
  assert.match(inventory, /loading && !data/);
});
