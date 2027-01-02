import { expect, test } from "bun:test";
import app from "../..";

const postImage = (period: Record<string, unknown>, entityId = 8) =>
	app.request(`/images/${entityId}`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(period),
	});

test("POST /images/:entityId は指定された期間だけを画像生成APIに渡し、PNGを返す", async () => {
	const requests: unknown[] = [];
	const png = new Uint8Array([137, 80, 78, 71]);
	using server = Bun.serve({
		port: 0,
		hostname: "127.0.0.1",
		async fetch(request) {
			if (request.url.endsWith("/images/99")) {
				return new Response("No articles", { status: 422 });
			}
			const body: unknown =
				request.method === "POST" ? await request.json() : undefined;
			requests.push({
				method: request.method,
				url: request.url,
				body,
			});
			return new Response(png, { headers: { "Content-Type": "image/png" } });
		},
	});
	const previous = process.env.KOTOGUMO_FAST_API_URL;
	process.env.KOTOGUMO_FAST_API_URL = server.url.origin;
	try {
		for (const period of [
			{},
			{ from: "2026-01-01" },
			{ to: "2026-01-31" },
			{ from: "2026-01-01", to: "2026-01-31" },
			{ from: "2026-01-01", to: "2026-01-01" },
		]) {
			const response = await postImage(period);
			expect(response.status).toBe(200);
			expect(response.headers.get("content-type")).toBe("image/png");
			expect(new Uint8Array(await response.arrayBuffer())).toEqual(png);
			expect(requests.shift()).toEqual({
				method: "POST",
				url: `${server.url.origin}/images/8`,
				body: period,
			});
		}
		const all = await app.request("/images/8");
		expect(all.status).toBe(200);
		expect(requests.shift()).toEqual({
			method: "GET",
			url: `${server.url.origin}/images/8`,
			body: undefined,
		});

		const empty = await postImage({ from: "2099-01-01" }, 99);
		expect(empty.status).toBe(422);
	} finally {
		if (previous === undefined) delete process.env.KOTOGUMO_FAST_API_URL;
		else process.env.KOTOGUMO_FAST_API_URL = previous;
	}
});

test.each([
	{ from: "2026-02-29" },
	{ to: "2026-01-01", from: "2026-01-02" },
	{ from: "0001-01-01" },
	{ start: "2026-01-01" },
])("不正な期間 %j は400を返す", async (period) => {
	expect((await postImage(period)).status).toBe(400);
});
