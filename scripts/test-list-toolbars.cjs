const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relative) =>
  fs.readFileSync(path.join(root, relative), "utf8");

test("shared administrative list primitives preserve the visual contract", () => {
  const header = read("src/common/list/PageHeader.tsx");
  const toolbar = read("src/common/list/ListToolbar.tsx");
  const search = read("src/common/list/SearchInput.tsx");

  assert.match(header, /sm:flex-row/);
  assert.match(header, /sm:items-center/);
  assert.match(toolbar, /gap-3/);
  assert.match(toolbar, /min-h-10/);
  assert.match(toolbar, /md:flex-row/);
  assert.match(search, /Search/);
  assert.match(search, /X/);
  assert.match(search, /h-10/);
  assert.match(search, /aria-label/);
  assert.match(search, /type="search"/);
});

test("shared list barrel exports every primitive", () => {
  const source = read("src/common/list/index.ts");
  assert.match(source, /PageHeader/);
  assert.match(source, /ListToolbar/);
  assert.match(source, /SearchInput/);
});

