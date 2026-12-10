# Blank Portfolio

A blank HTML page served by Bun and deployable to Cloudflare Workers.

## Development

```sh
bun run dev
```

## Build

```sh
bun run build
```

## Cloudflare Workers

The Wrangler configuration keeps the existing domains and deploy settings.
Wrangler runs through `bunx`, so it is not a project dependency.

```sh
bun run preview:cloudflare
bun run deploy:dry-run
bun run deploy
```
