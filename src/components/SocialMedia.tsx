import type { CSSProperties } from "react"
import { normalizeImagePath } from "@rspress/core/runtime"
import { Arrow } from "./ui"

// The only official XRAY/Network channels. Icons are single-color marks in public/social, drawn in the text color.
const CHANNELS = [
  { icon: "x", social: "X", username: "@xray_network", url: "https://x.com/xray_network" },
  { icon: "telegram", social: "Telegram", username: "@xray_community", url: "https://t.me/xray_community" },
  { icon: "discord", social: "Discord", username: "XRAY/Network", url: "https://discord.gg/WhZmm46APN" },
  { icon: "bluesky", social: "Bluesky", username: "@xray-network", url: "https://bsky.app/profile/xray-network.bsky.social" },
  { icon: "medium", social: "Medium", username: "@xray-network", url: "https://xray-network.medium.com" },
  { icon: "youtube", social: "YouTube", username: "@xray-network", url: "https://www.youtube.com/@xray-network" },
  { icon: "github", social: "GitHub", username: "@xray-network", url: "https://github.com/xray-network" },
]

export default function SocialMedia() {
  return (
    <nav className="wiki-social rp-not-doc" aria-label="Official channels">
      {CHANNELS.map((channel) => (
        <a key={channel.social} className="wiki-social__item" href={channel.url} target="_blank" rel="noopener noreferrer">
          <span
            className="wiki-social__icon"
            aria-hidden="true"
            style={{ "--icon": `url("${normalizeImagePath(`/social/${channel.icon}.svg`)}")` } as CSSProperties}
          />
          <span className="wiki-social__name">
            <small>{channel.username}</small>
            {channel.social}
          </span>
          <span className="wiki-social__arrow" aria-hidden="true">
            <Arrow out />
          </span>
        </a>
      ))}
    </nav>
  )
}
