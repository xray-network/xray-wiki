import { Tab, Tabs } from "@rspress/core/theme-original"
import { GRAPH_STATS, STATS_API, useRemote, type Remote } from "./data"
import { adaCompact, commas, compact, percent, truncate, units } from "./format"
import type { Cached, CounterStats, HealthStats, StatsFunding, StatsPools, StatsPrice, StatsToken } from "./types"
import { Copyable, RemoteState, Stats, Table, Tag, type Column } from "./ui"

/**
 * Ecosystem Metrics: key indicators and Cardano nodes from the XRAY/Stats API; service counters, infrastructure servers
 * and funding from XRAY/Graph.
 */
export default function StatsNetwork() {
  const price = useRemote<StatsPrice, Cached<StatsPrice>>(`${STATS_API}/prices`, { pick: (raw) => raw.data })
  const xray = useRemote<StatsToken, Cached<StatsToken>>(`${STATS_API}/token`, { pick: (raw) => raw.data })
  const pools = useRemote<StatsPools, Cached<StatsPools>>(`${STATS_API}/pools`, { pick: (raw) => raw.data })
  const counter = useRemote<CounterStats>(`${GRAPH_STATS}/services-counter`)
  const funding = useRemote<StatsFunding[]>(`${GRAPH_STATS}/funding`)
  const health = useRemote<HealthStats, { data?: HealthStats }>(`${GRAPH_STATS}/services-health-cached`, { pick: (raw) => raw.data! })

  // The key metrics wait for the Stats API sources; one failure shows the retry. The XRAY/Graph figures (API calls,
  // servers, funding) show "—" until their source answers.
  const all = [price, xray, pools] as Remote<unknown>[]
  const combined: Remote<true> = {
    data: all.every((r) => r.data !== undefined) ? true : undefined,
    loading: all.some((r) => r.loading),
    error: all.some((r) => r.error),
    retry: () => all.forEach((r) => r.error && r.retry()),
  }

  return (
    <Tabs className="wiki-tabs">
      <Tab label="Key Metrics">
        <div className="wiki-view rp-not-doc">
          <RemoteState remote={combined} rows={5}>
            <Metrics price={price.data} xray={xray.data} pools={pools.data} counter={counter.data} funding={funding.data} health={health.data} />
          </RemoteState>
        </div>
      </Tab>
      <Tab label="Cardano Nodes">
        <div className="wiki-view rp-not-doc">
          <RemoteState remote={pools}>
            <Table columns={nodeColumns(price.data)} rows={pools.data?.pools ?? []} rowKey={(row) => row.pool_id_bech32} />
          </RemoteState>
        </div>
      </Tab>
      <Tab label="Infrastructure Servers">
        <div className="wiki-view rp-not-doc">
          <RemoteState remote={health}>
            <Table columns={serverColumns} rows={health.data ?? []} rowKey={(row, i) => `${row.host}-${i}`} />
          </RemoteState>
        </div>
      </Tab>
      <Tab label="Funding">
        <div className="wiki-view rp-not-doc">
          <RemoteState remote={funding}>
            <Table columns={fundingColumns} rows={[...(funding.data ?? [])].reverse()} rowKey={(row) => row.id} />
          </RemoteState>
        </div>
      </Tab>
    </Tabs>
  )
}

