import { Chart } from "./Chart"
import { STATS_API, useRemote } from "./data"
import { commas, date, decimal, percent, truncate, units } from "./format"
import type {
  Cached,
  FundId,
  FundTx,
  StatsFund,
  StatsFundSummary,
  StatsFunds,
  StatsStage1Fund,
  StatsStage1Ispo,
  StatsStage1Participant,
  StatsStage1Staking,
} from "./types"
import { Copyable, Icon, RemoteState, Stats, Table, type Column, type Stat } from "./ui"

/** One fund's figures from the Stats API funds (one request per page, shared by every view). */
const xray = (value: number) => `${commas(value)} XRAY`

/** The figures every fund reports: allocated, topped up later, left and distributed. */
function fundStats(f: StatsFund): Stat[] {
  return [
    { label: "Funds Allocated", value: xray(f.allocated), help: "Total funds allocated" },
    ...(f.topped_up > 0
      ? [{ label: "Funds Topped Up", value: xray(f.topped_up), help: "Came in after the genesis split" }]
      : []),
    { label: "Funds Left", value: xray(f.left), help: "Total funds left after distribution" },
    { label: "Funds Left, %", value: percent(f.left_pct), help: "Total funds left in percentage" },
    { label: "Funds Distributed", value: xray(f.distributed), help: "Total funds distributed" },
    {
      label: "Funds Distributed, %",
      value: percent(f.distributed_pct),
      help: "Total funds distributed in percentage",
    },
  ]
}

/* ---- Initial minting parameters (fixed at mint) --------------------------------------------------------------- */

const POLICY_ID = "86abe45be4d8fb2e8f28e8047d17d0ba5592f2a6c8c452fc88c2c143"
const FINGERPRINT = "asset1zwa4chw9xm7xwk7g46ef94qsj28hmnd7qffhgx"

const FUND_COLORS: Record<FundId, string> = {
  stage1_fund: "var(--wiki-series-1)",
  stage2_fund: "var(--wiki-series-1)",
  dev_fund: "var(--wiki-series-2)",
  founders_fund: "var(--wiki-series-3)",
}

/** The genesis split: each fund's allocation (from the Stats API) and its published share. */
export function MintParams() {
  const funds = useRemote<StatsFund[], Cached<StatsFunds>>(`${STATS_API}/funds`, { pick: (raw) => raw.data.funds })
  const allocations = (funds.data ?? []).map((f) => ({
    name: f.name,
    share: f.share,
    amount: commas(f.allocated),
    color: FUND_COLORS[f.id],
  }))
  return (
    <div className="wiki-mint rp-not-doc">
      <div className="wiki-mint__row">
        <div>
          <div className="wiki-stat__label">Total Cap</div>
          <div className="wiki-mint__cap">324,922,240 XRAY</div>
        </div>
        <div>
          <div className="wiki-stat__label wiki-mint__locked">
            <Icon name="checkCircle" /> Locked
          </div>
          <p className="wiki-stat__help">
            The XRAY token is a non-inflationary cryptocurrency, meaning no new tokens will be created after the initial
            minting
          </p>
        </div>
      </div>
      <div className="wiki-mint__row">
        <div>
          <div className="wiki-stat__label">Policy ID</div>
          <Copyable copy={POLICY_ID}>
            <code className="wiki-hash">{POLICY_ID}</code>
          </Copyable>
        </div>
        <div>
          <div className="wiki-stat__label">Fingerprint</div>
          <Copyable copy={FINGERPRINT}>
            <code className="wiki-hash">{FINGERPRINT}</code>
          </Copyable>
        </div>
      </div>
      <RemoteState remote={funds} rows={2}>
        <div className="wiki-mint__row">
          {allocations.map((a) => (
            <div key={a.name}>
              <div className="wiki-stat__label wiki-mint__swatch">
                <i style={{ background: a.color }} /> {a.name} — {a.share}%
              </div>
              <div className="wiki-mint__amount">{a.amount} XRAY</div>
            </div>
          ))}
        </div>
        <div className="wiki-mint__breakdown">
          <div className="wiki-stat__label">Distribution Breakdown</div>
          <div
            className="wiki-mint__bar"
            role="img"
            aria-label={allocations.map((a) => `${a.name} ${a.share}%`).join(", ")}
          >
            {allocations.map((a) => (
              <span key={a.name} style={{ flexBasis: `${a.share}%`, background: a.color }} />
            ))}
          </div>
          <div className="wiki-mint__bar wiki-mint__bar--labels" aria-hidden="true">
            {allocations.map((a) => (
              <span key={a.name} style={{ flexBasis: `${a.share}%` }}>
                {a.share}%
              </span>
            ))}
          </div>
        </div>
      </RemoteState>
    </div>
  )
}

