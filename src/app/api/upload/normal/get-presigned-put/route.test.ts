import { expect, it, vi } from "vitest";
import { POST } from "./route";

vi.mock("@/const/convert", () => ({ ActualFileSizeLimit: 100 }));
vi.mock("@/const/env", () => ({
  S3_NORMAL_BUCKET: "test",
  S3_NORMAL_PUBLIC_BASE_URL: "https://example.test",
  S3_NORMAL_ENDPOINT: "https://s3.example.test",
  S3_NORMAL_ACCESS_KEY: "test",
  S3_NORMAL_SECRET_KEY: "test",
}));
vi.mock("@/lib/iron-session", () => ({
  getSession: async () => ({ fileId: "test" }),
}));

it("signs the pending upload tag as a required PUT header", async () => {
  const checksumSha256 = `${"A".repeat(43)}=`;
  const response = await POST(
    new Request("https://example.test/upload", {
      method: "POST",
      body: JSON.stringify({
        fileId: "test",
        contentLength: 4,
        checksumSha256,
      }),
    }),
  );
  const { data } = await response.json();
  const params = new URL(data.url).searchParams;
  expect(params.get("X-Amz-SignedHeaders")?.split(";")).toContain(
    "x-amz-tagging",
  );
  expect(params.has("x-amz-tagging")).toBe(false);
  expect(params.get("x-amz-checksum-sha256")).toBe(checksumSha256);
});
