import { Link } from "@rspress/core/theme-original"

/**
 * The 404 page (Rspress's NotFoundLayout, replaced through src/theme/index.ts): the homepage's 404 text (label, title,
 * one line) and a button back to the wiki's home, at the top of the page and centered across it, with the XRAY robot
 * drawn as a dashed schematic on its left (it has pulled the plug out). Styles: wiki.css, "404".
 */
export function NotFound() {
  return (
    <main className="wiki-404">
      <div className="wiki-404__inner">
        <Robot />
        <div className="wiki-404__copy">
          <p className="wiki-404__label">404</p>
          <h1 className="wiki-404__title">Page not found</h1>
          <p className="wiki-404__lead">There is no page at this address. It may have moved.</p>
          <div className="wiki-404__actions">
            <Link className="spectre-button spectre-button--primary" href="/">
              Back to the wiki home
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

/**
 * The XRAY robot, strolling off: a big head with a wide visor and smiling eyes, fins rising out of its ear pods, a
 * short torso and sturdy legs, one arm up. It has pulled its own plug: the plug lies on the floor, its cable runs up to
 * the robot's side, and the wall outlet throws sparks. Every part is a dashed outline; the chest X and the sparks are
 * the only orange. The sparks fly out of the socket on staggered loops (styles, "404").
 */
function Robot() {
  return (
    <svg className="wiki-404__robot" viewBox="-42 44 414 320" aria-hidden="true">
      {/* Floor */}
      <path className="wiki-404__floor" d="M-36 358H366" />

      {/* Callout over the outlet */}
      <g className="wiki-404__guide">
        <path d="M-10 204V190M-16 190H-4" />
        <text x="-10" y="182" textAnchor="middle">
          ERR 404
        </text>
      </g>

      <g className="wiki-404__part">
        {/* Antennas: fins rising out of the ear pods, leaning outward */}
        <g transform="rotate(-18 131 100)">
          <rect x="124" y="52" width="14" height="50" rx="6" />
          <path d="M131 62V92" />
        </g>
        <g transform="rotate(18 309 100)">
          <rect x="302" y="52" width="14" height="50" rx="6" />
          <path d="M309 62V92" />
        </g>
        <rect x="124" y="100" width="14" height="40" rx="4" />
        <rect x="302" y="100" width="14" height="40" rx="4" />

        {/* Head: big, a wide visor, smiling eyes */}
        <rect x="138" y="70" width="164" height="110" rx="30" />
        <rect x="154" y="88" width="132" height="68" rx="22" />
        <path d="M182 128q10-13 20 0M238 128q10-13 20 0" />

        {/* Neck, a short torso with chest plate and status line, hips */}
        <rect x="208" y="180" width="24" height="8" rx="3" />
        <rect x="162" y="188" width="116" height="72" rx="18" />
        <rect x="190" y="202" width="60" height="32" rx="6" />
        <path d="M202 246H238" />
        <rect x="182" y="260" width="76" height="14" rx="6" />

        {/* Short legs: the right one planted, the left one stepping */}
        <rect x="226" y="274" width="34" height="62" rx="12" />
        <rect x="216" y="336" width="54" height="22" rx="7" />
        <g transform="rotate(34 199 272)">
          <rect x="182" y="270" width="34" height="54" rx="12" />
          <rect x="172" y="318" width="54" height="22" rx="7" />
        </g>

        {/* Left arm, up, the hand open */}
        <rect x="151" y="198" width="22" height="40" rx="8" transform="rotate(64 162 200)" />
        <rect x="116" y="214" width="22" height="34" rx="8" transform="rotate(172 127 216)" />
        <rect x="108" y="164" width="28" height="22" rx="6" transform="rotate(-10 122 175)" />

        {/* Right arm, swinging */}
        <g transform="rotate(-16 278 200)">
          <rect x="267" y="198" width="22" height="46" rx="8" />
          <rect x="264" y="244" width="28" height="20" rx="6" />
        </g>

        {/* The wall outlet, sparking */}
        <rect x="-30" y="210" width="40" height="40" rx="10" />
        <circle cx="-10" cy="230" r="12" />
        <circle cx="-15" cy="230" r="2.5" />
        <circle cx="-5" cy="230" r="2.5" />

        {/* The plug, pulled out, on the floor, and its cable up to the robot's side */}
        <rect x="20" y="332" width="30" height="24" rx="6" />
        <path d="M20 340H10M20 349H10M50 336L58 341V347L50 352" />
        <path d="M58 344C100 344 108 304 120 284C132 264 146 250 162 246" />
      </g>

      {/* The orange: the chest X, then the sparks out of the outlet */}
      <g className="wiki-404__accent">
        <path d="M209 207l22 22M231 207l-22 22" />
      </g>
      <circle className="wiki-404__flash" cx="-10" cy="230" r="4" />
      <g className="wiki-404__sparks">
        <path pathLength={1} d="M-2 223l14-18" />
        <path pathLength={1} d="M0 228l24-6" />
        <path pathLength={1} d="M0 233l24 6" />
        <path pathLength={1} d="M-2 238l14 18" />
        <path pathLength={1} d="M-12 220l-6-20" />
        <path pathLength={1} d="M-18 226l-20-8" />
      </g>
    </svg>
  )
}
