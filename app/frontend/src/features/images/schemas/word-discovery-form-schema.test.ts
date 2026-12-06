import { expect, test } from "vitest";
import { wordDiscoveryFormSchema } from "./word-discovery-form-schema";

test("Sourceがnullの時エラーとなる", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: null,
    entityId: "1",
  });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0].message).toBe("選択してください");
});

test("Entityがnullの時エラーとなる", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: "1",
    entityId: null,
  });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0].message).toBe("選択してください");
});
