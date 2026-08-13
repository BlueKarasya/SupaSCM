import { describe, expect, it } from "vitest";
import { appShell } from "../../src/app-shell";

describe("app shell", () => {
  it("exposes the procurement planning navigation", () => {
    expect(appShell.navigation.map((item) => item.label)).toContain("대시보드");
    expect(appShell.navigation.map((item) => item.label)).toContain("발주계획");
  });
});