/* ---- Dev & Marketing Fund and Stage 2: figures and a payout list ---------------------------------------------- */

type NumberedTx = FundTx & { n: number }

const distributionColumns: Column<NumberedTx>[] = [
  { key: "n", title: "#", width: "56px", render: (row) => row.n },
  { key: "amount", title: "Amount", render: (row) => <strong>{commas(row.amount)} XRAY</strong> },
  { key: "date", title: "Date", render: (row) => date(row.time * 1000) },
  { key: "description", title: "Description", render: (row) => row.description ?? "—" },
  { key: "tx", title: "Tx", render: (row) => <Copyable copy={row.tx}>{truncate(row.tx)}</Copyable> },
]

function FundDistributions({ fund }: { fund: Exclude<FundId, "stage1_fund"> }) {
  const stats = useRemote<StatsFundSummary, Cached<StatsFundSummary>>(`${STATS_API}/funds/${fund}`, {
    pick: (raw) => raw.data,
  })
  const f = stats.data
  const payouts = (f?.payouts ?? []).map((payout, i) => ({ ...payout, n: i + 1 }))
  return (
    <div className="wiki-view rp-not-doc">
      <RemoteState remote={stats} rows={2}>
        {f && (
          <Stats
            items={[
              ...fundStats(f),
              {
                label: "Number of Distributions",
                value: commas(f.payouts_count),
                help: "Number of distributions made",
              },
            ]}
          />
        )}
      </RemoteState>
      {f && <Table columns={distributionColumns} rows={[...payouts].reverse()} rowKey={(row) => row.tx} />}
      <p className="wiki-muted">
        {f?.description} Every payout of the fund, newest first; they add up to Funds Distributed.
      </p>
    </div>
  )
}

export const DevFund = () => <FundDistributions fund="dev_fund" />
export const Stage2 = () => <FundDistributions fund="stage2_fund" />

/* ---- Stage 1 -------------------------------------------------------------------------------------------------- */

export function Stage1Stats() {
  const fund = useRemote<StatsStage1Fund, Cached<StatsStage1Fund>>(`${STATS_API}/funds/stage1_fund`, {
    pick: (raw) => raw.data,
  })
  const f = fund.data
  const s = f?.summary
  return (
    <div className="wiki-view rp-not-doc">
      <RemoteState remote={fund} rows={2}>
        {f && s && (
          <Stats
            items={[
              ...fundStats(f),
              {
                label: "Withdrawn by Users",
                value: `${commas(s.withdrawn.xray)} XRAY`,
                help: "Total funds withdrawn by users",
              },
              { label: "Dropped", value: `${commas(s.dropped.xray)} XRAY`, help: "Total funds dropped" },
              {
                label: "Participants",
                value: commas(s.participants),
                help: "Total participants in this stage",
              },
              {
                label: "Max TVL",
                value: `${units(s.ispo.max_tvl, 6).split(".")[0]} ADA`,
                help: "Total value locked in this stage",
              },
            ]}
          />
        )}
      </RemoteState>
    </div>
  )
}

/** 0% Fee ISPO: the rewards distributed each epoch against the epoch's maximum. */
export function IspoChart() {
  const remote = useRemote<StatsStage1Ispo>(`${STATS_API}/funds/stage1_fund/ispo`, { lazy: true })
  const history = remote.data?.epochs ?? []
  return (
    <div ref={remote.ref} className="wiki-view rp-not-doc">
      <RemoteState remote={remote} rows={6}>
        <Chart
          labels={history.map((h) => h.epoch)}
          series={[
            {
              name: "Max Rewards",
              kind: "area",
              muted: true,
              color: "var(--xr-fg-muted)",
              values: history.map((h) => h.max),
            },
            {
              name: "Epoch Rewards Distributed",
              kind: "bar",
              color: "var(--wiki-series-1)",
              values: history.map((h) => h.accrued),
            },
          ]}
          xTitle="Epoch Number"
          yTitle="XRAY Rewards"
          summary={`XRAY rewards distributed per epoch, epochs ${history[0]?.epoch} to ${history[history.length - 1]?.epoch}, against each epoch's maximum.`}
          tooltipTitle={(i) => `Epoch ${history[i].epoch} (for Epoch ${history[i].epoch - 2})`}
          tooltipRows={(i) => [
            { label: "Max Rewards", value: `${commas(history[i].max)} XRAY`, color: "var(--xr-fg-muted)" },
            {
              label: "Epoch Rewards Distributed",
              value: `${commas(history[i].accrued)} XRAY`,
              color: "var(--wiki-series-1)",
            },
            { label: "ADA per 1 XRAY", value: `${units(history[i].rate)} ADA` },
            { label: "Active Stake Snapshot", value: `${units(history[i].snapshot)} ADA` },
          ]}
        />
      </RemoteState>
    </div>
  )
}

