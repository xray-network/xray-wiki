import { CardanoValue, PriceSource, useAdaPrice } from "./CardanoValue"
import { WikiTabs } from "./WikiTabs"
import { networks } from "./networks"
import { Chart } from "./Chart"
import { Dataset, Source } from "./Dataset"
import { GRAPH_API, REGISTRY, STATS_API, useRemote } from "./data"
import { bytes, commas, compact, day, decimal, percent, truncate, usd } from "./format"
import type {
  Cached,
  Cardano,
  Development,
  GraphLifetime,
  GraphWindow,
  PoolEpoch,
  StatsPools,
  StatsToken,
} from "./types"
import { Copyable, RemoteState, Stats, Table, type Column } from "./ui"

const poolsPath = "/blockchains/cardano/staking"
const graphStats = GRAPH_API + "/stats"

export function HomeFacts() {
  const token = useRemote<Cached<StatsToken>>(STATS_API + "/token")
  const price = useAdaPrice()
  const pools = useRemote<Cached<StatsPools>>(STATS_API + poolsPath)
  const apps = useRemote<{ items: unknown[] }>(REGISTRY)
  const graph = useRemote<GraphLifetime>(graphStats + "/lifetime")
  const git = useRemote<Cached<Development>>(STATS_API + "/git")
  const facts = [
    ["Mini apps", "/mini-apps/list", apps.data?.items.length],
    ["XRAY price", "/products/xray-token", usd(token.data?.data.market?.price_usd, 8)],
    ["Graph requests", "/xray-graph", graph.data && compact(graph.data.request_count)],
    [
      "Pool stake",
      "/xray-stake#pools",
      pools.data && <CardanoValue lovelace={pools.data.data.live_stake} price={price} />,
    ],
    ["Holding addresses", "/products/xray-token", token.data && commas(token.data.data.holders.addresses)],
    ["Commits · 90 days", "/developers/", git.data && commas(git.data.data.commits_count)],
  ] as const
  return (
    <dl className="wiki-facts rp-not-doc">
      {facts.map(([label, href, value]) => (
        <div key={label}>
          <dt>
            <a href={href}>{label}</a>
          </dt>
          <dd>{value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  )
}

export function TokenFigures({ details = false, brief = false }: { details?: boolean; brief?: boolean }) {
  return (
    <Dataset<StatsToken> path="/token">
      {(token) => {
        const market = token.market
        const change = market?.price_change_24h
        const identifiers = [
          ["Policy ID", token.policy_id],
          ["Fingerprint", token.fingerprint],
        ]
        return (
          <>
            <Stats
              items={[
                {
                  label: "XRAY price",
                  value: usd(market?.price_usd, 8),
                  help: change == null ? undefined : `${change > 0 ? "+" : ""}${percent(change)} over 24 hours`,
                },
                { label: "Market cap", value: usd(market?.market_cap_usd) },
                {
                  label: "Holding addresses",
                  value: commas(token.holders.addresses),
                  help: `${commas(token.holders.staked_wallets)} staked wallets`,
                },
                ...(brief
                  ? []
                  : [
                      { label: "Fully diluted value", value: usd(market?.fully_diluted_usd) },
                      {
                        label: "Circulating supply",
                        value: `${compact(token.supply.circulating)} XRAY`,
                        help: `${percent(token.supply.circulating_pct)} of total supply`,
                      },
                      { label: "Transactions", value: commas(token.total_transactions) },
                    ]),
              ]}
            />
            {details && (
              <dl className="wiki-pairs">
                <div>
                  <dt>Ticker</dt>
                  <dd>XRAY</dd>
                </div>
                <div>
                  <dt>Fixed supply</dt>
                  <dd>{commas(token.supply.total)} XRAY</dd>
                </div>
                <div>
                  <dt>Circulating</dt>
                  <dd>{commas(token.supply.circulating)} XRAY</dd>
                </div>
                <div>
                  <dt>Decimals</dt>
                  <dd>{token.decimals}</dd>
                </div>
                <div>
                  <dt>Price in ADA</dt>
                  <dd>{market?.price_ada == null ? "—" : `${decimal(market.price_ada, 8)} ADA`}</dd>
                </div>
                <div>
                  <dt>Mint transaction</dt>
                  <dd>
                    <a className="wiki-link" href={`https://cardanoscan.io/transaction/${token.minting_tx_hash}`}>
                      {day(token.creation_time)}
                    </a>
                  </dd>
                </div>
                {identifiers.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      <Copyable copy={value}>
                        <code className="wiki-hash">{value}</code>
                      </Copyable>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </>
        )
      }}
    </Dataset>
  )
}

export function NetworkFigures() {
  const price = useAdaPrice()
  const figure = (label: string, lovelace: string, help: string) => ({
    label,
    value: <CardanoValue lovelace={lovelace} price={price} />,
    help,
  })
  return (
    <Dataset<Cardano> path="/blockchains/cardano/network">
      {({ tip, epoch, totals }) => (
        <>
          <Stats
            items={[
              { label: "Current epoch", value: tip.epoch_no, help: `Block ${commas(tip.block_no)}` },
              {
                label: "Transactions",
                value: commas(epoch.tx_count),
                help: `${commas(epoch.block_count)} blocks this epoch`,
              },
              figure("Active stake", epoch.active_stake, "Across Cardano this epoch"),
              figure("Circulation", totals.circulation, "ADA in circulation"),
              figure("Treasury", totals.treasury, "Funds held by the protocol"),
              figure("Reserves", totals.reserves, "ADA awaiting distribution"),
            ]}
          />
          <PriceSource price={price} />
        </>
      )}
    </Dataset>
  )
}

const poolColumns = (price: ReturnType<typeof useAdaPrice>): Column<StatsPools["pools"][number]>[] => [
  {
    key: "ticker",
    title: "Pool",
    render: (row) => <Copyable copy={row.pool_id_bech32}>{row.ticker || truncate(row.pool_id_bech32)}</Copyable>,
  },
  {
    key: "stake",
    title: "Stake (USD)",
    align: "end",
    render: (row) => <CardanoValue lovelace={row.live_stake} price={price} />,
    sort: (a, b) => Number(a.live_stake) - Number(b.live_stake),
  },
  {
    key: "delegators",
    title: "Delegators",
    align: "end",
    render: (row) => commas(row.live_delegators),
    sort: (a, b) => a.live_delegators - b.live_delegators,
  },
  {
    key: "blocks",
    title: "Blocks",
    align: "end",
    render: (row) => commas(row.block_count),
    sort: (a, b) => a.block_count - b.block_count,
  },
]

function Pools({ list }: { list: boolean }) {
  const price = useAdaPrice()
  return (
    <Dataset<StatsPools> path={poolsPath}>
      {(pools) => (
        <>
          <Stats
            items={[
              {
                label: "Delegated stake",
                value: <CardanoValue lovelace={pools.live_stake} price={price} />,
                help: "Across all XRAY pools",
              },
              { label: "Delegators", value: commas(pools.delegators_count), help: "Wallets delegating now" },
              { label: "Blocks produced", value: commas(pools.blocks_count), help: "Since pool launch" },
              { label: "Pools", value: commas(pools.nodes_count), help: "Operated by XRAY/Network" },
            ]}
          />
          <PriceSource price={price} />
          {list && <Table columns={poolColumns(price)} rows={pools.pools} rowKey={(row) => row.pool_id_bech32} />}
        </>
      )}
    </Dataset>
  )
}

/** Keep each network's figures and history together. Only Cardano has a live feed. */
export function BlockchainStats({ stake = false, list = false }: { stake?: boolean; list?: boolean }) {
  const chains = Object.entries(networks)
  return (
    <WikiTabs
      className="wiki-chains rp-not-doc"
      label={stake ? "Staking by blockchain" : "Network activity by blockchain"}
      labels={chains.map(([, [name]]) => name)}
      panels={chains.map(([id, [name, asset]]) => {
        if (id === "cardano") {
          return stake ? (
            <>
              <Pools list={list} />
              <h3 id={list ? "pool-history" : "delegators-and-blocks-per-epoch"}>Delegators and blocks per epoch</h3>
              <p>
                Each bar covers one Cardano epoch. Compare delegating wallets with blocks produced by XRAY/Network pools
                over the latest 73 epochs.
              </p>
              <PoolHistory />
            </>
          ) : (
            <NetworkFigures />
          )
        }
        return (
          <div className="wiki-chain-summary">
            <a className="wiki-link" href={`/blockchains/${id}`}>
              {name}
              {asset !== name && ` · ${asset}`}
            </a>
            <span>XRAY/App integration · In development</span>
          </div>
        )
      })}
    />
  )
}

function History({
  labels,
  values,
  metric,
  axis,
  title,
}: {
  labels: (number | string)[]
  values: number[]
  metric: string
  axis: string
  title: (i: number) => string
}) {
  if (!labels.length) return <p>No records for this period.</p>
  return (
    <Chart
      labels={labels}
      series={[{ name: metric, kind: "bar", color: "var(--wiki-series-1)", values }]}
      xTitle={axis}
      yTitle={metric}
      height={245}
      summary={`${metric} by ${axis.toLowerCase()}, ${title(0)} to ${title(labels.length - 1)}. Use the arrow keys to explore.`}
      tooltipTitle={title}
      tooltipRows={(i) => [{ label: metric, value: commas(values[i]) }]}
    />
  )
}

function PoolHistory() {
  return (
    <Dataset<PoolEpoch[]> path={poolsPath + "/history"}>
      {(history) => {
        const epochs = history.slice(-73)
        const labels = epochs.map((e) => e.epoch_no)
        const title = (i: number) => `Epoch ${labels[i]}`
        return (
          <>
            <History
              axis="Epoch"
              metric="Delegators"
              labels={labels}
              title={title}
              values={epochs.map((e) => e.delegator_count)}
            />
            <History
              axis="Epoch"
              metric="Blocks"
              labels={labels}
              title={title}
              values={epochs.map((e) => e.block_count)}
            />
          </>
        )
      }}
    </Dataset>
  )
}

export function GraphFigures() {
  const lifetime = useRemote<GraphLifetime>(graphStats + "/lifetime")
  const recent = useRemote<GraphWindow>(graphStats)
  const totals = lifetime.data
  const rows = recent.data?.usage
  const traffic = (row: GraphLifetime | GraphWindow["usage"][number]) =>
    Number(row.ingress_bytes) + Number(row.egress_bytes)
  return (
    <div className="wiki-view rp-not-doc">
      <RemoteState remote={lifetime}>
        {totals && (
          <Stats
            items={[
              { label: "Total requests", value: commas(totals.request_count) },
              { label: "Data transferred", value: bytes(traffic(totals)), help: "Inbound and outbound" },
              { label: "Services", value: totals.service_count, help: `${totals.endpoint_count} endpoints` },
              { label: "Access keys", value: totals.access_token_count },
              { label: "Paid usage", value: usd(Number(totals.user_spent_microusd) / 1e6, 2) },
              {
                label: "Free requests",
                value: commas(
                  totals.usage.reduce((sum, u) => (u.access_type === "free" ? sum + Number(u.request_count) : sum), 0)
                ),
              },
            ]}
          />
        )}
      </RemoteState>
      <RemoteState remote={recent}>
        {rows && (
          <p className="wiki-summary">
            In the last 24 hours, XRAY/Graph handled{" "}
            <strong>{commas(rows.reduce((sum, r) => sum + Number(r.request_count), 0))} requests</strong> and
            transferred <strong>{bytes(rows.reduce((sum, r) => sum + traffic(r), 0))}</strong>.
          </p>
        )}
      </RemoteState>
      <Source href={graphStats} name="XRAY/Graph usage" at={recent.data?.to} />
    </div>
  )
}

const DAY = 86_400_000
// Keep one range for the whole page load so the Stats page and Graph share a request.
const end = Date.now()
const year = `${graphStats}?from=${new Date(end - 365 * DAY).toISOString()}&to=${new Date(end).toISOString()}`

export function GraphHistory() {
  const remote = useRemote<GraphWindow>(year)
  const counts = new Map<string, number>()
  for (const row of remote.data?.usage ?? []) {
    const key = row.bucket.slice(0, 10)
    counts.set(key, (counts.get(key) ?? 0) + Number(row.request_count))
  }
  const first = [...counts.keys()].sort()[0]
  const days: string[] = []
  for (let t = Date.parse(first); t <= end; t += DAY) days.push(new Date(t).toISOString().slice(0, 10))
  return (
    <div className="wiki-view rp-not-doc">
      <RemoteState remote={remote}>
        <History
          labels={days.map((d) => day(d).replace(/ \d{4}$/, ""))}
          values={days.map((d) => counts.get(d) ?? 0)}
          axis="Day (UTC)"
          metric="Requests"
          title={(i) => day(days[i])}
        />
        <Source href={year} name="Daily usage" at={remote.data?.to} />
      </RemoteState>
    </div>
  )
}
