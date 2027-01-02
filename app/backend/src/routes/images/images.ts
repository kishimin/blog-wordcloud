import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import type { Context } from "hono";
import { env } from "hono/adapter";
import {
	ParamsSchema,
	PublicationPeriodSchema,
	ResponseSchema,
} from "../../../../schemas/images/images";
import type { Env } from "../../../../types/env";

const app = new OpenAPIHono();

export const getWordCloudImage = createRoute({
	method: "get" as const,
	path: "/{entityId}",
	summary: "get wordcloud image",
	description: "entityIdのワードクラウドを取得する",
	request: {
		params: ParamsSchema,
	},
	responses: {
		200: {
			description: "success",
			content: {
				"image/png": {
					schema: ResponseSchema,
				},
			},
		},
		500: {
			description: "Internal Server Error",
			content: {
				"application/json": {
					schema: z.object({
						message: z.string().openapi({
							example: "Internal Server Error",
						}),
					}),
				},
			},
		},
	},
});

export const postWordCloudImage = createRoute({
	method: "post",
	path: "/{entityId}",
	summary: "公開期間を指定してワードクラウドを生成する",
	description:
		"開始日と終了日を含む日本時間の公開日で絞り込みます。どちらも省略できます。",
	request: {
		params: ParamsSchema,
		body: {
			required: true,
			content: { "application/json": { schema: PublicationPeriodSchema } },
		},
	},
	responses: {
		...getWordCloudImage.responses,
		400: { description: "日付または期間が不正です" },
		422: { description: "対象の記事または単語がありません" },
	},
});

app.openapi(getWordCloudImage, (c) =>
	requestImage(c, c.req.valid("param").entityId, { method: "GET" }),
);

app.openapi(postWordCloudImage, (c) =>
	requestImage(c, c.req.valid("param").entityId, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(c.req.valid("json")),
	}),
);

async function requestImage(
	c: Context,
	entityId: string,
	options: RequestInit,
) {
	try {
		const { KOTOGUMO_FAST_API_URL } = env<Env>(c);
		const response = await fetch(
			`${KOTOGUMO_FAST_API_URL}/images/${entityId}`,
			options,
		);

		if (!response.ok) {
			switch (response.status) {
				case 422:
					return c.json({ message: await response.text() }, 422);

				default:
					return c.json({ message: await response.text() }, 500);
			}
		}

		const pngBuffer = await response.arrayBuffer();

		return c.body(pngBuffer, 200, {
			"Content-Type": "image/png",
		});
	} catch {
		return c.json({ message: "外部APIの取得に失敗しました" }, 500);
	}
}

export default app;
