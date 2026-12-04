// Response shapes of the wiki's data sources (see data.ts). The XRAY/Stats API types mirror the
// @xray-network/homepage-stats-backend-client schemas (Schemas["Token"], ...) in xray-network/homepage.
// Units: XRAY amounts are whole XRAY; ADA amounts are lovelace strings.

/** A D1-cached Stats API dataset. */
export type Cached<T> = { updated_at: string; stale: boolean; data: T }

export type StatsToken = {
  policy_id: string
  fingerprint: string
  decimals: number
  minting_tx_hash: string
  creation_time: number
  supply: { total: number; locked: number; circulating: number; circulating_pct: number }
  holders: { addresses: number; staked_wallets: number; unstaked_addresses: number }
  total_transactions: number
}

export type FundId = "stage1_fund" | "stage2_fund" | "dev_fund" | "founders_fund"

/** XRAY that came into a fund (a topup) or went out of it (a payout), in one transaction. */
export type FundTx = { tx: string; time: number; amount: number; description: string | null }

export type StatsFund = {
  id: FundId
  name: string
  status: "live" | "ended" | "released"
  share: number
  description: string
  /** Got at the genesis split. */
  allocated: number
  /** Came in after the genesis split from outside the funds. */
  topped_up: number
  /** Moved from other funds less moved to them. */
  transferred: number
  /** allocated + topped_up + transferred. */
  total: number
  /** Paid out to people: the sum of its payouts (Stage 1: and its drop, swaps and repeated refunds). */
  distributed: number
  distributed_pct: number
  /** Held by its wallets now. */
  left: number
  left_pct: number
  /** Number of payout transactions (Stage 1: and its drop, swap and repeated refund transactions). */
  payouts_count: number
  wallets: string[]
  /** Oldest first; the genesis split first. */
  topups: FundTx[]
  /** XRAY moved to and from other funds, oldest first. */
  transfers: (FundTx & { from: FundId; to: FundId })[]
}

export type StatsFunds = { total_supply: number; funds: StatsFund[] }

export type StatsPools = {
  nodes_count: number
  live_stake: string
  active_stake: string
  blocks_count: number
  delegators_count: number
  pools: {
    pool_id_bech32: string
    ticker: string | null
    name: string | null
    status: string
    block_count: number
    live_stake: string
    live_delegators: number
    live_saturation: number
  }[]
}

type CurrencyRates = { usd: number; eur: number; gbp: number; jpy: number; cny: number; usd_24h_change: number | null }

export type StatsPrice = {
  bitcoin: CurrencyRates
  cardano: CurrencyRates
  ethereum: CurrencyRates
  "ray-network": CurrencyRates
  xray_ada: number
}

export type CounterStats = {
  total: number
  counters: { name: string; network: string; value: number }[]
}

export type HealthStats = { host: string; service: string; network: string; healthy: boolean }[]

export type StatsFunding = { id: number; date: string; description: string; amount: string; link: string }

/** GET /funds/{fund} (Stage 2, Dev & Marketing Fund, Founders Fund): the fund and every payout, oldest first. */
export type StatsFundSummary = StatsFund & { payouts: FundTx[] }

type Amounts = { xray: number; xdiamond: number }

/** Stage 1 in totals: the summary of GET /funds/stage1_fund. */
export type StatsStage1Summary = {
  participants: number
  withdrawn: Amounts
  dropped: Amounts
  received: Amounts
  /** XRAY v1 swapped 1:1 for XRAY from the swap reserve. */
  swaps: { swapped: number; transactions: number; accounts: number; first: number; last: number }
  /** XRAY refunded more than once by the swap reserve (sent to the swap address by mistake). */
  repeated_refunds: { amount: number; accounts: number; first: number; last: number }
  ispo: { accrued: number; undelivered: number; first_epoch: number; last_epoch: number; max_tvl: string }
  staking: { accrued: number }
  remainder_distributed: number
}

export type StatsStage1Fund = StatsFundSummary & { summary: StatsStage1Summary }

/** GET /funds/stage1_fund/ispo */
export type StatsStage1Ispo = {
  accrued: number
  undelivered: number
  epochs: { epoch: number; snapshot: number; max: number; accrued: number; rate: number }[]
}

/** GET /funds/stage1_fund/staking */
export type StatsStage1Staking = {
  accrued: number
  programs: { id: string; name: string; status: string; snapshots: { block: number; total: number }[] }[]
}

/** One account of GET /funds/stage1_fund/participants (the whole list, largest received first). */
export type StatsStage1Participant = {
  stake_address: string
  withdrawn: Amounts
  dropped: Amounts
  /** withdrawn + dropped. */
  received: Amounts
  /** Null when the participant got no drop (dropped 0). */
  drop: { tx: string; address: string; time: number } | null
  /** [tx, unix time, XRAY v1, xDIAMOND], oldest first. */
  withdrawals: [string, number, number, number][]
}

export type StatsGithub = {
  author: string
  author_avatar: string
  author_url: string
  branch_name: string
  branch_url: string
  date: string
  message: string
  repo_name: string
  repo_private: boolean
  sha: string
  url: string
}

export type LatestUpdate = { date: string; items: string[] }

export type RoadmapYear = {
  year: string
  title: string
  data: {
    status: "in_progress" | "completed"
    title: string
    description?: string
    areas?: string[]
    items?: { status: "in_progress" | "awaiting" | "completed"; type: string; description: string }[]
  }[]
}
