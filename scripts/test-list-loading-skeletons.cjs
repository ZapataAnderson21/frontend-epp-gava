const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

const tableViews = [
  ["src/modules/Purchases/PurchaseOrderTable.tsx", 7],
  ["src/modules/Suppliers/SupplierTable.tsx", 6],
  ["src/modules/Resources/ResourceTable.tsx", 5],
  ["src/modules/Quotations/QuotationTable.tsx", 7],
  ["src/modules/Clients/ClientTable.tsx", 6],
];

test("shared table skeleton supports the shape of each real table", () => {
  const source = read("src/common/loading/LoadingSkeletonTable.tsx");

  assert.match(source, /columnCount\??:\s*number/);
  assert.match(source, /rowCount\??:\s*number/);
  assert.match(source, /length:\s*columnCount/);
  assert.match(source, /length:\s*rowCount/);
  assert.match(source, /aria-busy="true"/);
});

test("list toolbars remain mounted while only table content loads", () => {
  for (const [file, columnCount] of tableViews) {
    const source = read(file);
    const toolbarIndex = source.indexOf("<ListToolbar");
    const skeletonIndex = source.lastIndexOf("<LoadingSkeletonTable");

    assert.notEqual(toolbarIndex, -1, `${file} must render ListToolbar`);
    assert.notEqual(skeletonIndex, -1, `${file} must render a table skeleton`);
    assert.ok(
      toolbarIndex < skeletonIndex,
      `${file} must render its toolbar before its loading skeleton`,
    );
    assert.ok(
      source.includes(`<LoadingSkeletonTable columnCount={${columnCount}} />`),
      `${file} must match its real column count`,
    );
  }
});

test("purchase order directories do not replace the page shell", () => {
  const source = read("src/modules/Purchases/PurchaseOrders.tsx");

  assert.doesNotMatch(source, /LoadingSkeletonTable/);
  assert.match(source, /<PageHeader/);
  assert.match(source, /<PurchaseOrderTable/);
});

test("empty list states keep their search controls mounted", () => {
  for (const [file, emptyMessage] of [
    [
      "src/modules/Suppliers/SupplierTable.tsx",
      "No hay proveedores disponibles.",
    ],
    [
      "src/modules/Resources/ResourceTable.tsx",
      "No hay recursos disponibles.",
    ],
    [
      "src/modules/Clients/ClientTable.tsx",
      "No hay clientes disponibles.",
    ],
  ]) {
    const source = read(file);
    const toolbarIndex = source.indexOf("<ListToolbar");
    const emptyMessageIndex = source.indexOf(emptyMessage);

    assert.ok(
      toolbarIndex < emptyMessageIndex,
      `${file} must render its toolbar before its empty state`,
    );
  }
});

test("inventory keeps its toolbar visible during initial data loading", () => {
  const source = read("src/modules/Elements/Elements.tsx");
  const toolbarIndex = source.indexOf("<ListToolbar");
  const skeletonIndex = source.lastIndexOf("<LoadingSkeletonTable");

  assert.notEqual(toolbarIndex, -1);
  assert.notEqual(skeletonIndex, -1);
  assert.ok(toolbarIndex < skeletonIndex);
});
