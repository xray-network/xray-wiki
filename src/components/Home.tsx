import { useEffect, useState, type CSSProperties, type ReactNode } from "react"
import { Link } from "@rspress/core/theme"
import createRegistryClient, { type RegistryTypes } from "@xray-network/xray-app-registry-client"
import type { Remote } from "./data"
import { Arrow, RemoteState } from "./ui"

/**
 * The home page's sections under the hero: one per menu category, each a heading over a ruled grid of cards. A section
 * leads with a featured card (the category's main page, full height on the left, the rest beside it). A list card
 * takes a whole row beside it: a head like a secondary card's, then the mini apps (read live from the registry)
 * between dashed lines. Styles: wiki.css, "Home: categories".
 *
 * Where a link goes decides how it opens: a page of this wiki (`/…`) through the router, another XRAY wiki on this
 * domain (`wiki: true`, a separate worker) with a full page load, anything else (`https://…`) in a new tab.
 */

type Target = { href: string; wiki?: boolean }
type Card = Target & {
  title: string
  text: string
  /** The mono tag on the right of the card's top row (orange). */
  tag: string
  /** The mono note on the left of the top row; the path by default. */
  meta?: string
  /** A list card, a whole row wide: these pages under its head. */
  items?: Item[]
  /** A list card of every mini app the registry lists. */
  miniApps?: boolean
}
/** A list card's entry: its name, then one line. */
type Item = Target & { name: string; text: string }
/** The XRAY/App mini app registry: the mini apps XRAY/App lists. */
const REGISTRY_URL = "https://mini-app-registry.xray.app"

/** A mini app as the registry lists it (`GET /api/v1/mini-apps`). */
type MiniApp =
  RegistryTypes.paths["/api/v1/mini-apps"]["get"]["responses"][200]["content"]["application/json"]["items"][number]

/**
 * Every mini app the registry lists, fetched in the browser after the page renders (the static build has no data),
 * with a retry. The registry answers reads from any origin.
 */
function useMiniApps(): Remote<MiniApp[]> {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<{ data?: MiniApp[]; loading: boolean; error: boolean }>({ loading: true, error: false })
  useEffect(() => {
    let active = true
    setState((previous) => ({ ...previous, loading: true, error: false }))
    createRegistryClient(REGISTRY_URL)
      .GET("/api/v1/mini-apps")
      .then(({ data, response }) => {
        if (!response.ok || !data) throw new Error(`Mini app registry: ${response.status}`)
        if (active) setState({ data: data.items, loading: false, error: false })
      })
      .catch(() => {
        if (active) setState({ loading: false, error: true })
      })
    return () => {
      active = false
    }
  }, [attempt])
  return { data: state.data, loading: state.loading, error: state.error, retry: () => setAttempt((n) => n + 1) }
}

type Section = {
  id: string
  eyebrow: string
  title: string
  lead: string
  more: Target & { label: string }
  /** The first card is the featured one. */
  featured?: boolean
  cards: Card[]
}

const isOutside = (href: string) => href.startsWith("https://")

