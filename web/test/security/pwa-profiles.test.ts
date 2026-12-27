import assert from "node:assert/strict";
import { test } from "node:test";
import { profiles, profileVariant } from "../../src/shared/profiles";

test("o consumidor tem três perfis e o empregador sempre usa seu próprio tema", () => {
  assert.deepEqual(profiles.map(({ role }) => role), ["EMPREGADOR", "DIARISTA", "MONTADOR"]);
  for (const gender of [null, undefined, "FEMININO", "MASCULINO"] as const) {
    assert.equal(profileVariant("EMPREGADOR", gender), "employer");
  }
});

for (const role of ["DIARISTA", "MONTADOR"] as const) {
  test(`${role} mantém as variantes de apresentação do aplicativo`, () => {
    assert.equal(profileVariant(role, "FEMININO"), "female");
    assert.equal(profileVariant(role, "MASCULINO"), "male");
    assert.equal(profileVariant(role, null), "neutral");
    assert.equal(profileVariant(role), "neutral");
  });
}
