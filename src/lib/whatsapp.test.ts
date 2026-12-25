import assert from "node:assert/strict";
import { test } from "node:test";
import { numeroWhatsApp } from "./whatsapp.ts";

test("acepta el número como lo escriba la persona", () => {
  assert.equal(numeroWhatsApp("300 123 4567"), "573001234567");
  assert.equal(numeroWhatsApp("+57 300-123-4567"), "573001234567");
  assert.equal(numeroWhatsApp("573001234567"), "573001234567");
});

test("sin número, o con uno incompleto, no hay botones", () => {
  assert.equal(numeroWhatsApp(undefined), "");
  assert.equal(numeroWhatsApp(""), "");
  assert.equal(numeroWhatsApp("300 123"), "");
});
