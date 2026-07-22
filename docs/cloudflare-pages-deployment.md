# Cloudflare Pages deployment

The Raman Mode Explorer is a client-only React application. Its production artifact is the static directory `dist/public`; no Node server, Pages Function, runtime binding, or application secret is required.

## Local release check

Use Node.js `22.16.0` and pnpm `10.18.1` from the repository root:

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
pnpm preview
```

`pnpm preview` serves the already-built artifact for a local production smoke test. It is not the development server and is not a deployment mechanism.

The build must create `dist/public/index.html`, hashed assets under `dist/public/assets`, and the copied `dist/public/_headers` policy. The repository intentionally has no top-level `404.html`: Cloudflare Pages then applies its native single-page-app fallback for navigation routes.

## Git-integrated Pages project

In **Workers & Pages > Create > Pages > Connect to Git**, select this repository and set:

| Setting                | Value                                                 |
| ---------------------- | ----------------------------------------------------- |
| Production branch      | `main` (or the repository's protected release branch) |
| Root directory         | `/`                                                   |
| Build command          | `pnpm build`                                          |
| Build output directory | `dist/public`                                         |
| Node.js version        | `22.16.0`                                             |
| pnpm version           | `10.18.1`                                             |

Set `NODE_VERSION=22.16.0` and `PNPM_VERSION=10.18.1` in both the Preview and Production build environments. The checked-in `.node-version` and `packageManager` entry provide the same pins for local tooling, but explicit Pages variables keep the build image deterministic.

There are currently no application environment variables. If a future browser feature uses a Vite variable, its name must start with `VITE_`; its value is embedded in public JavaScript at build time and therefore must never contain a secret. Keep preview and production values separate in **Settings > Environment variables**. Cloudflare also injects build metadata such as `CF_PAGES_BRANCH`, `CF_PAGES_COMMIT_SHA`, and `CF_PAGES_URL`.

The checked-in `wrangler.jsonc` mirrors the static output path for direct uploads and local Pages emulation. Git integration remains the normal release path. An authorized emergency direct upload can be made after the release check with:

```bash
pnpm dlx wrangler@latest pages deploy dist/public --project-name raman-mode-explorer --branch <branch>
```

Do not add Pages Functions unless a future requirement genuinely needs server-side behavior; doing so changes routing and environment-variable semantics.

## Preview behavior

Every non-production branch or pull request receives an immutable hash URL and a moving branch alias under `*.pages.dev`. A preview does not update the production `pages.dev` address or any custom domain. Preview URLs are public by default, so enable a Pages Access policy before previewing restricted data. Cloudflare adds `X-Robots-Tag: noindex` to preview responses by default.

Before promoting a release, verify the preset selector, deep-link navigation, exports, refresh behavior, console, and mobile layout on the branch alias. Promote by merging to the configured production branch; do not repoint a custom domain to an individual preview URL.

## Custom-domain migration

1. Finish and smoke-test the production deployment at `raman-mode-explorer.pages.dev` before changing DNS. Keep the previous host available as the rollback target.
2. Lower the existing record's TTL ahead of the maintenance window if the current DNS provider permits it.
3. In **Workers & Pages > Raman Mode Explorer > Custom domains**, choose **Set up a domain** and associate the exact hostname before manually creating or changing a CNAME. A CNAME alone, without the Pages association, can fail with a 522 response.
4. For a subdomain, change its CNAME to `raman-mode-explorer.pages.dev` when prompted. If the zone is already on Cloudflare, Pages can create the record. An apex domain must be a zone in the same Cloudflare account and use Cloudflare nameservers.
5. Wait until Pages reports the domain active and its certificate is valid. Test the root, a client-side route followed by a hard refresh, static assets, downloads, and security headers from multiple networks.
6. Retire the prior host only after the monitoring window. If needed, roll back by restoring the previous DNS target and selecting the prior Pages deployment. Avoid moving an active Pages DNS record away and immediately back; Cloudflare documents a reactivation interval that can produce errors.
7. After the cutover is stable, optionally redirect the production `pages.dev` hostname to the canonical custom domain with a Cloudflare Bulk Redirect. Preview hostnames should remain available to the release team.

Avoid custom cache rules during migration. Pages already manages static-asset caching, and an inherited `Cache Everything` rule can serve stale application bundles.

## Source of truth

Configuration was checked against the official Cloudflare Pages documentation on 2026-07-22:

- [Build configuration and injected variables](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- [Build image and tool version pins](https://developers.cloudflare.com/pages/configuration/build-image/)
- [Wrangler configuration for Pages](https://developers.cloudflare.com/pages/functions/wrangler-configuration/)
- [SPA routing and caching behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- [Preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/)
- [Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
