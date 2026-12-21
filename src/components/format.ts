// Number, address and date formatting for the wiki's data views. No locale guessing: the wiki is in English.

type Quantity = number | string | bigint | null | undefined

/** 1234567 → "1,234,567". */
export const commas = (value: Quantity): string => {
  const str = (value ?? 0).toString()
  const [integer, fraction] = str.split(".")
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  return fraction === undefined ? grouped : `${grouped}.${fraction}`
}

/** 1234567 → "1.23M". */
export const compact = (value: Quantity): string => {
  const num = Number(value ?? 0)
  if (!Number.isFinite(num)) return "0"
  return Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 }).format(num)
}

/** Up to `digits` decimals, grouped: 1234.56789 → "1,234.568". */
export const decimal = (value: Quantity, digits = 3): string =>
  Number(value ?? 0).toLocaleString("en", { maximumFractionDigits: digits })

/** An on-chain integer quantity with its decimals applied, as a string (no float rounding): 1500000 → "1.500000". */
export const units = (quantity: Quantity, decimals = 6): string => {
  const raw = (quantity ?? 0).toString().replace(/^0+/, "")
  if (decimals <= 0) return commas(raw || "0")
  const integer = raw.length > decimals ? raw.slice(0, -decimals) : "0"
  const fraction = raw.slice(-decimals).padStart(decimals, "0")
  return `${commas(integer)}.${fraction}`
}

/** Convert lovelace to USD only when the price feed has a usable quote. */
export function cardanoUsd(lovelace: string | number, rate?: number | null): string {
  const ada = Number(lovelace) / 1_000_000
  if (rate == null || !Number.isFinite(rate) || rate <= 0 || !Number.isFinite(ada)) return "—"
  const dollars = ada * rate
  return dollars > 0 && dollars < 0.01 ? "<$0.01" : `$${compact(dollars)}`
}

/** A long hash or address, shortened in the middle: "stake1…shfd2nk". */
export const truncate = (value: string, start = 6, end = 6): string =>
  value.length <= start + end + 3 ? value : `${value.slice(0, start)}...${value.slice(-end)}`

const pad = (n: number) => String(n).padStart(2, "0")

/** dd/MM/yy, as the wiki has always shown dates. */
export const date = (value: number | string | Date): string => {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "—"
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(d.getFullYear()).slice(-2)}`
}

/** dd/MM/yy HH:mm:ss. */
export const dateTime = (value: number | string | Date): string => {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "—"
  return `${date(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/** A percentage with two decimals: 56.5612 → "56.56%". */
export const percent = (value: Quantity): string => `${Number(value ?? 0).toFixed(2)}%`

export const day = (value: string | number) =>
  new Date(typeof value === "number" ? value * 1000 : value).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  })

export const usd = (value?: number | null, digits = 0) => (value == null ? "—" : `$${decimal(value, digits)}`)

export function bytes(value: number) {
  const scale = ["B", "KB", "MB", "GB", "TB", "PB"]
  let i = 0
  while (value >= 1000 && i < scale.length - 1) {
    value /= 1000
    i++
  }
  return `${decimal(value, 2)} ${scale[i]}`
}
