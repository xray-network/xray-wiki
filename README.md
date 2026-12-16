# XRAY Wiki documentation

Public URL: https://wiki.xraynetwork.io/

This independent Rspress app uses the SPECTRE docs structure, theme, and animated hero (`src/theme`, shared with
the other XRAY wikis, such as `xray-mini-app-graph/wiki`; keep it identical to them).
The home page is the hero, then one section per category (General with Tokenomics, Services with XRAY/App and its mini apps, XRAY/Token, XRAY/Vault and XRAY/ID,
Blockchains, Developers) as ruled card grids; their content is `src/components/Home.tsx`. The sidebar
(`rspress.config.ts`) follows the homepage's menu (`../homepage`): XRAY/Network (with Tokenomics), then Services (with XRAY/Token),
Blockchains, Developers and Legal. Pages other than the legal ones are empty stubs, to be filled in. XRAY/Network's pages, Tokenomics included, sit at the
top level; XRAY/Token's, Blockchains' and Developers' under their own paths (`/xray-token/`, `/blockchains/`,
`/developers/`). XRAY/App's pages (`/xray-app/`) are the XRAY/App wiki's (`../xray-app/wiki`), linked with a full page load;
`src/pages/public/_redirects` sends moved addresses on.

## Pages and data

- `rspress.config.ts` lists the sidebar sections (General, Developers, Legal).
- `src/components` holds the data views (plain React, no UI kit) and `wiki.css`, loaded on every page through
  `globalStyles`. Views fetch in the browser after render, show a retry when a source is down, and load charts and
  lists in tabs only when the tab opens. The Stage 1 participant list loads whole and is searched, sorted and paged in the browser.
- Data sources (`src/components/data.ts`): the XRAY/Stats API (`https://stats.xraynetwork.io/api`, from
  `xray-network/homepage` `packages/stats-backend`) for the token, the funds and their payouts, pools, prices and
  Stage 1 (summary, participants, ISPO and staking histories), all under `/funds`; XRAY/Graph
  (`https://graph.xray.app/output/stats/*`) for service counters, server health and funding; and the roadmap and
  latest updates from the `xray-network/projects-map` repository. The response types in `types.ts` mirror the
  `@xray-network/homepage-stats-backend-client` schemas.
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
| AI | `/mini-apps/ai/` | `wiki-xray-mini-app-ai-docs` |
| Builder | `/mini-apps/builder/` | `wiki-xray-mini-app-builder-docs` |
| Cardano Assets | `/mini-apps/cardano-assets/` | `wiki-xray-mini-app-cardano-assets-docs` |
| Cardano Explorer | `/mini-apps/cardano-explorer/` | `wiki-xray-mini-app-cardano-explorer-docs` |
| Cardano Transactions | `/mini-apps/cardano-transactions/` | `wiki-xray-mini-app-cardano-transactions-docs` |
| Cardano Wallet | `/mini-apps/cardano-wallet/` | `wiki-xray-mini-app-cardano-wallet-docs` |
| Governance | `/mini-apps/governance/` | `wiki-xray-mini-app-governance-docs` |
| Graph | `/mini-apps/graph/` | `wiki-xray-mini-app-graph-docs` |
| Launchpad | `/mini-apps/launchpad/` | `wiki-xray-mini-app-launchpad-docs` |
| Minterr | `/mini-apps/minterr/` | `wiki-xray-mini-app-minterr-docs` |
| Stake | `/mini-apps/stake/` | `wiki-xray-mini-app-stake-docs` |
| Swap | `/mini-apps/swap/` | `wiki-xray-mini-app-swap-docs` |

Workers are named `wiki-xray-<project>-docs` after their repository.

Cloudflare routes each project prefix to its own Worker; the root Worker owns `/` and has no page under `/mini-apps/`:
every `/mini-apps/*` address belongs to the mini app Workers (no Worker serves `/mini-apps/` itself), and this wiki links there with a
full page load. Deploy each project Worker for its links to resolve in production.
