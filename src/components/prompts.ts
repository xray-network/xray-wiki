const wiki = "https://wiki.xraynetwork.io"
const developers = wiki + "/developers/"
const github = "https://github.com/xray-network/"
const template = developers + "xray-mini-app-template-react/"
const templateRepo = github + "xray-mini-app-template-react"
const sdk = developers + "xray-libs/js/"
const bridge = github + "xray-libs/tree/main/js/xray-js-mini-app-bridge"
const builder = developers + "build-mini-app"
const design = developers + "xray-design/"
const spectre = developers + "xray-spectre/"
const graph = developers + "xray-graph-api"
const graphCatalog = "https://graph.xray.app/explore"
const graphSchema = "https://graph.xray.app/output/api/openapi.json"
const registrySchema = "https://mini-app-registry.xray.app/api/openapi.json"

function prompt(title: string, goal: string, question: string, followUp: string, links: string[]) {
  return {
    title,
    text: [
      `${goal} First, just ask me ${question}. Wait for my reply before opening links or using tools.`,
      `After I reply, ${followUp}`,
      "Keep this a conversation unless I explicitly ask you to inspect my project, write code, run commands or make changes.",
      links.join("\n"),
    ].join("\n\n"),
  }
}

export const prompts = {
  home: [
    {
      title: "Ask AI",
      text: "Help me get started with XRAY/Network. First, just ask what I want to do and wait for my reply. Then suggest next steps and link to guides from https://wiki.xraynetwork.io/",
    },
  ],
  start: [
    prompt(
      "Build a Mini App",
      "I’m thinking about a mini app for XRAY/App.",
      "what I want to build and who will use it",
      "suggest a small first version, recommend the SDKs and APIs it needs, and explain how I could use the official Mini App Template React and test it in XRAY/Builder.",
      [developers, template, templateRepo, builder]
    ),
    prompt(
      "Explore the Ecosystem",
      "Help me understand the XRAY ecosystem.",
      "what I want to do with XRAY",
      "explain how XRAY/App, the Mini App Bridge, XRAY/Libs and XRAY/Graph relate to my goal. Distinguish host data from API data and point me to the most relevant guide.",
      [developers, sdk, graph]
    ),
  ],
  libs: [
    prompt(
      "Integrate SDK",
      "I’m considering XRAY/JS for a TypeScript project.",
      "what I want to do and which Cardano network I use",
      "recommend the relevant SDK methods and explain how to handle provider errors. If useful, walk me through reading the latest block number, epoch and hash.",
      [developers + "xray-libs", sdk, github + "xray-libs"]
    ),
    prompt(
      "Connect Mini App Bridge",
      "I want to understand the XRAY Mini App Bridge.",
      "what my React app needs from XRAY/App",
      "recommend the relevant bridge hooks and explain how to handle loading, account or theme changes, a missing account, an unavailable host and errors.",
      [sdk, bridge, template]
    ),
  ],
  template: [
    prompt(
      "Create Mini App",
      "I’m exploring the official React and TypeScript template for XRAY/App.",
      "what I want to build and who will use it",
      "suggest a first version and explain which template features, Mini App Bridge hooks and XRAY/Design patterns would help. Include how to test both themes, narrow screens and disconnected states.",
      [templateRepo, template, sdk, design]
    ),
    prompt(
      "Add Feature",
      "Help me plan a feature for my XRAY React mini app.",
      "which feature I have in mind and what success looks like",
      "suggest how it could fit the template’s routes, components and bridge hooks. Cover loading, empty and error states and how I could verify the feature in XRAY/Builder.",
      [template, templateRepo, bridge, builder]
    ),
    prompt(
      "Debug",
      "Help me troubleshoot my XRAY React mini app.",
      "which step fails and what error I see, with any secrets removed",
      "suggest the smallest diagnostic step. Consider Node.js, npm, SDK resolution and the development URL. Explain when the standalone “Not Connected” screen is expected and how to check the bridge in XRAY/Builder.",
      [template, templateRepo, builder, bridge]
    ),
  ],
  design: [
    prompt(
      "Apply XRAY Design",
      "I’m exploring XRAY/Design for my app.",
      "which screens I want to improve and what feels wrong",
      "recommend relevant tokens, typography, spacing and controls. Explain how to check keyboard navigation, focus visibility, both themes and narrow layouts.",
      [design, github + "xray-design"]
    ),
    prompt(
      "Create Component",
      "Help me plan a React component with XRAY/Design.",
      "which component I need and where it will appear",
      "point me to the closest XRAY/Design example and suggest a TypeScript interface, shared tokens, accessible names, keyboard interactions and tests.",
      [design, github + "xray-design", developers + "xray-design"]
    ),
  ],
  spectre: [
    prompt(
      "Set Up Spectre",
      "I’m considering XRAY/Spectre for my repository.",
      "what workflow I want and which contributor or agent instructions I already use",
      "explain the installation steps, possible conflicts with existing instructions and how to verify the setup and review a first task.",
      [spectre + "installation", spectre + "example", github + "xray-spectre"]
    ),
    prompt(
      "Plan a Feature",
      "Help me plan a feature with XRAY/Spectre.",
      "what behavior I want, what constraints apply and how I’ll judge success",
      "outline likely affected areas, implementation steps and ways to verify each outcome. Flag assumptions and open questions for review.",
      [spectre, spectre + "commands", spectre + "example"]
    ),
  ],
  publish: [
    prompt(
      "Prepare for Publishing",
      "Help me prepare my XRAY mini app for publishing.",
      "what my app does and which checks I’ve already completed",
      "suggest a prioritized checklist for bridge integration, metadata, icons, supported blockchains, responsive layouts and the production build. Separate documented requirements from recommendations. Leave publishing to me.",
      [developers + "publish-mini-app", developers + "mini-app-registry-api", registrySchema]
    ),
    prompt(
      "Debug in Builder",
      "Help me troubleshoot a local preview in XRAY/Builder.",
      "what happens when I open the preview and what the Event Log shows, with secrets removed",
      "suggest how to check the development URL, embedding, platform.getStatus and account updates. Explain how to confirm each result.",
      [builder, wiki + "/mini-apps/xray-builder/", bridge]
    ),
  ],
  graph: [
    prompt(
      "Integrate API",
      "I’m exploring XRAY/Graph for a TypeScript app.",
      "what data I need and which network I use",
      "recommend a free route from the catalog and link to the provider’s endpoint documentation. Explain the response, loading and error states, and how to test rate limiting.",
      [graph, graphCatalog, graphSchema]
    ),
    prompt(
      "Paid API Access",
      "Help me plan server-side access to a paid XRAY/Graph endpoint.",
      "which endpoint I need and how often I expect to use it",
      "explain the billing unit, price and server-side use of XRAY_GRAPH_TOKEN with X-XRAY-GRAPH-AUTH. Cover keeping credentials out of browser code and logs and testing failures with mocks. Ask before any billable request.",
      [graph, graphCatalog, graphSchema]
    ),
  ],
  registry: [
    prompt(
      "Build Mini App Catalog",
      "I’m planning a searchable XRAY mini app directory.",
      "who will use the directory and how they should find apps",
      "suggest a first version using the Mini App Registry API. Explain which fields support search, filters, icons, descriptions and 30-day sessions, how to form documentation and launch links, and how to handle empty results and failed requests.",
      [developers + "mini-app-registry-api", registrySchema, "https://mini-app-registry.xray.app/api/v1/mini-apps"]
    ),
  ],
  stats: [
    prompt(
      "Build Dashboard",
      "I’m planning a dashboard with the XRAY Stats API.",
      "who will use it and which metrics matter most",
      "recommend a small set of metrics and accessible charts. Explain the units for relevant price, supply, fund or stake pool data, UTC update times, cached results, loading states and retries.",
      [developers + "stats-api", "https://stats.xray.app/api/openapi.json", wiki + "/stats"]
    ),
  ],
}