const SECTIONS: Section[] = [
  {
    id: "general",
    eyebrow: "General",
    title: "XRAY/Network",
    lead: "What we build and why, where it is going, and how it is doing.",
    more: { label: "About XRAY/Network", href: "/about" },
    featured: true,
    cards: [
      {
        title: "XRAY/Network",
        tag: "About",
        href: "/about",
        text: "An open-source ecosystem across blockchains: one app for many chains, mini apps, a data API and libraries. At home on Cardano.",
      },
      { title: "Roadmap", tag: "Plans", href: "/roadmap", text: "Milestones, done and in progress." },
      { title: "Stats", tag: "Live data", href: "/stats", text: "The figures behind the network, as they change." },
      { title: "XRAY/Vault", tag: "Signing", href: "/xray-vault", text: "Remote signing; the keys stay on your device." },
      { title: "XRAY/ID", tag: "Identity", href: "/xray-id", text: "Your identity across the XRAY ecosystem, held as an NFT." },
      {
        title: "Socials",
        tag: "Community",
        href: "/social-media",
        text: "Where to find us: X, Telegram, Discord, Medium, YouTube and GitHub.",
      },
    ],
  },
  {
    id: "token",
    eyebrow: "XRAY/Token",
    title: "The XRAY token",
    lead: "The supply, the price and the four funds, how the token was distributed, and its tokenomics in depth.",
    more: { label: "Token overview", href: "/xray-token/" },
    featured: true,
    cards: [
      {
        title: "XRAY/Token",
        tag: "Token",
        href: "/xray-token/",
        text: "Supply, price and the four funds that hold the reserve, in one place.",
      },
      { title: "Distribution", tag: "Distribution", href: "/xray-token/distribution", text: "Stage 1, Stage 2 and incidents." },
      { title: "Tokenomics", tag: "Supply", href: "/xray-token/tokenomics", text: "The supply in depth: allocation, release and use." },
    ],
  },
  {
    id: "products",
    eyebrow: "XRAY/App",
    title: "XRAY/App",
    lead: "One app for every chain, and the mini apps inside it.",
    more: { label: "About XRAY/App", href: "/xray-app/" },
    featured: true,
    cards: [
      {
        title: "XRAY/App",
        tag: "App",
        href: "/xray-app/",
        text: "One app for every chain, with mini apps inside: wallets, assets, explorers, staking, swaps and more.",
      },
      {
        title: "Mini Apps",
        tag: "Mini apps",
        href: "/xray-app/mini-apps",
        text: "Focused tools that run inside XRAY/App.",
        miniApps: true,
      },
    ],
  },
  {
    id: "blockchains",
    eyebrow: "Blockchains",
    title: "Every chain in XRAY/App",
    lead: "The blockchains XRAY/App supports. XRAY/Network itself runs on Cardano today.",
    more: { label: "All blockchains", href: "/blockchains/" },
    featured: true,
    cards: [
      {
        title: "Cardano",
        tag: "Home of XRAY",
        meta: "ADA",
        href: "/blockchains/cardano",
        text: "Proof-of-stake smart contracts. Home of XRAY today: the token, the stake pools and XRAY/Graph.",
      },
      { title: "Midnight", tag: "Partner chain", meta: "NIGHT", href: "/blockchains/midnight", text: "Data protection on chain, a partner chain of Cardano." },
      { title: "Bitcoin", tag: "Layer 1", meta: "BTC", href: "/blockchains/bitcoin", text: "The first blockchain, and the largest by value." },
      { title: "Ethereum", tag: "Layer 1", meta: "ETH", href: "/blockchains/ethereum", text: "Smart contracts and the widest DeFi ecosystem." },
      { title: "Base", tag: "Layer 2", meta: "ETH", href: "/blockchains/base", text: "An Ethereum layer 2 network for low-cost apps." },
      { title: "Solana", tag: "Layer 1", meta: "SOL", href: "/blockchains/solana", text: "A fast, low-fee chain for apps and payments." },
      { title: "TON", tag: "Layer 1", meta: "TON", href: "/blockchains/ton", text: "The Open Network, built around Telegram." },
    ],
  },
  {
    id: "developers",
    eyebrow: "Developers",
    title: "Build on XRAY",
    lead: "Libraries, an SDK and a data API, all open source.",
    more: { label: "Get started", href: "/developers/" },
    featured: true,
    cards: [
      {
        title: "Get Started",
        tag: "Start",
        href: "/developers/",
        text: "Where to begin: the libraries, the data API and the code behind them.",
      },
      {
        title: "XRAY/Libs SDK",
        tag: "SDK",
        href: "/developers/xray-libs",
        text: "XRAY/JS and the protocol libraries for TypeScript.",
      },
      {
        title: "XRAY/Graph Data APIs",
        tag: "API",
        href: "/developers/blockchain-data-api",
        text: "Blockchain data for your app, Cardano first, from XRAY/Graph.",
      },
    ],
  },
]

type ToProps = Target & { className?: string; style?: CSSProperties; children: ReactNode; "data-featured"?: string }

/** A link that opens the right way for where it goes (see the top of this file). */
function To({ href, wiki, children, ...rest }: ToProps) {
  if (isOutside(href))
    return (
      <a {...rest} href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    )
  if (wiki)
    return (
      <a {...rest} href={href}>
        {children}
      </a>
    )
  return (
    <Link {...rest} href={href}>
      {children}
    </Link>
  )
}

const isList = (card: Card) => !!card.items || !!card.miniApps

/**
 * Column and row spans for the three-column grid, so every row is full: a featured card takes the left column for the
 * whole grid's height when at least three cards follow it (one row otherwise), the rest fill the two columns beside it
 * left to right (a list card takes both), and the last card stretches over whatever its row has left. `mid` is the
 * column span on middle widths, two columns: the featured card and list cards take a row, the rest go in pairs, and a
 * card left alone in its row (before a list card, or the last) takes it.
 */
function spans(cards: Card[], featured: boolean) {
  const out: { col: number; row: number; mid: number }[] = []
  const rest = featured ? cards.slice(1) : cards
  const cells = rest.reduce((n, card) => n + (isList(card) ? 2 : 1), 0)
  const rows = featured ? (rest.length >= 3 ? Math.ceil(cells / 2) : 1) : 0
  if (featured) out.push({ col: rest.length === 0 ? 3 : 1, row: rows, mid: 2 })
  const free = (r: number) => (r < rows ? 2 : 3)
  let r = 0
  let left = free(0)
  let paired = false
  rest.forEach((card, i) => {
    const last = i === rest.length - 1
    const width = isList(card) ? Math.min(2, left) : 1
    const alone = !isList(card) && !paired && (last || isList(rest[i + 1]))
    out.push({ col: last ? left : width, row: 1, mid: isList(card) || alone ? 2 : 1 })
    paired = !isList(card) && !paired && !alone
    left -= width
    if (left <= 0) left = free(++r)
  })
  return out
}

