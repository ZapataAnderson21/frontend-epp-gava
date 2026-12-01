const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

const pages = [
  ["src/modules/Clients/Clients.tsx", "Añadir cliente"],
  ["src/modules/Suppliers/Suppliers.tsx", "Añadir proveedor"],
  ["src/modules/Users/Users.tsx", "Añadir usuario"],
  ["src/modules/Workers/Workers.tsx", "Añadir trabajador"],
  ["src/modules/Resources/Resources.tsx", "Añadir recurso"],
  ["src/modules/Projects/routes/Projects/Projects.tsx", "Añadir proyecto"],
];

test("core directory pages use the shared header and specific creation labels", () => {
  for (const [file, label] of pages) {
    const source = read(file);
    assert.match(source, /PageHeader/);
    assert.match(source, new RegExp(label));
    assert.doesNotMatch(source, /HeaderPanel/);
  }
});

test("core directory tables use shared search and toolbar primitives", () => {
  for (const file of [
    "src/modules/Clients/ClientTable.tsx",
    "src/modules/Suppliers/SupplierTable.tsx",
    "src/modules/Users/UserTable.tsx",
    "src/modules/Workers/WorkerTable.tsx",
    "src/modules/Resources/ResourceTable.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /SearchInput/);
    assert.match(source, /ListToolbar/);
  }
});

test("project search is sent through the paginated server query", () => {
  const page = read("src/modules/Projects/routes/Projects/Projects.tsx");
  const table = read(
    "src/modules/Projects/routes/Projects/components/ProjectTable.tsx",
  );
  assert.match(page, /Buscar por nombre, código, descripción o ubicación/);
  assert.match(page, /Limpiar filtros/);
  assert.match(table, /search: debouncedSearch/);
});

test("project filters place their labels above the controls", () => {
  const source = read("src/modules/Projects/routes/Projects/Projects.tsx");
  assert.equal(
    source.match(/className="flex flex-col gap-1 text-xs text-gray-700"/g)
      ?.length,
    2,
  );
});

test("inventory catalog surfaces reuse the shared responsive pattern", () => {
  for (const file of [
    "src/modules/Elements/CatalogAreaPage.tsx",
    "src/modules/Elements/Elements.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /PageHeader/);
    assert.match(source, /ListToolbar/);
    assert.match(source, /SearchInput/);
    assert.doesNotMatch(source, /HeaderPanel/);
  }
});
