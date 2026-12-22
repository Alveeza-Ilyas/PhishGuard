import { describe, it, expect } from "vitest";
import { riskLevel, LEVEL_STYLE } from "../utils";
describe("riskLevel", () => {
  it("matches backend thresholds", () => {
    expect(riskLevel(0)).toBe("safe"); expect(riskLevel(34)).toBe("safe");
    expect(riskLevel(35)).toBe("suspicious"); expect(riskLevel(69)).toBe("suspicious");
    expect(riskLevel(70)).toBe("phishing"); expect(riskLevel(100)).toBe("phishing");
  });
  it("has a style for each level", () => { for (const k of ["safe", "suspicious", "phishing"]) expect(LEVEL_STYLE[k].label).toBeTruthy(); });
});