function Metrics(props: {
  price?: StatsPrice
  xray?: StatsToken
  pools?: StatsPools
  counter?: CounterStats
  funding?: StatsFunding[]
  health?: HealthStats
}) {
  const { price, xray, pools, counter, funding, health } = props
  const xrayUsd = price?.["ray-network"]?.usd ?? 0
  const adaUsd = price?.cardano?.usd ?? 0
  const xrayAda = price?.xray_ada ?? 0

  return (
    <Stats
      caption="XRAY/Network Key Indicators"
      items={[
        { label: "XRAY Price", value: `$${Number(xrayUsd.toFixed(6))}`, help: "Current XRAY price" },
        { label: "XRAY Price, ADA", value: `${Number(xrayAda.toFixed(6))} ADA`, help: "Current XRAY price" },
        { label: "ADA Price", value: `$${Number(adaUsd.toFixed(6))}`, help: "Current ADA price" },
        {
          label: "XRAY Market Cap",
          value: `$${commas(Math.round(xrayUsd * (xray?.supply.circulating ?? 0)))}`,
          help: "The total market value of a cryptocurrency's circulating supply",
        },
        {
          label: "XRAY Fully-Diluted Value",
          value: `$${commas(Math.round(xrayUsd * (xray?.supply.total ?? 0)))}`,
          help: "The market cap if the max supply was in circulation",
        },
        { label: "Max Supply", value: `${commas(xray?.supply.total)} XRAY`, help: "The maximum amount of tokens that will ever exist" },
        { label: "Total Supply", value: `${commas(xray?.supply.circulating)} XRAY`, help: "Total tokens unlocked and circulating" },
        { label: "Total Supply, %", value: percent(xray?.supply.circulating_pct), help: "Total tokens unlocked and circulating in percentage" },
        { label: "XRAY Transactions", value: commas(xray?.total_transactions), help: "Total transactions with XRAY tokens" },
        { label: "XRAY Holders", value: commas(xray?.holders.addresses), help: "Total wallets holding XRAY" },
        { label: "XRAY/Graph API Calls", value: counter ? commas(counter.total) : "—", help: "Total XRAY/Graph API calls" },
        { label: "Cardano Nodes Delegated", value: `${pools ? units(pools.live_stake).split(".")[0] : "—"} ADA`, help: "Total ADA delegated to XRAY/Network's nodes" },
        { label: "Blocks Produced", value: commas(pools?.blocks_count), help: "Total Cardano blocks produced by XRAY pools" },
        { label: "Cardano Nodes", value: commas(pools?.nodes_count), help: "Total block producing nodes" },
        { label: "Infrastructure Servers", value: health ? commas(health.length) : "—", help: "Total infrastructure servers" },
        { label: "Funding Sources", value: funding ? commas(funding.length) : "—", help: "Funding sources to develop XRAY/Network" },
      ]}
    />
  )
}

type Pool = StatsPools["pools"][number]

const nodeColumns = (price?: StatsPrice): Column<Pool>[] => [
  { key: "n", title: "#", width: "56px", render: (_, i) => i + 1 },
  { key: "ticker", title: "Ticker", render: (row) => <strong>{row.ticker}</strong> },
  { key: "id", title: "Pool ID", render: (row) => <Copyable copy={row.pool_id_bech32}>{truncate(row.pool_id_bech32)}</Copyable> },
  { key: "stake", title: "Live Stake", align: "end", render: (row) => `${adaCompact(row.live_stake)} ADA` },
  {
    key: "usd",
    title: "In USD",
    align: "end",
    render: (row) => `$${compact((Number(row.live_stake) / 1_000_000) * (price?.cardano?.usd ?? 0))}`,
  },
  { key: "blocks", title: "Blocks", align: "end", render: (row) => commas(row.block_count) },
  {
    key: "health",
    title: "Health",
    render: (row) => (row.status === "registered" ? <Tag tone="success">active</Tag> : <Tag tone="danger">{row.status}</Tag>),
  },
]

const serverColumns: Column<HealthStats[number]>[] = [
  { key: "n", title: "#", width: "56px", render: (_, i) => i + 1 },
  { key: "service", title: "Service", render: (row) => <strong>{row.service} API</strong> },
  { key: "network", title: "Network", render: (row) => row.network },
  { key: "host", title: "Host", render: () => <i>hidden</i> },
  { key: "ports", title: "Ports", render: () => <i>hidden</i> },
  {
    key: "health",
    title: "Health",
    render: (row) => (row.healthy ? <Tag tone="success">healthy</Tag> : <Tag tone="danger">down</Tag>),
  },
]

const fundingColumns: Column<StatsFunding>[] = [
  { key: "id", title: "#", width: "56px", render: (row) => row.id },
  { key: "amount", title: "Amount", render: (row) => <strong>{row.amount}</strong> },
  { key: "date", title: "Date", render: (row) => row.date },
  { key: "description", title: "Description", render: (row) => row.description },
  {
    key: "link",
    title: "Link",
    render: (row) =>
      row.link ? (
        <a className="wiki-link" href={row.link} target="_blank" rel="noopener noreferrer">
          Link
        </a>
      ) : (
        "—"
      ),
  },
]
