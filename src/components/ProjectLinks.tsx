export const projectLabels = {
  docs: "Read Full Documentation",
  miniApp: "Open Mini App",
  website: "Open Website",
  github: "View on GitHub",
  preview: "Live Preview",
  catalog: "Browse API Catalog",
  reference: "API Reference",
  openapi: "OpenAPI JSON",
} as const

type Action = { kind: keyof typeof projectLabels; href: string }

/** A different wiki has its own router. Load it in this tab and open external resources in a new tab. */
function ProjectLink({ action, primary }: { action: Action; primary?: boolean }) {
  const wiki = action.href.startsWith("https://wiki.xraynetwork.io/")
  return (
    <a
      className={`spectre-button spectre-button--${primary ? "primary" : "secondary"}`}
      href={action.href}
      target={wiki ? "_self" : "_blank"}
      rel={wiki ? undefined : "noopener noreferrer"}
    >
      {projectLabels[action.kind]}
    </a>
  )
}

export function ProjectLinks({ primary, secondary = [] }: { primary: Action; secondary?: Action | Action[] }) {
  const links = Array.isArray(secondary) ? secondary : [secondary]
  return (
    <div className="wiki-actions rp-not-doc">
      <ProjectLink action={primary} primary />
      {links.map((action) => <ProjectLink key={action.href} action={action} />)}
    </div>
  )
}
