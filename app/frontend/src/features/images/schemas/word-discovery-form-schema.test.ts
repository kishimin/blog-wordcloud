import { expect, test } from "vitest";
import { wordDiscoveryFormSchema } from "./word-discovery-form-schema";

test("Sourceが空の時エラーとなる", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: null,
    entityId: 1,
  });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0].message).toBe("選択してください");
});

test("Sourceが整数でない時エラーとなる", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: 1.4,
    entityId: 1,
  });

  expect(result.success).toBe(false);
});

test("Entityが空の時エラーとなる", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: 1,
    entityId: null,
  });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0].message).toBe("選択してください");
});

test("Entityが整数でない時エラーとなる", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: 1,
    entityId: 1.4,
  });

  expect(result.success).toBe(false);
});
