import { z } from "@hono/zod-openapi";

export const ParamsSchema = z.object({
	entityId: z
		.string()
		.min(1, "必須です")
		.regex(/^[1-9][0-9]*$/, "数値です")
		.openapi({
			param: {
				name: "entityId",
				in: "path",
			},
		}),
});

export const PublicationPeriodSchema = z
	.strictObject({
		// The first day of year 1 at midnight JST precedes the supported UTC range.
		from: z.iso
			.date()
			.refine((value) => value > "0001-01-01")
			.optional(),
		to: z.iso
			.date()
			.refine((value) => value >= "0001-01-01")
			.optional(),
	})
	.refine(({ from, to }) => !from || !to || from <= to, {
		path: ["to"],
		message: "終了日は開始日以降の日付を指定してください",
	});

export type PublicationPeriod = z.infer<typeof PublicationPeriodSchema>;

export const ResponseSchema = z
	.file()
	.min(1)
	.mime("image/png")
	.openapi({ type: "string", format: "binary" });

export type GetImageResponse = z.infer<typeof ResponseSchema>;
