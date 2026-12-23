import type { CSSProperties, ReactNode } from "react"
import { Link } from "@rspress/core/theme"
import { Arrow } from "./ui"
import { projectLabels } from "./ProjectLinks"

/**
 * The home page's sections under the hero: one per menu category, each a heading over a ruled grid of cards. A section
 * leads with a featured card (the category's main page, full height on the left, the rest beside it). A list card
 * takes a whole row beside it: a head like a secondary card's, then its pages between dashed lines. Styles: wiki.css, "Home: categories".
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
  /** A whole row wide beside the featured card, like a list card. */
  wide?: boolean
}
/** A list card's entry: its name, then one line. */
type Item = Target & { name: string; text: string }
type Section = {
  id: string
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
    title: "XRAY/Network",
    lead: "Explore the project, trace token distribution and follow development.",
    more: { label: "About XRAY/Network", href: "/about" },
    featured: true,
    cards: [
      {
        title: "About",
        tag: "Start",
        href: "/about",
        text: "Learn how XRAY/App, mini apps, the API marketplace and developer libraries fit together.",
      },
      { title: "Tokenomics", tag: "Supply", href: "/tokenomics", text: "Fund allocations, transfers and participant records." },
      { title: "Roadmap", tag: "Plans", href: "/roadmap", text: "Explore milestones by era and development status." },
      { title: "Stats", tag: "Live data", href: "/stats", text: "Token supply, API traffic and staking by blockchain." },
      {
        title: "Socials",
        tag: "Community",
        href: "/social-media",
        text: "Official accounts and community channels.",
      },
    ],
  },
  {
    id: "products",
    title: "Products",
    lead: "Accounts, signing, digital identity and the XRAY token.",
    more: { label: "All products", href: "/products/" },
    featured: true,
    cards: [
      {
        title: "Overview",
        tag: "Start",
        href: "/products/",
        text: "Explore XRAY/App, XRAY/Vault, XRAY/ID and the XRAY token.",
      },
      {
        title: "XRAY/App",
        tag: "App",
        href: "/products/xray-app/",
        wiki: true,
        text: "View balances, transactions and mini apps for each account.",
      },
      {
        title: "XRAY/Vault",
        tag: "Signing",
        href: "/products/xray-vault/",
        wiki: true,
        text: "Remote transaction signing for connected wallets and apps.",
      },
      {
        title: "XRAY/ID",
        tag: "Identity",
        href: "/products/xray-id/",
        wiki: true,
        text: "An NFT name for receiving payments and sharing a personal page.",
      },
      {
        title: "XRAY/Token",
        tag: "Token",
        href: "/products/xray-token/",
        wiki: true,
        text: "Token utility, supply and distribution on Cardano.",
      },
    ],
  },
  {
    id: "mini-apps",
    title: "Mini Apps",
    lead: "Add wallets, explorers and other tools to individual accounts in XRAY/App.",
    more: { label: "All mini apps", href: "/mini-apps/list" },
    featured: true,
    cards: [
      {
        title: "Overview",
        tag: "Start",
        href: "/mini-apps/",
        text: "How mini apps work and how to add them to an account.",
      },
      {
        title: "Mini Apps List",
        tag: "Directory",
        href: "/mini-apps/list",
        text: "Find a mini app and open its project wiki.",
        wide: true,
      },
      {
        title: "XRAY/Graph",
        tag: "API Marketplace",
        href: "/mini-apps/xray-graph/",
        wiki: true,
        text: "Compare API providers, check endpoint pricing and track usage.",
      },
      {
        title: "XRAY/Stake",
        tag: "Staking",
        href: "/mini-apps/xray-stake/",
        wiki: true,
        text: "Compare pool stake in USD and track delegation rewards by blockchain.",
      },
    ],
  },
  {
    id: "blockchains",
    title: "Blockchain support",
    lead: "Explore native assets, accounts and mini apps by network.",
    more: { label: "All blockchains", href: "/blockchains" },
    featured: true,
    cards: [
      {
        title: "Blockchains",
        tag: "Overview",
        href: "/blockchains",
        text: "Compare network support and mini app activity.",
      },
      {
        title: "Cardano",
        tag: "Home of XRAY",
        meta: "ADA",
        href: "/blockchains/cardano",
        text: "XRAY token, stake pools and network activity on Cardano.",
        wide: true,
      },
      { title: "Midnight", tag: "Partner chain", meta: "NIGHT", href: "/blockchains/midnight", text: "Selective disclosure on a Cardano partner chain." },
      { title: "Bitcoin", tag: "Layer 1", meta: "BTC", href: "/blockchains/bitcoin", text: "Bitcoin payments and transaction history." },
      { title: "Ethereum", tag: "Layer 1", meta: "ETH", href: "/blockchains/ethereum", text: "Smart contracts and decentralized applications." },
      { title: "Base", tag: "Layer 2", meta: "ETH", href: "/blockchains/base", text: "An Ethereum layer 2 network for low-cost apps." },
      { title: "Solana", tag: "Layer 1", meta: "SOL", href: "/blockchains/solana", text: "A fast, low-fee chain for apps and payments." },
      { title: "TON", tag: "Layer 1", meta: "TON", href: "/blockchains/ton", text: "The Open Network, built around Telegram." },
    ],
  },
  {
    id: "developers",
    title: "Build on XRAY",
    lead: "Build with XRAY libraries, the SDK, APIs and tools for coding agents.",
    more: { label: "Get started", href: "/developers/" },
    featured: true,
    cards: [
      {
        title: "Get Started",
        tag: "Start",
        href: "/developers/",
        text: "Choose an SDK, start a mini app or connect to an API.",
      },
      {
        title: "Build Mini App",
        tag: "Guide",
        href: "/developers/build-mini-app",
        text: "Connect a project to XRAY/App and test it in XRAY/Builder.",
      },
      {
        title: "Publish Mini App",
        tag: "Guide",
        href: "/developers/publish-mini-app",
        text: "Prepare the production build, hosting and catalog details.",
      },
      {
        title: "Mini App Template React",
        tag: "Template",
        href: "/developers/xray-mini-app-template-react/",
        wiki: true,
        text: "A React and TypeScript starter project with Mini App Bridge examples.",
      },
      {
        title: "XRAY/Libs SDK",
        tag: "SDK",
        href: "/developers/xray-libs/",
        wiki: true,
        text: "XRAY/JS and the protocol libraries for TypeScript.",
      },
      {
        title: "XRAY/Graph Data API",
        tag: "API",
        href: "/developers/xray-graph-api",
        text: "Find an API, try a free request and pay for usage with a Graph balance.",
      },
      {
        title: "XRAY/Design",
        tag: "UI kit",
        href: "/developers/xray-design/",
        wiki: true,
        text: "A design protocol and copy-in UI kit for agents, in HTML and React.",
      },
      {
        title: "XRAY/Spectre",
        tag: "Agent protocol",
        href: "/developers/xray-spectre/",
        wiki: true,
        text: "Plans, code, evidence and your decisions, kept in step by your coding agent.",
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

/** Cards that take a whole row beside the featured card: list cards and wide ones. */
const isWide = (card: Card) => !!card.items || !!card.wide

/**
 * Column and row spans for the three-column grid, so every row is full: a featured card takes the left column for the
 * whole grid's height when at least three cards follow it (one row otherwise), the rest fill the two columns beside it
 * left to right (a wide or list card takes both), and the last card stretches over whatever its row has left. `mid` is the
 * column span on middle widths, two columns: the featured card and wide or list cards take a row, the rest go in pairs, and a
 * card left alone in its row (before a wide or list card, or the last) takes it.
 */
function spans(cards: Card[], featured: boolean) {
  const out: { col: number; row: number; mid: number }[] = []
  const rest = featured ? cards.slice(1) : cards
  const cells = rest.reduce((n, card) => n + (isWide(card) ? 2 : 1), 0)
  const rows = featured ? (rest.length >= 3 ? Math.ceil(cells / 2) : 1) : 0
  if (featured) out.push({ col: rest.length === 0 ? 3 : 1, row: rows, mid: 2 })
  const free = (r: number) => (r < rows ? 2 : 3)
  let r = 0
  let left = free(0)
  let paired = false
  rest.forEach((card, i) => {
    const last = i === rest.length - 1
    const width = isWide(card) ? Math.min(2, left) : 1
    const alone = !isWide(card) && !paired && (last || isWide(rest[i + 1]))
    out.push({ col: last ? left : width, row: 1, mid: isWide(card) || alone ? 2 : 1 })
    paired = !isWide(card) && !paired && !alone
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
              <h2 id={`${section.id}-title`}>{section.title}</h2>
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
                      <span className="wiki-card__meta">{card.meta ?? card.href}</span>
                      <span className="wiki-card__tag">{card.tag}</span>
                    </div>
                  )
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
                        {card.wiki ? projectLabels.docs : "Read more"} <span aria-hidden="true">
                          <Arrow out={isOutside(card.href)} />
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
