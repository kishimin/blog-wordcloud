import { expect, test } from "vitest";
import { wordDiscoveryFormSchema } from "./word-discovery-form-schema";

test("Sourceが文字列以外の時エラーとなる", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: null,
    entityId: "1",
  });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0].message).toBe("選択してください");
});

test("Sourceが空の時エラーとなる", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: "",
    entityId: "1",
  });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0].message).toBe("選択してください");
});

test("Entityが文字列以外の時エラーとなる", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: "1",
    entityId: null,
  });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0].message).toBe("選択してください");
});

test("Entityが空の時エラーとなる", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: "1",
    entityId: "",
  });

  expect(result.success).toBe(false);
  expect(result.error?.issues[0].message).toBe("選択してください");
});
