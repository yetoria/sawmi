import { describe, expect, it } from "vitest";

import { computeSuhoor } from "@/lib/mawaqit";

describe("mawaqit", () => {
  it("computeSuhoor subtracts margin", () => {
    expect(computeSuhoor("05:30", 10)).toBe("05:20");
    expect(computeSuhoor("00:15", 20)).toBe("23:55");
  });
});
