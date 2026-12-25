To install dependencies:
```sh
bun install
```

To run from `app/backend`:
```sh
bun run dev
```

The development command runs Bun from `app` so it continues to load `app/.env`.

open http://localhost:3000

## Deploy the API Worker

Run these commands from `app/backend` to use `wrangler.jsonc` for `kotogumo-api`.
Check the bundle first, then deploy when ready.

```sh
wrangler deploy --dry-run
wrangler deploy
```

Cloudflare manages `KOTOGUMO_FRONTEND_URL`, `KOTOGUMO_FAST_API_URL` and
`SLOPE_COLLECTOR_FAST_API_URL`. The configuration preserves these variables
and enables public fetches to the collector Worker in the same account.
