import { describe, it, expect } from "vitest";
import { validateImage, imagePath, MAX_IMAGE_BYTES } from "./upload";
import { assetUrl } from "./utils";
describe("upload de imagens", () => {
  it("aceita PNG, JPG e WebP", () => { for (const t of ["image/png", "image/jpeg", "image/webp"]) expect(validateImage({ type: t, size: 1000 })).toBeNull(); });
  it("rejeita SVG, GIF e PDF", () => { for (const t of ["image/svg+xml", "image/gif", "application/pdf"]) expect(validateImage({ type: t, size: 1000 })).not.toBeNull(); });
  it("limite de 2 MB", () => { expect(validateImage({ type: "image/png", size: MAX_IMAGE_BYTES })).toBeNull(); expect(validateImage({ type: "image/png", size: MAX_IMAGE_BYTES + 1 })).toMatch(/2 MB/); expect(validateImage({ type: "image/png", size: 0 })).toMatch(/vazio/); });
  it("caminho começa pela organização", () => expect(imagePath("org1", "teams", "abc", "image/jpeg")).toBe("org1/teams/abc.jpg"));
  it("assetUrl só aceita o bucket de assets do projeto", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://x.supabase.co";
    expect(assetUrl("https://x.supabase.co/storage/v1/object/public/assets/o/teams/a.png")).not.toBeNull();
    expect(assetUrl("https://evil.com/a.png")).toBeNull(); expect(assetUrl("javascript:alert(1)")).toBeNull(); expect(assetUrl(null)).toBeNull();
    expect(assetUrl("https://x.supabase.co/storage/v1/object/public/documents/o/doc.pdf")).toBeNull();
  });
});
