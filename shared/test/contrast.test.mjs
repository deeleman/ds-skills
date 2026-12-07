import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkPairs } from "../scripts/contrast.mjs";

describe("checkPairs", () => {
  it("adds the ratio and passes pairs above their minimum", () => {
    const [result] = checkPairs([{ label: "text.primary", fg: "#1F2328", bg: "#FFFFFF", min: 4.5 }]);
    assert.equal(result.label, "text.primary");
    assert.equal(result.pass, true);
    assert.ok(result.ratio > 15);
  });

  it("fails pairs below their minimum", () => {
    const [result] = checkPairs([{ fg: "#9CA3AF", bg: "#FFFFFF", min: 4.5 }]);
    assert.equal(result.pass, false);
    assert.equal(result.ratio, 2.54);
  });

  it("passes pairs without a minimum", () => {
    assert.equal(checkPairs([{ fg: "#fff", bg: "#fff" }])[0].pass, true);
  });
});
