import { expect, it } from "vitest";
import en from "../../messages/en.json";
import fa from "../../messages/fa.json";
import { direction } from "./locales";
it("sets each writing direction", () => {
  expect(direction("fa")).toBe("rtl");
  expect(direction("en")).toBe("ltr");
});
it("keeps translations in sync", () => {
  expect(Object.keys(fa.Home).sort()).toEqual(Object.keys(en.Home).sort());
});
