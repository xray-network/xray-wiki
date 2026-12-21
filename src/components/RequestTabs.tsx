import { Children, isValidElement, type ReactNode } from "react"
import { WikiTabs } from "./WikiTabs"

/** Keep the two MDX fences intact so Rspress highlights and copies each example separately. */
export function RequestTabs({ label, children }: { label: string; children: ReactNode }) {
  const blocks = Children.toArray(children).filter(isValidElement)
  return <WikiTabs label={label} className="wiki-request" labels={["JS", "Curl"]} panels={blocks} />
}
