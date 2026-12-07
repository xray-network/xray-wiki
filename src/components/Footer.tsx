import { useSidebar } from "@rspress/core/runtime"
import { Link } from "@rspress/core/theme-original"
import { openCookiePreferences } from "./Cookies"
import { Arrow } from "./ui"

type Node = { text?: string; link?: string; items?: Node[] }
type Column = { title: string; links: { text: string; link: string }[] }

/**
 * A footer link, the same as the sidebar's: through the router to a page of this wiki; an address it does not have
 * (another worker's, such as /brand/) loads in full, as Rspress's links do; another site (GitHub) opens in a new tab,
 * with a ↗.
 */
function PageLink({ page }: { page: { text: string; link: string } }) {
  if (page.link.startsWith("https://"))
    return (
      <a href={page.link} target="_blank" rel="noopener noreferrer">
        {page.text} <Arrow out />
      </a>
    )
  return <Link href={page.link}>{page.text}</Link>
}

/** The sidebar section whose pages go in the footer's bottom line instead of a column. */
const LEGAL = "Legal"

/**
 * Every column of the footer, read from the sidebar so the two never disagree: one per sidebar section, its pages in
 * order. A group inside a section (XRAY/Token, XRAY/App, Platform APIs) stays in the section's column, its pages in
 * place, the group's "Overview" named after the group. Pages at the top level (Home) open the first column.
 * The legal pages are left out of the columns and returned apart.
 */
function useColumns(): { columns: Column[]; legal: Column["links"] } {
  const sidebar = useSidebar() as Node[]
  const columns: Column[] = []
  const loose: Column["links"] = []
  for (const node of sidebar) {
    if (!node.items) {
      if (node.link && node.text) loose.push({ text: node.text, link: node.link })
      continue
    }
    const column: Column = { title: node.text ?? "", links: [] }
    for (const item of node.items) {
      if (item.items) {
        if (item.link && item.text) column.links.push({ text: item.text, link: item.link })
        for (const sub of item.items) {
          if (!sub.link || !sub.text) continue
          column.links.push({ text: sub.text === "Overview" ? (item.text ?? sub.text) : sub.text, link: sub.link })
        }
      } else if (item.link && item.text) column.links.push({ text: item.text, link: item.link })
    }
    columns.push(column)
  }
  if (columns[0]) columns[0].links.unshift(...loose)
  const legal = columns.find((column) => column.title === LEGAL)?.links ?? []
  return { columns: columns.filter((column) => column.title !== LEGAL && column.links.length > 0), legal }
}

/**
 * The footer at the end of the content column: every wiki page, in the sidebar's sections, as columns of links; under
 * a dashed line, the copyright on the left and, inline on the right, the legal pages and "Cookie Preferences", which
 * opens the cookie notice again. Styles: wiki.css, "Footer".
 */
export function Footer() {
  const { columns, legal } = useColumns()
  if (columns.length === 0) return null
  return (
    <footer className="wiki-footer">
      <nav className="wiki-footer__cols" aria-label="All pages">
        {columns.map((column) => (
          <div key={column.title} className="wiki-footer__col">
            <h2 className="wiki-footer__title">{column.title}</h2>
            <ul>
              {column.links.map((page) => (
                <li key={page.link}>
                  <PageLink page={page} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="wiki-footer__bottom">
        <span>© {new Date().getFullYear()} XRAY/Network</span>
        <nav className="wiki-footer__legal" aria-label="Legal">
          {legal.map((page) => (
            <PageLink key={page.link} page={page} />
          ))}
          <button type="button" onClick={openCookiePreferences}>
            Cookie Preferences
          </button>
        </nav>
      </div>
    </footer>
  )
}
