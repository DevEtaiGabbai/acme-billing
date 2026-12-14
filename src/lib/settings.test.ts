import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SETTINGS, loadSettings, SETTINGS_KEY } from "./settings";

afterEach(() => vi.unstubAllGlobals());

describe("loadSettings", () => {
  it("loads the saved company and supplies missing defaults", () => {
    const getItem = vi.fn().mockReturnValue(JSON.stringify({ company: "Example Ltd" }));
    vi.stubGlobal("localStorage", { getItem });
    expect(loadSettings()).toEqual({ ...DEFAULT_SETTINGS, company: "Example Ltd" });
    expect(getItem).toHaveBeenCalledWith(SETTINGS_KEY);
  });

  it.each([null, "not json", "null", "[]", '{"company":42}'])(
    "uses defaults for missing or invalid settings (%s)",
    (stored) => {
      vi.stubGlobal("localStorage", { getItem: () => stored });
      expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
    },
  );

  it("uses defaults when storage is unavailable", () => {
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("unavailable"); } });
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });
});
