import { defineConfig } from "@rspress/core"

// The wiki's own pages, by section. The sidebar and the home page's section blocks read the same order.
const sidebar = [
  { sectionHeaderText: "General" },
  { text: "XRAY Tokenomics", link: "/xray-tokenomics" },
  { text: "Ecosystem Metrics", link: "/ecosystem-metrics" },
  { text: "Roadmap", link: "/roadmap" },
  { text: "Latest Updates", link: "/latest-updates" },
  { text: "GitHub Updates", link: "/github-updates" },
  { text: "Social Media", link: "/social-media" },
  { text: "Install App (PWA)", link: "/install-app-pwa" },
  { sectionHeaderText: "Ecosystem" },
  { text: "XRAY/Network", link: "/xray-network" },
  { text: "XRAY/Foundation", link: "/xray-foundation" },
  { text: "XRAY/App", link: "/xray-app" },
  { text: "XRAY/Vault", link: "/xray-vault" },
  { text: "Mini Apps", link: "/mini-apps/" },
  { sectionHeaderText: "Developers" },
  { text: "XRAY/Builder", link: "/dev/xray-builder" },
  { text: "XRAY/Graph", link: "/dev/xray-graph" },
  { text: "XRAY/Vault", link: "/dev/xray-vault" },
  { text: "Mini Apps SDK", link: "/dev/mini-apps-sdk" },
  { text: "CardanoWeb3.js", link: "/dev/cardano-web3-js" },
  { sectionHeaderText: "Legal" },
  { text: "Terms of Service", link: "/terms-of-service" },
  { text: "Privacy Policy", link: "/privacy-policy" },
]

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
    enableAppearanceAnimation: false,
    nav: [],
    sidebar: { "/": sidebar },
  },
})
