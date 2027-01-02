import { z } from "zod";

export const wordDiscoveryFormSchema = z
  .object({
    sourceId: z
      .string({ error: "選択してください" })
      .min(1, "選択してください"),
    entityId: z
      .string({ error: "選択してください" })
      .min(1, "選択してください"),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
  })
  .refine(({ from, to }) => !from || !to || from <= to, {
    path: ["to"],
    message: "終了日は開始日以降の日付を指定してください",
  });
