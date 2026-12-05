import * as z from "zod";
import type { wordDiscoveryFormSchema } from "../schemas/word-discovery-form-schema";

export type WordDiscoveryFormValues = z.infer<typeof wordDiscoveryFormSchema>;
