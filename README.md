# XRAY Wiki documentation

Public URL: https://wiki.xraynetwork.io/

This independent Rspress app uses the SPECTRE docs structure, theme, and animated hero (`src/theme`, shared with
the other XRAY wikis, such as `xray-mini-app-graph/wiki`; keep it identical to them).
The home page and sidebar list XRAY/App, XRAY/Vault, XRAY/ID and XRAY/Token under `/products/`.
The Mini Apps section includes an overview, a registry directory and two short introductions at
`/xray-graph` and `/xray-stake`. The network pages, including Tokenomics, stay at the top level.
Developer tools and APIs live under `/developers/`.

## Pages and data

- `rspress.config.ts` lists the sidebar sections (XRAY/Network, Products, Mini Apps, Blockchains, Developers, Legal).
- The English pages adapt the content of `../homepage/packages/frontend/app` to the wiki. Explanations and headings
  are static MDX. Data comes from the same public APIs as the homepage, with no sibling checkout required to build.
- React views in `src/components` share browser requests by URL for each page load. Failed requests can be retried.
  Stage 1 charts load when visible. The participant table downloads its dataset on first expansion and searches,
  sorts and paginates locally. Styles live in `src/components/wiki.css`.
- `https://stats.xraynetwork.io/api` supplies the roadmap, token, funds and payouts, Stage 1 participants and histories,
  prices, Cardano network and pool statistics, and development activity. Timestamped datasets show the UTC update
  time and indicate when the API reports stale data.
- The staking and network tabs use the same seven networks as the mini app directory. Only Cardano has live pool
  and network data. USD figures use the latest `/prices` quote. The info buttons show the ADA quantities, and the
  historical ISPO values use that same quote for a present-day comparison.
- `https://graph.xray.app/output/api/data/stats` provides the last 24 hours and the daily history with a date range.
  Its `/lifetime` endpoint supplies totals. The mini app registry supplies activity and listings by blockchain.
- MDX pages must not use side-effect imports (`import "x.css"`): Rspress 2.0.21 fails to index them.

Run commands from this directory, independently of the product workspace:

```sh
npm install --workspaces=false
npm run dev --workspaces=false
npm run typecheck --workspaces=false
npm run build --workspaces=false
npm run deploy --workspaces=false
```

Development and preview use port 10006. The `wiki-xray-network-docs` Worker serves `build`
through the fallback `wiki.xraynetwork.io/*` route. Rspress builds with base `/`; Wrangler uploads
`build/` so requests keep that prefix. The build does not deploy.

## Wiki directory

Every project wiki has its own Rspress build, lockfile, and Wrangler Worker. The directory
links use full URLs so navigation loads each destination app with its own router.

| Project | Path | Worker |
| --- | --- | --- |
| XRAY/Network (this wiki) | `/` | `wiki-xray-network-docs` |
| XRAY/App | `/xray-app/` | `wiki-xray-app-docs` |
| XRAY/Libs | `/xray-libs/` | `wiki-xray-libs-docs` |
| XRAY/Design | `/design/` | `wiki-xray-design-docs` |
| XRAY/Spectre | `/spectre/` | `wiki-xray-spectre-docs` |
| Brand | `/brand/` | `wiki-xray-brand-docs` |
| Incidents | `/incidents/` | `incidents-prod` |
| AI | `/mini-apps/xray-ai/` | `wiki-xray-mini-app-ai-docs` |
| Builder | `/mini-apps/xray-builder/` | `wiki-xray-mini-app-builder-docs` |
| Cardano Assets | `/mini-apps/xray-cardano-assets/` | `wiki-xray-mini-app-cardano-assets-docs` |
| Cardano Explorer | `/mini-apps/xray-cardano-explorer/` | `wiki-xray-mini-app-cardano-explorer-docs` |
| Cardano Transactions | `/mini-apps/xray-cardano-transactions/` | `wiki-xray-mini-app-cardano-transactions-docs` |
| Cardano Wallet | `/mini-apps/xray-cardano-wallet/` | `wiki-xray-mini-app-cardano-wallet-docs` |
| Governance | `/mini-apps/xray-governance/` | `wiki-xray-mini-app-governance-docs` |
| Graph | `/mini-apps/xray-graph/` | `wiki-xray-mini-app-graph-docs` |
| Launchpad | `/mini-apps/xray-launchpad/` | `wiki-xray-mini-app-launchpad-docs` |
| Minterr | `/mini-apps/xray-minterr/` | `wiki-xray-mini-app-minterr-docs` |
| Stake | `/mini-apps/xray-stake/` | `wiki-xray-mini-app-stake-docs` |
| Swap | `/mini-apps/xray-swap/` | `wiki-xray-mini-app-swap-docs` |

Workers are named `wiki-xray-<project>-docs` after their repository.

## Mini app directory and routing

`src/components/MiniApps.tsx` fetches the published catalog from
`https://mini-app-registry.xray.app/api/v1/mini-apps` after render. Every entry links to
`/mini-apps/{namespace}-{id}/` for documentation and `https://xray.app/{namespace}/{id}` to open the app.
The table above documents deployments only. The directory needs no per-app configuration or availability check.

The network Worker serves `/mini-apps/`, `/mini-apps/list` and the Wiki mini app’s guide at
`/mini-apps/xray-wiki/`. A project Worker owns the exact and wildcard routes for its own prefix,
for example `/mini-apps/xray-graph` and `/mini-apps/xray-graph/*`. Its Rspress base and output
directory must match that prefix. Use full page loads between wikis so the destination router starts.

Publish the updated project Workers before the main wiki and homepage. Once the old Worker routes
are released, `src/pages/public/_redirects` forwards old bookmarks to the new paths.
