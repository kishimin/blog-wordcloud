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

test("開始日と終了日が同じならその1日を指定できる", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: "1",
    entityId: "8",
    from: "2026-01-01",
    to: "2026-01-01",
  });
  expect(result.success).toBe(true);
});

test("終了日が開始日より前なら終了日にエラーが表示される", () => {
  const result = wordDiscoveryFormSchema.safeParse({
    sourceId: "1",
    entityId: "8",
    from: "2026-02-01",
    to: "2026-01-31",
  });
  expect(result.error?.issues[0].path).toEqual(["to"]);
});
