// The sidebar and network statistics use the same order and URL slugs.
export const networks = {
  cardano: { name: "Cardano", asset: "ADA" },
  midnight: { name: "Midnight", asset: "NIGHT" },
  bitcoin: { name: "Bitcoin", asset: "BTC" },
  ethereum: { name: "Ethereum", asset: "ETH" },
  base: { name: "Base", asset: "ETH" },
  solana: { name: "Solana", asset: "SOL" },
  ton: { name: "TON", asset: "TON" },
} as const