export function HomeSections() {
  return (
    <>
      {SECTIONS.map((section) => {
        const layout = spans(section.cards, !!section.featured)
        return (
          <section key={section.id} id={section.id} className="spectre-browse wiki-home-cat" aria-labelledby={`${section.id}-title`}>
            <div className="spectre-section-heading">
              <div>
                <span className="spectre-eyebrow">{section.eyebrow}</span>
                <h2 id={`${section.id}-title`}>{section.title}</h2>
              </div>
              <To className="spectre-text-link" href={section.more.href} wiki={section.more.wiki}>
                {section.more.label} <Arrow />
              </To>
            </div>
            <p>{section.lead}</p>

            <div className="wiki-cards-frame">
              <div className="wiki-cards">
                {section.cards.map((card, i) => {
                  const featured = !!section.featured && i === 0
                  const { col, row, mid } = layout[i]
                  const style = { "--col-span": col, "--row-span": row, "--mid-span": mid } as CSSProperties
                  const top = (
                    <div className="wiki-card__top">
                      <span className="wiki-card__meta">
                        {featured && <span className="wiki-card__dot" aria-hidden="true" />}
                        {card.meta ?? card.href}
                      </span>
                      <span className="wiki-card__tag">{card.tag}</span>
                    </div>
                  )
                  if (card.miniApps) return <MiniAppsCard key={card.title} card={card} top={top} style={style} />
                  if (card.items)
                    return (
                      <ListCard key={card.title} card={card} top={top} style={style}>
                        <ItemList items={card.items} />
                      </ListCard>
                    )
                  return (
                    <To
                      key={card.title}
                      className="wiki-card"
                      href={card.href}
                      wiki={card.wiki}
                      style={style}
                      data-featured={featured ? "" : undefined}
                    >
                      {top}
                      <h3>{card.title}</h3>
                      {card.text && <p>{card.text}</p>}
                      <span className="wiki-card__more">
                        {card.wiki ? "Open the wiki" : "Read more"} <span aria-hidden="true">
                          <Arrow out={card.wiki} />
                        </span>
                      </span>
                    </To>
                  )
                })}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

type ListCardProps = { card: Card; top: ReactNode; style: CSSProperties; children: ReactNode }

/**
 * A list card: a whole row wide. Its head is one link, like a secondary card (top row, title, line, "Read more"); under
 * a dashed line, its list (the children).
 */
function ListCard({ card, top, style, children }: ListCardProps) {
  return (
    <div className="wiki-card" data-list="" style={style}>
      <To className="wiki-list-head" href={card.href} wiki={card.wiki}>
        {top}
        <h3>{card.title}</h3>
        {card.text && <p>{card.text}</p>}
        <span className="wiki-card__more">
          Read more{" "}
          <span aria-hidden="true">
            <Arrow />
          </span>
        </span>
      </To>
      <div className="wiki-list-body">{children}</div>
    </div>
  )
}

/**
 * A list card's entries in two columns, filled left to right, then top to bottom, with dashed lines between. Each is
 * one link of the same height, lit on hover like a card: its underlined name, then its line, cut to one.
 */
function ItemList({ items }: { items: Item[] }) {
  return (
    <ul className="wiki-list">
      {items.map((item) => (
        <li key={item.href}>
          <To className="wiki-item" href={item.href} wiki={item.wiki}>
            <span className="wiki-item__head">
              <span className="wiki-item__name">{item.name}</span>
            </span>
            {item.text && <span className="wiki-item__text">{item.text}</span>}
          </To>
        </li>
      ))}
    </ul>
  )
}

/**
 * The mini apps card (XRAY/App): a list card of every mini app XRAY/App lists, read live from the registry. XRAY's own mini apps link to their wikis (/mini-apps/<id>/, separate workers); community ones to the app
 * itself. A placeholder while loading, a retry if the source is down.
 */
function MiniAppsCard({ card, top, style }: Omit<ListCardProps, "children">) {
  const remote = useMiniApps()
  const items: Item[] = (remote.data ?? []).map((app) => ({
    name: app.name,
    text: app.description,
    href: app.namespace === "xray" ? `/mini-apps/${app.id}/` : app.url,
    wiki: app.namespace === "xray",
  }))
  return (
    <ListCard card={card} top={top} style={style}>
      <RemoteState remote={remote} rows={3}>
        <ItemList items={items} />
      </RemoteState>
    </ListCard>
  )
}
