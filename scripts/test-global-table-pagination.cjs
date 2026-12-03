const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("canonical Table exposes controlled variants and query states", () => {
  const source = read("src/common/table/Table.tsx");
  for (const variant of ["list", "compact", "editable-grid", "document"]) {
    assert.match(source, new RegExp(`[\"']${variant}[\"']`));
  }
  assert.match(source, /paginationMode/);
  assert.match(source, /emptyMessage/);
  assert.match(source, /error/);
  assert.match(source, /LoadingSkeletonTable/);
  assert.match(source, /rounded-xl/);
  assert.match(source, /slate-200/);
  assert.match(source, /slate-50/);
});

test("shared pagination offers the global page-size options", () => {
  const source = read("src/common/table/Pagination.tsx");
  const constants = read("src/common/table/pagination.constants.ts");
  assert.match(source, /PAGE_SIZE_OPTIONS/);
  assert.match(constants, /10,\s*25,\s*50,\s*100/);
  assert.match(source, /registros/);
});

test("priority server lists use the canonical Table", () => {
  const talks = read("src/modules/SSOMA/SsomaTalks.tsx");
  const staff = read("src/modules/StaffPayrolls/StaffPeople.tsx");
  for (const source of [talks, staff]) {
    assert.match(source, /<Table/);
    assert.match(source, /paginationMode="server"/);
    assert.match(source, /onPageSizeChange/);
  }
});

test("document expirations uses server metadata and the canonical Table", () => {
  const source = read(
    "src/modules/DocumentExpirations/DocumentExpirations.tsx",
  );
  assert.doesNotMatch(source, /limit:\s*[\"']200[\"']/);
  assert.match(source, /usePaginatedFetch/);
  assert.match(source, /<Table/);
  assert.match(source, /pagination=/);
  assert.match(source, /onPageChange=/);
});
