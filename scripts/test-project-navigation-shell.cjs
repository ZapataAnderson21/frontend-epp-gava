const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("admin tab navigation does not restart blocking permission verification", () => {
  const source = read("src/permissions/AccessProvider.tsx");

  assert.match(source, /const isAdminRoute = pathname\.startsWith\("\/admin"\)/);
  assert.match(source, /\[isAdminRoute, revision\]/);
  assert.doesNotMatch(source, /\[pathname, revision\]/);
  assert.doesNotMatch(source, /verifiedPath/);
});

test("project header keeps only the return action", () => {
  const source = read(
    "src/modules/Projects/routes/Project/sections/HeaderActions.tsx",
  );

  assert.match(source, /<ReturnButton/);
  assert.doesNotMatch(source, /Finalizar|handleFinishProject|projectApi|inventoryApi/);
});

test("return action uses the neutral secondary palette", () => {
  const source = read("src/common/button/ReturnButton.tsx");

  assert.match(source, /bgColor="#475569"/);
  assert.match(source, /bgHoverColor="#334155"/);
  assert.doesNotMatch(source, /oklch\(/);
});
