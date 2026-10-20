import { describe, expect, it } from "vitest";

import { isDuplicate, priorityScore, seedIssues } from "@/lib/civic-data";

describe("civic rules", () => {
  it("flags an existing report with the same category and locality as a possible duplicate", () => {
    expect(isDuplicate(seedIssues, "Water & Leakage", "Adyar", "")?.locality).toBe("Adyar");
  });
  it("does not flag a different locality as a duplicate", () => {
    expect(isDuplicate(seedIssues, "Water & Leakage", "Perambur", "")).toBeUndefined();
  });
  it("ranks an open manhole above a medium waste report", () => {
    const manhole = seedIssues.find((i) => i.id === "CG-1035");
    const waste = seedIssues.find((i) => i.id === "CG-1040");
    if (!manhole || !waste) throw new Error("Required sample reports are missing");
    expect(priorityScore(manhole)).toBeGreaterThan(priorityScore(waste));
  });
});