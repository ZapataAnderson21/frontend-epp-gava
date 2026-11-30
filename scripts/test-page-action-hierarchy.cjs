const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("purchase-order creation selects the project inside a modal", () => {
  const page = read("src/modules/Purchases/PurchaseOrders.tsx");
  const modal = read("src/modules/Purchases/ProjectSelectionModal.tsx");

  assert.match(page, /setProjectModalOpen\(true\)/);
  assert.match(page, /<ProjectSelectionModal/);
  assert.doesNotMatch(page, /new-purchase-order-project/);
  assert.match(modal, /Selecciona el proyecto/);
  assert.match(modal, /Crear orden de compra/);
});

test("quotation filters do not include a clients shortcut", () => {
  const page = read("src/modules/Quotations/Quotations.tsx");
  const table = read("src/modules/Quotations/QuotationTable.tsx");

  assert.doesNotMatch(page, /label="Clientes"/);
  assert.doesNotMatch(table, /actions=\{actions\}/);
});

test("list toolbars expose filters only, never secondary page actions", () => {
  const toolbar = read("src/common/list/ListToolbar.tsx");
  assert.doesNotMatch(toolbar, /actions\??:/);
  assert.doesNotMatch(toolbar, /\{actions\}/);

  for (const file of [
    "src/modules/Elements/Elements.tsx",
    "src/modules/Projects/routes/Project/outlet/PettyCashes/PettyCashTable.tsx",
    "src/modules/Projects/routes/Project/outlet/PurchaseOrders/PurchaseOrderTable.tsx",
    "src/modules/Quotations/QuotationTable.tsx",
    "src/modules/Resources/ResourceTable.tsx",
    "src/modules/WorkerMonthlyEvaluations/WorkerMonthlyEvaluations.tsx",
  ]) {
    assert.doesNotMatch(read(file), /actions=\{/);
  }
});

test("secondary actions are grouped in page headers before primary actions", () => {
  const expectations = [
    ["src/modules/Elements/Elements.tsx", "Cambiar a", "Añadir recurso"],
    ["src/modules/Elements/Elements.tsx", "Categorías", "Añadir recurso"],
    ["src/modules/Resources/Resources.tsx", "Exportar", "Añadir recurso"],
    [
      "src/modules/Projects/routes/Project/outlet/PettyCashes/PettyCashes.tsx",
      "Exportar",
      "Nuevo gasto",
    ],
    [
      "src/modules/Projects/routes/Project/outlet/PurchaseOrders.tsx",
      "Valores unitarios",
      "Nueva orden de compra",
    ],
    [
      "src/modules/WorkerMonthlyEvaluations/WorkerMonthlyEvaluations.tsx",
      "Plantillas",
      "Nueva evaluación",
    ],
  ];

  for (const [file, secondaryLabel, primaryLabel] of expectations) {
    const source = read(file);
    assert.ok(source.indexOf(secondaryLabel) < source.indexOf(primaryLabel));
  }
});
