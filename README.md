# XRAY Wiki documentation

Public URL: https://wiki.xraynetwork.io/

This independent Rspress app uses the SPECTRE docs structure, theme, and animated hero (`src/theme`, shared with
the other XRAY wikis, such as `xray-mini-app-graph/wiki`; keep it identical to them).
The home page groups the wiki into section blocks: our services (product wikis, ecosystem, developers), mini apps
(build, Cardano, DeFi/governance/AI), and the general pages. The wiki's own pages (tokenomics, metrics, roadmap,
updates, ecosystem, developer and legal pages, and the Mini Apps overview at `/mini-apps/`) keep their original paths.

## Pages and data

- `rspress.config.ts` lists the sidebar sections (General, Ecosystem, Developers, Legal).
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

Development and preview use port 10005. The `wiki-xray-network-docs` Worker serves `build`
through the fallback `wiki.xraynetwork.io/*` route. Rspress builds with base `/`; Wrangler uploads
`build/` so requests keep that prefix. The build does not deploy.

## Wiki directory

Every project wiki has its own Rspress build, lockfile, and Wrangler Worker. The directory
links use full URLs so navigation loads each destination app with its own router.

| Project | Path |
| --- | --- |
| XRAY JS | `/js/` |
| XRAY Cardano Lib | `/cardano-lib/` |
| XRAY App | `/app/` |
| XRAY Design | `/design/` |
| SPECTRE | `/spectre/` |
| Mini Apps overview | `/mini-apps/` |
| Graph | `/mini-apps/graph/` |
| Builder | `/mini-apps/builder/` |
| Cardano Wallet | `/mini-apps/cardano-wallet/` |
| Cardano Assets | `/mini-apps/cardano-assets/` |
| Cardano Transactions | `/mini-apps/cardano-transactions/` |
| Stake | `/mini-apps/stake/` |
| AI | `/mini-apps/ai/` |
| Cardano Explorer | `/mini-apps/cardano-explorer/` |
| Governance | `/mini-apps/governance/` |
| Launchpad | `/mini-apps/launchpad/` |
| Minterr | `/mini-apps/minterr/` |
| Swap | `/mini-apps/swap/` |

Cloudflare routes each project prefix to its own Worker; the root Worker owns `/` and
the `/mini-apps/` overview. Deploy each project Worker for its cards to resolve in production.
