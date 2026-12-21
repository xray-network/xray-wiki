type Action = { label: string; href: string }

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
      {action.label}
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
