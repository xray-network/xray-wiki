import { Children, isValidElement, type ReactNode } from "react"
import { useSectionHash, WikiTabs } from "./WikiTabs"
import { CardanoValue, useAdaPrice } from "./CardanoValue"
import { Chart } from "./Chart"
import { Dataset, Source } from "./Dataset"
import { STATS_API, useRemote } from "./data"
import { cardanoUsd, commas, day, decimal, percent, truncate } from "./format"
import type {
  Cached,
  FundId,
  FundTx,
  StatsFunds,
  StatsFundSummary,
  StatsStage1Fund,
  StatsStage1Ispo,
  StatsStage1Participant,
  StatsStage1Staking,
  StatsStage1Summary,
} from "./types"
import { Copyable, RemoteState, Stats, Table, type Column } from "./ui"

const xray = (value: number) => `${decimal(value, 6)} XRAY`
const colors: Record<FundId, string> = {
  stage1_fund: "var(--wiki-series-1)",
  stage2_fund: "var(--wiki-series-2)",
  dev_fund: "var(--wiki-series-3)",
  founders_fund: "var(--wiki-series-4)",
}

export function FundSplit() {
  return (
    <Dataset<StatsFunds> path="/funds">
      {({ total_supply, funds }) => (
        <>
          <div className="wiki-mint__bar" aria-hidden="true">
            {funds.map((f) => (
              <span
                key={f.id}
                style={{ flexBasis: percent((100 * f.total) / total_supply), background: colors[f.id] }}
              />
            ))}
          </div>
          <div className="wiki-table__scroll wiki-ledger">
            <table>
              <thead>
                <tr>
                  <th>Fund</th>
                  <th>Share</th>
                  <th>Total XRAY</th>
                  <th>Paid out</th>
                  <th>Remaining</th>
                </tr>
              </thead>
              <tbody>
                {funds.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <span className="wiki-mint__swatch">
                        <i style={{ background: colors[f.id] }} />
                        {f.name}
                      </span>
                    </td>
                    <td>{percent((100 * f.total) / total_supply)}</td>
                    <td data-label="Total XRAY">{decimal(f.total, 2)}</td>
                    <td data-label="Paid out">{decimal(f.distributed, 2)}</td>
                    <td data-label="Remaining">{decimal(f.left, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Dataset>
  )
}

type Movement = { time: number; end?: number; tx?: string; amount: number; description: string }
function movements(fund: StatsFundSummary, summary?: StatsStage1Summary) {
  const entry = (tx: FundTx, incoming: boolean, label: string): Movement => ({
    ...tx,
    amount: incoming ? tx.amount : -tx.amount,
    description: tx.description || label,
  })
  const rows = [
    ...fund.topups.map((tx) => entry(tx, true, "Deposit")),
    ...fund.transfers.map((tx) => entry(tx, tx.to === fund.id, "Interfund transfer")),
    ...fund.payouts.map((tx) => entry(tx, false, "Payout")),
  ]
  if (summary) {
    // Drop transfers already have their own rows. Count only the part paid to participants here.
    const transferred = fund.transfers.reduce(
      (sum, tx) => sum + (tx.from === fund.id && tx.from_drop ? tx.amount : 0),
      0
    )
    const { drops, dropped, swaps, repeated_refunds: refunds } = summary
    rows.push(
      {
        time: drops.first,
        amount: -(dropped.xray - transferred),
        description: "Final drop, excluding transfers to other funds",
      },
      {
        time: swaps.first,
        end: swaps.last,
        amount: -swaps.swapped,
        description: `XRAY v1 swaps · ${commas(swaps.transactions)} transactions`,
      },
      { time: refunds.first, end: refunds.last, amount: -refunds.amount, description: "Repeated swap refunds" }
    )
  }
  return rows.sort((a, b) => b.time - a.time)
}

function Balances({ fund }: { fund: StatsFundSummary }) {
  return (
    <dl className="wiki-pairs">
      <div>
        <dt>Original allocation</dt>
        <dd>{xray(fund.allocated)}</dd>
      </div>
      {fund.topped_up > 0 && (
        <div>
          <dt>Additional deposits</dt>
          <dd>{xray(fund.topped_up)}</dd>
        </div>
      )}
      <div>
        <dt>Net transfers</dt>
        <dd>{xray(fund.transferred)}</dd>
      </div>
      <div>
        <dt>Distributed</dt>
        <dd>
          {xray(fund.distributed)} · {percent(fund.distributed_pct)}
        </dd>
      </div>
      <div>
        <dt>Balance</dt>
        <dd>{xray(fund.left)}</dd>
      </div>
      <div>
        <dt>Wallets</dt>
        <dd>
          {fund.wallets.map((address) => (
            <Copyable key={address} copy={address}>
              {truncate(address, 12, 8)}
            </Copyable>
          ))}
        </dd>
      </div>
    </dl>
  )
}

function Ledger({ fund, summary }: { fund: StatsFundSummary; summary?: StatsStage1Summary }) {
  return (
    <ul className="wiki-rows">
      {movements(fund, summary).map((row, i) => (
        <li key={row.tx ?? i}>
          <span>
            {row.description}
            <small>
              {row.tx ? (
                <a
                  className="wiki-link"
                  href={`https://cardanoscan.io/transaction/${row.tx}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {day(row.time)} · Transaction
                </a>
              ) : (
                day(row.time)
              )}
              {row.end && ` – ${day(row.end)}`}
            </small>
          </span>
          <span>
            {row.amount > 0 ? "+" : ""}
            {decimal(row.amount, 6)}
          </span>
        </li>
      ))}
    </ul>
  )
}

const funds: { id: FundId; hash: string; name: string }[] = [
  { id: "stage1_fund", hash: "stage1", name: "Stage 1 Fund" },
  { id: "stage2_fund", hash: "stage2", name: "Stage 2 Fund" },
  { id: "dev_fund", hash: "dev-fund", name: "Dev & Marketing Fund" },
  { id: "founders_fund", hash: "founders-fund", name: "Founders Fund" },
]

const legacyFunds: Record<string, string> = {
  "stage-1-rewards": "stage1",
  "stage-2-rewards": "stage2",
  "transfers-and-payouts": "stage1-transfers",
}

export function FundTabs({ children }: { children: ReactNode }) {
  const { hash, select } = useSectionHash()
  const current = legacyFunds[hash] ?? hash
  const remote = useRemote<Cached<StatsFunds>>(STATS_API + "/funds")
  const sections = Children.toArray(children).filter(isValidElement<{ id: string; children: ReactNode }>)
  const active = Math.max(
    0,
    funds.findIndex((f) => current === f.hash || current === f.hash + "-transfers")
  )
  const summary = (id: FundId) => remote.data?.data.funds.find((f) => f.id === id)

  return (
    <WikiTabs
      label="Funds"
      className="wiki-segments"
      anchors={[
        ...funds.flatMap((f) => [f.hash, f.hash + "-transfers"]),
        ...Object.keys(legacyFunds),
        "participant-records",
      ]}
      selection={{ active, onChange: (i) => select(funds[i].hash) }}
      labels={funds.map((f) => {
        const status = summary(f.id)?.status
        return (
          <>
            {f.name}
            {status && (
              <span className="wiki-fund-state" data-live={status === "live"}>
                {status === "live" ? "Live" : "Ended"}
              </span>
            )}
          </>
        )
      })}
      panels={funds.map((f) => {
        const fund = summary(f.id)
        const stage1 = f.id === "stage1_fund"
        const views = [
          {
            hash: f.hash,
            label: "Overview",
            panel: (
              <>
                {sections.find((section) => section.props.id === f.hash)?.props.children}
                <div className="wiki-view rp-not-doc">
                  <RemoteState remote={remote}>{fund && <Balances fund={fund} />}</RemoteState>
                </div>
              </>
            ),
          },
          {
            hash: f.hash + "-transfers",
            label: "Transfers",
            panel: (
              <>
                <p>
                  Positive amounts are deposits or incoming transfers. Negative amounts are payouts or outgoing
                  transfers. All amounts are in XRAY.
                </p>
                {stage1 ? (
                  <Dataset<StatsStage1Fund> path="/funds/stage1_fund">
                    {(data) => <Ledger fund={data} summary={data.summary} />}
                  </Dataset>
                ) : (
                  <div className="wiki-view rp-not-doc">
                    <RemoteState remote={remote}>{fund && <Ledger fund={fund} />}</RemoteState>
                  </div>
                )}
              </>
            ),
          },
        ]
        if (stage1)
          views.push({
            hash: "participant-records",
            label: "Participants",
            panel: (
              <>
                <p>Search by stake key or drop address to compare withdrawals, final drops and total receipts.</p>
                <ParticipantTable />
              </>
            ),
          })
        return (
          <WikiTabs
            label={f.name + " view"}
            className="wiki-segments"
            selection={{
              active: Math.max(
                0,
                views.findIndex((view) => view.hash === current)
              ),
              onChange: (i) => select(views[i].hash),
            }}
            labels={views.map((view) => view.label)}
            panels={views.map((view) => view.panel)}
          />
        )
      })}
    />
  )
}

export function Stage1Stats() {
  const price = useAdaPrice()
  return (
    <Dataset<StatsStage1Fund> path="/funds/stage1_fund">
      {({ summary }) => (
        <Stats
          items={[
            { label: "Participants", value: commas(summary.participants) },
            { label: "Withdrawn", value: xray(summary.withdrawn.xray) },
            { label: "Final drop", value: xray(summary.dropped.xray) },
            {
              label: "Peak stake",
              value: <CardanoValue lovelace={summary.ispo.max_tvl} price={price} />,
              help: "Cardano · at the latest ADA price",
            },
            { label: "ISPO rewards", value: xray(summary.ispo.accrued) },
            {
              label: "Staking rewards",
              value: xray(Math.round(summary.staking.accrued)),
              help: "Rounded to whole XRAY",
            },
          ]}
        />
      )}
    </Dataset>
  )
}

/** 0% Fee ISPO: the rewards accrued each epoch against the epoch's maximum. */
export function IspoChart() {
  const price = useAdaPrice()
  const url = `${STATS_API}/funds/stage1_fund/ispo`
  const remote = useRemote<StatsStage1Ispo>(url, { lazy: true })
  const history = remote.data?.epochs ?? []
  return (
    <div ref={remote.ref} className="wiki-view rp-not-doc">
      <RemoteState remote={remote} rows={6}>
        <Chart
          labels={history.map((h) => h.epoch)}
          series={[
            {
              name: "Maximum rewards",
              kind: "area",
              muted: true,
              color: "var(--xr-fg-muted)",
              values: history.map((h) => h.max),
            },
            {
              name: "Accrued rewards",
              kind: "bar",
              color: "var(--wiki-series-1)",
              values: history.map((h) => h.accrued),
            },
          ]}
          xTitle="Epoch"
          yTitle="XRAY rewards"
          summary={`XRAY rewards accrued per epoch, epochs ${history[0]?.epoch} to ${history[history.length - 1]?.epoch}, against each epoch's maximum.`}
          tooltipTitle={(i) => `Epoch ${history[i].epoch}`}
          tooltipRows={(i) => [
            { label: "Maximum rewards", value: `${commas(history[i].max)} XRAY`, color: "var(--xr-fg-muted)" },
            {
              label: "Accrued rewards",
              value: `${commas(history[i].accrued)} XRAY`,
              color: "var(--wiki-series-1)",
            },
            { label: "ADA per 1 XRAY", value: `${decimal(history[i].rate / 1e6, 6)} ADA` },
            { label: "Stake at latest price", value: cardanoUsd(history[i].snapshot, price.data?.data.ada?.usd) },
            { label: "Cardano stake", value: `${decimal(history[i].snapshot / 1e6, 6)} ADA` },
          ]}
        />
        <Source href={url} name="XRAY Stats API" />
      </RemoteState>
    </div>
  )
}

const STAKING_COLORS = ["var(--wiki-series-1)", "var(--wiki-series-2)", "var(--wiki-series-3)", "var(--wiki-series-4)"]
const STAKING_STEP = 2000

/** XRAY Staking: rewards per snapshot (every 2,000 blocks), stacked by program. */
export function StakingChart() {
  const url = `${STATS_API}/funds/stage1_fund/staking`
  const remote = useRemote<StatsStage1Staking>(url, { lazy: true })
  const programs = remote.data?.programs ?? []
  const snapshotBlocks = programs.flatMap((p) => p.snapshots.map((h) => h.block))
  const first = Math.min(...snapshotBlocks)
  const last = Math.max(...snapshotBlocks)
  const blocks: number[] = []
  for (let b = first; snapshotBlocks.length && b <= last; b += STAKING_STEP) blocks.push(b)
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
          xTitle="Block"
          yTitle="XRAY rewards"
          summary={`XRAY staking rewards per snapshot from block ${first} to ${last}, stacked by program: ${series.map((s) => s.name).join(", ")}.`}
          tooltipTitle={(i) => `Block ${blocks[i]} Snapshot`}
          tooltipRows={(i) =>
            series.map((s) => ({ label: `${s.name} Rewards`, value: `${decimal(s.values[i])} XRAY`, color: s.color }))
          }
        />
        <Source href={url} name="XRAY Stats API" />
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
 * (about 26,000 accounts) loads once the table opens and it is searched, sorted and paged here.
 */
function ParticipantTable() {
  const remote = useRemote<StatsStage1Participant[]>(`${STATS_API}/funds/stage1_fund/participants`)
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
