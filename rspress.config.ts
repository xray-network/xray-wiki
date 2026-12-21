import { defineConfig } from "@rspress/core"

const sidebar = [
  { text: "Home", link: "/" },
  {
    text: "XRAY/Network",
    collapsible: true,
    collapsed: false,
    items: [
      { text: "About", link: "/about" },
      { text: "Tokenomics", link: "/tokenomics" },
      { text: "Roadmap", link: "/roadmap" },
      { text: "Stats", link: "/stats" },
      { text: "Socials", link: "/social-media" },
    ],
  },
  {
    text: "Products",
    collapsible: true,
    collapsed: true,
    items: [
      { text: "Overview", link: "/products/" },
      {
        text: "XRAY/App",
        collapsible: true,
        collapsed: true,
        items: [
          { text: "Overview", link: "/products/xray-app" },
          { text: "Get the App", link: "/products/xray-app/get-the-app" },
        ],
      },
      { text: "XRAY/Vault", link: "/products/xray-vault" },
      { text: "XRAY/ID", link: "/products/xray-id" },
      { text: "XRAY/Token", link: "/products/xray-token" },
    ],
  },
  {
    text: "Mini Apps",
    collapsible: true,
    collapsed: true,
    items: [
      { text: "Overview", link: "/mini-apps/" },
      { text: "Mini Apps List", link: "/mini-apps/list" },
      { text: "XRAY/Graph", link: "/xray-graph" },
      { text: "XRAY/Stake", link: "/xray-stake" },
    ],
  },
  {
    text: "Blockchains",
    collapsible: true,
    collapsed: true,
    items: [
      { text: "Overview", link: "/blockchains/" },
      { text: "Cardano", link: "/blockchains/cardano" },
      { text: "Midnight", link: "/blockchains/midnight" },
      { text: "Bitcoin", link: "/blockchains/bitcoin" },
      { text: "Ethereum", link: "/blockchains/ethereum" },
      { text: "Base", link: "/blockchains/base" },
      { text: "Solana", link: "/blockchains/solana" },
      { text: "TON", link: "/blockchains/ton" },
    ],
  },
  {
    text: "Developers",
    collapsible: true,
    collapsed: true,
    items: [
      { text: "Get Started", link: "/developers/" },
      {
        text: "Tools",
        collapsible: true,
        collapsed: true,
        items: [
          { text: "XRAY/Libs SDK", link: "/developers/xray-libs" },
          { text: "XRAY/Design", link: "/developers/xray-design" },
          { text: "XRAY/Spectre", link: "/developers/xray-spectre" },
          { text: "Mini App Template React", link: "/developers/mini-app-template-react" },
          { text: "Publish Mini App", link: "/developers/publish-mini-app" },
        ],
      },
      {
        text: "APIs",
        collapsible: true,
        collapsed: true,
        items: [
          { text: "XRAY/Graph Data API", link: "/developers/xray-graph-api" },
          { text: "Mini App Registry API", link: "/developers/mini-app-registry-api" },
          { text: "Stats API", link: "/developers/stats-api" },
        ],
      },
      // Off-site: opens in a new tab, with a ↗ (wiki.css, "Sidebar: external links").
      { text: "GitHub", link: "https://github.com/xray-network" },
    ],
  },
  {
    text: "Legal",
    collapsible: true,
    collapsed: true,
    items: [
      // Off-site, as on the homepage (../homepage, app/site.ts): opens in a new tab, with a ↗.
      { text: "XRAY/Foundation", link: "https://xray.foundation" },
      { text: "Terms of Service", link: "/terms-of-service" },
      { text: "Privacy Policy", link: "/privacy-policy" },
      // These sites have their own Workers, so each link loads a new page.
      { text: "Brand", link: "/brand/" },
      { text: "Incidents", link: "/incidents/" },
    ],
  },
]

// The GitHub mark (24px grid), drawn at 18px in the text color.
const githubIcon =
  '<svg role="img" aria-label="View on GitHub" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.57v-2.04c-3.34.73-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.77-1.34-1.77-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.5 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.94 0-1.3.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.57A12 12 0 0 0 12 .3"/></svg>'

export default defineConfig({
  root: "src/pages",
  outDir: "build",
  base: "/",
  siteOrigin: "https://wiki.xraynetwork.io",
  icon: "/xray-x.svg",
  themeDir: "src/theme",
  // The wiki's own views (src/components) on top of the shared theme, loaded on every page.
  globalStyles: decodeURIComponent(new URL("./src/components/wiki.css", import.meta.url).pathname),
  title: "XRAY/Network Wiki",
  // The XRAY wordmark in each theme's text color (black on light, white on dark) with its orange ray; the product
  // name follows it inside the logo box (src/theme/NavTitle.tsx), so the logo and the name are one unit.
  logo: { light: "/xray-logo-light.svg", dark: "/xray-logo-dark.svg" },
  logoText: "Wiki",
  description: "The directory for XRAY projects, developer tools, standards, and mini apps.",
  // The share image is the brand's card (1200 x 630); the home-screen icon is the orange X on black.
  head: [
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:image", content: "https://wiki.xraynetwork.io/og.png" }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:image", content: "https://wiki.xraynetwork.io/og.png" }],
    ["link", { rel: "apple-touch-icon", href: "/xray-icon-180.png" }],
  ],
  route: { cleanUrls: true },
  themeConfig: {
    fallbackHeadingTitle: false,
    darkMode: "dark",
    // Off: the theme switch is our own (src/theme/SwitchAppearance.tsx) and draws the brand's ray instead.
    enableAppearanceAnimation: false,
    nav: [],
    // The GitHub icon in the top bar (in the menu on narrow screens): this wiki's repository. Our own mark, not
    // Rspress's: 18px beside the theme switch's 20px outline icons, and named for screen readers (Rspress's link has
    // no label).
    socialLinks: [{ icon: { svg: githubIcon }, mode: "link", content: "https://github.com/xray-network/xray-wiki" }],
    sidebar: { "/": sidebar },
  },
})