const STAKING_COLORS = ["var(--wiki-series-1)", "var(--wiki-series-2)", "var(--wiki-series-3)", "var(--wiki-series-4)"]
const STAKING_STEP = 2000

/** XRAY Staking: rewards per snapshot (every 2,000 blocks), stacked by program. */
export function StakingChart() {
  const remote = useRemote<StatsStage1Staking>(`${STATS_API}/funds/stage1_fund/staking`, { lazy: true })
  const programs = remote.data?.programs ?? []
  const snapshotBlocks = programs.flatMap((p) => p.snapshots.map((h) => h.block))
  const first = Math.min(...snapshotBlocks)
  const last = Math.max(...snapshotBlocks)
  const blocks: number[] = []
  for (let b = first; programs.length && b <= last; b += STAKING_STEP) blocks.push(b)
  const series = programs.map((program, k) => {
    const byBlock = new Map(program.snapshots.map((h) => [h.block, h.total]))
    return {
      name: program.name,
      kind: "area" as const,
      color: STAKING_COLORS[k] ?? "var(--xr-fg-disabled)",
      values: blocks.map((b) => byBlock.get(b) ?? 0),
    }
  })
  return (
    <div ref={remote.ref} className="wiki-view rp-not-doc">
      <RemoteState remote={remote} rows={6}>
        <Chart
          labels={blocks}
          series={series}
          stacked
          xTitle="Block Number"
          yTitle="XRAY Rewards"
          summary={`XRAY staking rewards per snapshot from block ${first} to ${last}, stacked by program: ${series.map((s) => s.name).join(", ")}.`}
          tooltipTitle={(i) => `Block ${blocks[i]} Snapshot`}
          tooltipRows={(i) =>
            series.map((s) => ({ label: `${s.name} Rewards`, value: `${decimal(s.values[i])} XRAY`, color: s.color }))
          }
        />
      </RemoteState>
    </div>
  )
}

const participantColumns: Column<StatsStage1Participant>[] = [
  {
    key: "stake_address",
    title: "Stake Key",
    render: (row) => <Copyable copy={row.stake_address}>{truncate(row.stake_address)}</Copyable>,
  },
  {
    key: "drop_address",
    title: "Drop Address",
    render: (row) => (row.drop ? <Copyable copy={row.drop.address}>{truncate(row.drop.address)}</Copyable> : "—"),
  },
  {
    key: "withdrawn",
    title: "Withdrawn",
    align: "end",
    sort: (a, b) => a.withdrawn.xray - b.withdrawn.xray,
    render: (row) => xray(row.withdrawn.xray),
  },
  {
    key: "dropped",
    title: "Dropped",
    align: "end",
    sort: (a, b) => a.dropped.xray - b.dropped.xray,
    render: (row) => xray(row.dropped.xray),
  },
  {
    key: "received",
    title: "Received",
    align: "end",
    sort: (a, b) => a.received.xray - b.received.xray,
    render: (row) => xray(row.received.xray),
  },
]

/**
 * Every Stage 1 account: what it withdrew, what was dropped to it, and what it received in all. The whole list
 * (about 26,000 accounts) loads once the table is on screen; it is searched, sorted and paged here.
 */
export function Participants() {
  const remote = useRemote<StatsStage1Participant[]>(`${STATS_API}/funds/stage1_fund/participants`, { lazy: true })
  return (
    <div ref={remote.ref} className="wiki-view rp-not-doc">
      <RemoteState remote={remote} rows={8}>
        {remote.data && (
          <Table
            columns={participantColumns}
            rows={remote.data}
            rowKey={(row) => row.stake_address}
            pageSizes={[25, 50, 100]}
            noun="Accounts"
            search={{
              placeholder: "Search by Stake Key or Address",
              match: (row, q) => row.stake_address.includes(q) || (row.drop?.address.includes(q) ?? false),
            }}
          />
        )}
      </RemoteState>
    </div>
  )
}
