import { z } from "zod";

export const wordDiscoveryFormSchema = z.object({
  sourceId: z.int({ error: "選択してください" }),
  entityId: z.int({ error: "選択してください" }),
});
