import { describe, expect, it } from "vitest";

import plugin, { rules } from "./plugin.js";

const expectedRuleNames = [
  "no-chained-type-assertions",
  "no-conditional-empty-object-spread",
  "no-known-value-widening",
  "no-object-parameters",
  "no-runtime-typeof",
  "no-shape-in-symbol-names",
  "no-unknown-parameters",
  "no-unknown-type-aliases",
  "no-unsafe-dictionary-type",
  "no-widen-then-assert",
] as const;

describe("eslint-plugin-anti-slop", () => {
  it("exports every anti-slop rule", () => {
    expect(Object.keys(rules).sort()).toEqual([...expectedRuleNames].sort());
    expect(plugin.rules).toBe(rules);
  });

  it("exposes plugin metadata for ESLint 10", () => {
    expect(plugin.meta).toMatchObject({
      name: "eslint-plugin-anti-slop",
      namespace: "anti-slop",
    });
  });

  it("provides a recommended flat config that enables every rule", () => {
    const recommended = plugin.configs.recommended;
    expect(Array.isArray(recommended)).toBe(true);
    const [config] = recommended as [{ rules: Record<string, string> }];
    expect(config.rules).toEqual(
      Object.fromEntries(expectedRuleNames.map((name) => [`anti-slop/${name}`, "error"])),
    );
  });
});
