const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("shared status badge defines the semantic palette and compact visual contract", () => {
  const source = read("src/common/status/StatusBadge.tsx");

  for (const color of [
    "#EAF6EE",
    "#166534",
    "#16803C",
    "#EAF2FF",
    "#1D4ED8",
    "#2563EB",
    "#FFF3DC",
    "#92400E",
    "#D97706",
    "#FDECEC",
    "#991B1B",
    "#DC2626",
    "#F1F5F9",
    "#475569",
    "#64748B",
  ]) {
    assert.match(source, new RegExp(color));
  }

  assert.match(source, /h-6/);
  assert.match(source, /rounded-full/);
  assert.match(source, /text-xs/);
  assert.match(source, /normalizeStatusLabel/);
});

test("editable status badge is accessible and guards asynchronous changes", () => {
  const source = read("src/common/status/EditableStatusBadge.tsx");

  assert.match(source, /ChevronDown/);
  assert.match(source, /aria-haspopup="listbox"/);
  assert.match(source, /aria-expanded/);
  assert.match(source, /role="listbox"/);
  assert.match(source, /confirmChange/);
  assert.match(source, /pending/);
  assert.match(source, /disabled=\{isDisabled\}/);
  assert.match(source, /event.key === "Escape"/);
});

test("shared status barrel exports both badge variants", () => {
  const source = read("src/common/status/index.ts");
  assert.match(source, /StatusBadge/);
  assert.match(source, /EditableStatusBadge/);
});

test("project rows use the shared editable badge and dedicated status endpoint", () => {
  const table = read(
    "src/modules/Projects/routes/Projects/components/ProjectTable.tsx",
  );
  const config = read("src/modules/Projects/projectStatusConfig.ts");

  assert.match(table, /EditableStatusBadge/);
  assert.match(table, /projects\.manage/);
  assert.match(table, /\$\{projectApi\}\$\{projectId\}\/status/);
  assert.match(table, /refetch/);
  assert.match(table, /window\.confirm/);
  assert.doesNotMatch(table, /\.\/StatusTag/);
  assert.match(config, /active/);
  assert.match(config, /inactive/);
  assert.match(config, /completed/);
});

test("request rows preserve the backend transition matrix through shared badges", () => {
  const table = read("src/modules/Requests/RequestTable.tsx");
  const config = read("src/modules/Requests/requestStatusConfig.ts");

  assert.match(table, /EditableStatusBadge/);
  assert.match(table, /getRequestStatusOptions/);
  assert.match(table, /currentUserId/);
  assert.match(table, /\$\{requestApi\}\$\{requestId\}\/status/);
  assert.match(table, /window\.confirm/);
  assert.doesNotMatch(table, /components\/StatusTag/);
  for (const status of [
    "draft",
    "inProgress",
    "reviewed",
    "approved",
    "rejected",
    "addressed",
    "completed",
  ]) {
    assert.match(config, new RegExp(status));
  }
  assert.match(config, /requests\.review/);
  assert.match(config, /requests\.approve/);
  assert.match(config, /requests\.attend/);
  assert.match(config, /requests\.manage/);
});

test("purchase order rows share the verified lifecycle and status badge", () => {
  const globalTable = read("src/modules/Purchases/PurchaseOrderTable.tsx");
  const projectTable = read(
    "src/modules/Projects/routes/Project/outlet/PurchaseOrders/PurchaseOrderTable.tsx",
  );
  const config = read("src/modules/Purchases/purchaseOrderStatusConfig.ts");

  for (const table of [globalTable, projectTable]) {
    assert.match(table, /EditableStatusBadge/);
    assert.match(table, /getPurchaseOrderStatusOptions/);
    assert.match(table, /window\.confirm/);
    assert.match(table, /purchaseOrderApi/);
  }
  assert.doesNotMatch(projectTable, /components\/StatusTag/);
  assert.match(config, /pending/);
  assert.match(config, /authorized/);
  assert.match(config, /delivered/);
  assert.match(config, /cancelled/);
  assert.match(config, /orders\.authorize/);
  assert.match(config, /orders\.manage/);
  assert.match(
    config,
    /current === "authorized"[\s\S]*orders\.authorize[\s\S]*PURCHASE_ORDER_STATUS_METADATA\.pending/,
  );
  for (const table of [globalTable, projectTable]) {
    assert.match(
      table,
      /(nextStatus|newStatus) === "pending"[\s\S]*volverá a pendiente/i,
    );
  }
});

test("quotation rows use backend enum values through shared badges", () => {
  const table = read("src/modules/Quotations/QuotationTable.tsx");
  const detail = read("src/modules/Quotations/Quotation.tsx");
  const config = read("src/modules/Quotations/quotationConfig.ts");
  const types = read("src/data/types.ts");

  assert.match(table, /EditableStatusBadge/);
  assert.match(table, /quotations\.manage/);
  assert.match(table, /getQuotationStatusOptions/);
  assert.doesNotMatch(table, /components\/StatusTag/);
  assert.match(detail, /StatusBadge/);
  for (const status of ["draft", "sent", "approved", "accepted"]) {
    assert.match(config, new RegExp(status));
    assert.match(types, new RegExp(status));
  }
  assert.doesNotMatch(config, /rejected/);
});

test("operational status surfaces use informational shared badges", () => {
  const files = [
    "src/modules/Emergencies/EmergencyTable.tsx",
    "src/modules/WorkClothing/WorkClothing.tsx",
    "src/modules/WorkerMonthlyEvaluations/WorkerMonthlyEvaluations.tsx",
    "src/modules/WorkerMonthlyEvaluations/MonthlyEvaluationPeriodDetailModal.tsx",
    "src/modules/Dashboard/PurchaseOrdersDashboard.tsx",
  ];

  for (const file of files) {
    assert.match(read(file), /StatusBadge/);
  }

  const workClothing = read(files[1]);
  assert.match(workClothing, /Confirmar recepción completa/);
  assert.match(workClothing, /Confirmar recepción física/);
  assert.match(workClothing, /Anular entrega/);

  const periodDetail = read(files[3]);
  assert.match(periodDetail, /handleTogglePeriodStatus/);
  assert.match(periodDetail, /DeleteConfirmDialog/);

  const dashboard = read(files[4]);
  assert.doesNotMatch(dashboard, /function StatusBadge/);
});

test("remaining administrative status tables use the shared badge", () => {
  const files = [
    "src/modules/DocumentExpirations/DocumentExpirations.tsx",
    "src/modules/Dashboard/DocumentExpirationDashboard.tsx",
    "src/modules/Dashboard/general/GeneralDashboard.tsx",
    "src/modules/Dashboard/PurchaseOrderRenumberModal.tsx",
    "src/modules/Projects/routes/Project/outlet/ProjectGantt/TaskTable.tsx",
    "src/modules/Requests/components/WorkerClothingHistoryModal.tsx",
    "src/modules/SSOMA/SsomaTalks.tsx",
    "src/modules/StaffPayrolls/StaffPeople.tsx",
    "src/modules/Workers/Worker.tsx",
  ];

  for (const file of files) {
    assert.match(read(file), /StatusBadge/, file);
  }
});
