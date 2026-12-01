const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("Dashboard keeps its shared shell while tab data loads", () => {
  const dashboard = read("src/modules/Dashboard/Dashboard.tsx");

  assert.doesNotMatch(dashboard, /return <LoadingSkeletonTable \/>/);
  assert.match(dashboard, /ProtectionDashboardSkeleton/);
  assert.match(dashboard, /BirthdayDashboardSkeleton/);
  assert.match(dashboard, /loading && !data/);
  assert.match(dashboard, /workersLoading && !workers/);
});

test("purchase orders use a layout-shaped initial skeleton", () => {
  const source = read("src/modules/Dashboard/PurchaseOrdersDashboard.tsx");

  assert.doesNotMatch(source, /LoadingSkeletonTable/);
  assert.match(source, /PurchaseOrdersDashboardSkeleton/);
  assert.match(source, /loading && !data/);
});

test("document expirations load filters and dashboard content independently", () => {
  const source = read("src/modules/Dashboard/DocumentExpirationDashboard.tsx");

  assert.doesNotMatch(source, /LoadingSkeletonTable/);
  assert.match(source, /categoriesLoading/);
  assert.match(source, /ExpirationFilterSkeleton/);
  assert.match(source, /DocumentExpirationContentSkeleton/);
  assert.match(source, /loading && !data/);
});

test("Dashboard skeleton compositions cover filters, cards, and tables", () => {
  const source = read("src/modules/Dashboard/DashboardSkeletons.tsx");

  for (const name of [
    "ProtectionDashboardSkeleton",
    "BirthdayDashboardSkeleton",
    "PurchaseOrdersDashboardSkeleton",
    "DocumentExpirationContentSkeleton",
    "ExpirationFilterSkeleton",
  ]) {
    assert.match(source, new RegExp(`export function ${name}`));
  }

  assert.match(source, /sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6/);
  assert.match(source, /sm:grid-cols-3/);
  assert.match(source, /aria-busy="true"/);
});
