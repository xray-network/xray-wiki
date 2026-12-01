import { defineConfig } from "@rspress/core"

export default defineConfig({
  root: "src/pages",
  outDir: "build",
  base: "/",
  siteOrigin: "https://wiki.xraynetwork.io",
  icon: "/xray-x.svg",
  themeDir: "src/theme",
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
  route: { cleanUrls: true, exclude: ["dev/**", "ecosystem-metrics.mdx", "github-updates.mdx", "install-app-pwa.mdx", "latest-updates.mdx", "mini-apps.mdx", "privacy-policy.mdx", "roadmap.mdx", "social-media.mdx", "terms-of-service.mdx", "xray-app.mdx", "xray-foundation.mdx", "xray-network.mdx", "xray-tokenomics.mdx", "xray-vault.mdx"] },
  themeConfig: {
    fallbackHeadingTitle: false,
    darkMode: "dark",
    enableAppearanceAnimation: false,
    nav: [],
    sidebar: {},
  }
})
