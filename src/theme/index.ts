import "./theme.css"
import { createElement, forwardRef, Fragment } from "react"
import { Layout as DefaultLayout, Link as DefaultLink, type LayoutProps, type LinkProps } from "@rspress/core/theme-original"
import { NavTitle } from "./NavTitle"
import { PageArrows } from "./PageArrows"
import { NotFound } from "../components/NotFound"
import { Footer } from "../components/Footer"
import { CookieNotice } from "../components/Cookies"

export const Layout = (props: LayoutProps) =>
  createElement(DefaultLayout, {
    ...props,
    // The logo with the product name inside its box.
    navTitle: createElement(NavTitle),
    // Previous / next arrows on the right of the page title.
    beforeDocContent: createElement(Fragment, null, createElement(PageArrows), props.beforeDocContent),
    // The wiki's footer (src/components/Footer.tsx), at the end of the content column: every page, by section.
    afterDocFooter: createElement(Fragment, null, props.afterDocFooter, createElement(Footer)),
    // The cookie notice (src/components/Cookies.tsx), on every page.
    bottom: createElement(Fragment, null, props.bottom, createElement(CookieNotice)),
  })

// Each wiki is an independent app. Cross-wiki links must load its own router.
export const Link = forwardRef<HTMLAnchorElement, LinkProps>((props, ref) =>
  createElement(DefaultLink, {
    ...props,
    ref,
    ...(props.href?.startsWith("https://wiki.xraynetwork.io") ? { target: "_self" } : {})
  })
)
Link.displayName = "Link"

export { Sidebar } from "./Sidebar"
export * from "@rspress/core/theme-original"

// The 404 page: the wiki's own (src/components/NotFound.tsx), in place of Rspress's.
export { NotFound as NotFoundLayout }

// The theme switch's sun and moon (Rspress's SwitchAppearance takes IconSun and IconMoon from this theme): the
// XRAY/Design kit's outline icons, Heroicons v2.2.0 (MIT, Copyright (c) Tailwind Labs, Inc.). The fill Rspress
// passes is ignored.
const outlineIcon = (body: string) => {
  const Icon = ({ className }: { className?: string }) =>
    createElement("svg", {
      className,
      viewBox: "0 0 24 24",
      width: 20,
      height: 20,
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": true,
      dangerouslySetInnerHTML: { __html: body },
    })
  return Icon
}
export const IconSun = outlineIcon('<path d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"/>')
export const IconMoon = outlineIcon('<path d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"/>')
export { HeroArtwork } from "./hero/HeroArtwork"
// The theme switch with the brand's ray (SwitchAppearance.tsx) in place of Rspress's circle.
export { SwitchAppearance } from "./SwitchAppearance"
