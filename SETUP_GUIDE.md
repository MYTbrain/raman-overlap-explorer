# Raman Mode Explorer setup

## Requirements

- Node.js `22.16.0` (also recorded in `.node-version`)
- pnpm `10.18.1`
- Git

## Install and run

From the repository root:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Vite prints the local URL, normally `http://localhost:3000`. If that port is occupied it selects the next available port.

## Verify a change

```bash
pnpm check
pnpm test
pnpm build
pnpm preview
```

`pnpm build` produces the complete static release in `dist/public`. `pnpm preview` serves that built directory for a production smoke test; use `pnpm dev` during normal development.

## Repository layout

```text
client/
  index.html          Vite document shell
  public/             Static deployment files
  src/                React application, scientific corpus, and tests
docs/                 Scientific and deployment documentation
shared/               Shared TypeScript modules
vite.config.ts        Local and production static-build configuration
wrangler.jsonc        Cloudflare Pages output configuration
```

The application is client-only. Do not add secrets to browser code or to `VITE_` environment variables, because Vite embeds those values in the public bundle.

## Deployment

Use the versioned [Cloudflare Pages deployment runbook](docs/cloudflare-pages-deployment.md). Its authoritative build settings are:

- Build command: `pnpm build`
- Output directory: `dist/public`
- Root directory: `/`

## Common issues

- **Install drift:** confirm `node --version` and `pnpm --version`, then run `pnpm install --frozen-lockfile` again.
- **Port conflict:** pass an explicit alternate port, for example `pnpm dev -- --port 3001`.
- **Type error:** run `pnpm check` and fix the first reported source location.
- **Stale preview:** stop the preview process, rerun `pnpm build`, then start `pnpm preview` again.
