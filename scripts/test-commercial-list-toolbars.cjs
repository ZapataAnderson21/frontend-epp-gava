const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("commercial list pages separate primary creation from toolbar controls", () => {
  for (const [file, label] of [
    ["src/modules/Quotations/Quotations.tsx", "Nueva cotización"],
    ["src/modules/Purchases/PurchaseOrders.tsx", "Nueva orden de compra"],
    ["src/modules/Requests/Requests.tsx", "Nuevo requerimiento"],
  ]) {
    const source = read(file);
    assert.match(source, /PageHeader/);
    assert.match(source, new RegExp(label));
    assert.doesNotMatch(source, /HeaderPanel/);
  }
});

test("commercial tables reuse shared search and toolbar primitives", () => {
  for (const file of [
    "src/modules/Quotations/QuotationTable.tsx",
    "src/modules/Purchases/PurchaseOrderTable.tsx",
    "src/modules/Projects/routes/Project/outlet/PurchaseOrders/PurchaseOrderTable.tsx",
    "src/modules/Projects/routes/Project/outlet/PettyCashes/PettyCashTable.tsx",
    "src/modules/Projects/routes/Project/outlet/Incomes/Incomes.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /ListToolbar/);
    assert.match(source, /SearchInput/);
    assert.match(source, /hasActiveFilters/);
  }
});

test("request filters use specific labels and conditional clearing", () => {
  const source = read("src/modules/Requests/Requests.tsx");
  assert.equal(
    source.match(/className="flex flex-col gap-1 text-xs text-gray-700"/g)
      ?.length,
    2,
  );
  assert.match(source, /hasActiveFilters/);
  assert.match(source, /SearchInput/);
});

test("server-backed commercial searches remain debounced", () => {
  const quotation = read("src/modules/Quotations/QuotationTable.tsx");
  const requests = read("src/modules/Requests/Requests.tsx");
  const purchases = read("src/modules/Purchases/PurchaseOrderTable.tsx");
  assert.match(quotation, /useDebouncedValue\(search\)/);
  assert.match(requests, /useDebouncedValue\(search\)/);
  assert.match(purchases, /useDebouncedValue\(search, 350\)/);
});
