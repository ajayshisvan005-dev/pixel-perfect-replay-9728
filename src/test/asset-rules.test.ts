import { describe, expect, it } from "vitest";
import { canSubmitComplaint, parseAssetScan } from "@/lib/asset-rules";

describe("ASSETX asset rules", () => {
  it("reads the asset ID encoded in an ASSETX QR code", () => {
    expect(parseAssetScan("ASSETX:AST-241")).toBe("AST-241");
  });

  it("reads an asset ID from a public asset URL", () => {
    expect(parseAssetScan("https://campus.example/assets/AST-093")).toBe("AST-093");
  });

  it("rejects scanner text that is not an asset reference", () => {
    expect(parseAssetScan("hello world")).toBeNull();
  });

  it("requires authentication before a complaint can be submitted", () => {
    expect(canSubmitComplaint(false, "The projector has no display output.")).toBe(false);
  });

  it("requires a useful complaint description", () => {
    expect(canSubmitComplaint(true, "Too short")).toBe(false);
    expect(canSubmitComplaint(true, "The projector has no display output.")).toBe(true);
  });
});
