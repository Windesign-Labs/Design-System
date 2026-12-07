import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeLayout, parseModelJson } from "./layout-schema.mjs";
import { convert, parseImage } from "./server.mjs";

const PNG = "data:image/png;base64,iVBORw0KGgo=";
const good = JSON.stringify({ title: "Home", sections: [{ title: "", blocks: [{ type: "stat", title: "Users", value: "42" }] }] });

test("parseImage accepts png/jpeg/webp data URLs only", () => {
  assert.equal(parseImage(PNG).mime, "image/png");
  assert.ok(parseImage("data:image/gif;base64,AAAA").error);
  assert.ok(parseImage("https://example.com/a.png").error);
});

test("parseModelJson strips fences and prose", () => {
  assert.deepEqual(parseModelJson("Sure!\n```json\n{\"a\":1}\n```"), { a: 1 });
  assert.throws(() => parseModelJson("no json here"));
});

test("normalizeLayout drops unknown blocks and caps text", () => {
  const layout = normalizeLayout({ sections: [{ blocks: [{ type: "script", html: "<b>" }, { type: "stat", title: "x".repeat(500), value: "1" }] }] });
  assert.equal(layout.sections[0].blocks.length, 1);
  assert.equal(layout.sections[0].blocks[0].title.length, 60);
  assert.throws(() => normalizeLayout({ sections: [{ blocks: [{ type: "nope" }] }] }));
});

test("convert falls through failing providers to the next", async () => {
  const image = parseImage(PNG);
  const providers = [
    { name: "off", ready: () => false, call: async () => good },
    { name: "broken", ready: () => true, call: async () => { throw new Error("HTTP 429"); } },
    { name: "junk", ready: () => true, call: async () => "not json" },
    { name: "ok", ready: () => true, call: async () => good },
  ];
  const result = await convert(image, providers);
  assert.equal(result.provider, "ok");
  assert.deepEqual(result.tried.map((t) => t.provider), ["broken", "junk"]);
});

test("convert reports when nothing is configured", async () => {
  await assert.rejects(convert(parseImage(PNG), [{ name: "off", ready: () => false }]), /No provider/);
});
