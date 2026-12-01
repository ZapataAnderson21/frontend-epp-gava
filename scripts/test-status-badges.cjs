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
