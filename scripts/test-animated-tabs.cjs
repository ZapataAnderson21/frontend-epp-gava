const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("shared animated tabs provide accessible navigation and a spring indicator", () => {
  const source = read("src/common/tabs/AnimatedTabs.tsx");

  assert.match(source, /from "motion\/react"/);
  assert.match(source, /role="tablist"/);
  assert.match(source, /role="tab"/);
  assert.match(source, /aria-selected=/);
  assert.match(source, /layoutId=/);
  assert.match(source, /type: "spring"/);
  assert.match(source, /focus-visible/);
  assert.match(source, /overflow-x-auto/);
  assert.match(source, /export function AnimatedTabIndicator/);
});

test("application tab navigations reuse the shared animation", () => {
  for (const file of [
    "src/modules/Dashboard/Dashboard.tsx",
    "src/modules/Elements/CatalogAreaPage.tsx",
    "src/modules/Elements/Elements.tsx",
    "src/modules/WorkClothing/WorkClothing.tsx",
    "src/modules/DocumentExpirations/DocumentExpirations.tsx",
    "src/modules/Payrolls/GeneralWeeklyPayroll.tsx",
    "src/modules/Projects/routes/Project/outlet/Inventory.tsx",
    "src/modules/Dashboard/PurchaseOrderRenumberModal.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /AnimatedTabs/);
  }

  const projectTab = read(
    "src/modules/Projects/routes/Project/outlet/PurchaseOrders/components/NavbarItemProject.tsx",
  );
  assert.match(projectTab, /AnimatedTabIndicator/);
  assert.doesNotMatch(projectTab, /bg-primary-50/);
});

test("users use a status filter instead of tabs", () => {
  const page = read("src/modules/Users/Users.tsx");
  const table = read("src/modules/Users/UserTable.tsx");

  assert.doesNotMatch(page, /activeTab|Usuarios activos|Usuarios inactivos/);
  assert.match(page, /<UserTable \/>/);
  assert.match(table, /statusFilter/);
  assert.match(table, /name="user-status-filter"/);
  assert.match(table, /Estado/);
  assert.match(table, /includeInactive: showInactive/);
  assert.match(table, /filters=/);
  assert.match(table, /hasActiveFilters=/);
});
