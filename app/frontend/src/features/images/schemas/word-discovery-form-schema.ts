import { z } from "zod";

export const wordDiscoveryFormSchema = z.object({
  sourceId: z.string({ error: "選択してください" }).min(1, "選択してください"),
  entityId: z.string({ error: "選択してください" }).min(1, "選択してください"),
});
