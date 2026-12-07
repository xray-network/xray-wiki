import { useEffect, useState } from "react"
import { Link } from "@rspress/core/theme-original"

/** Where the visitor's agreement is kept (this browser only). */
const STORAGE_KEY = "xray-wiki-cookies"
/** The event the footer's "Cookie Preferences" sends to open the notice again. */
const OPEN_EVENT = "xray-wiki:cookies"
/** Where "Deny and leave" goes. */
const LEAVE_URL = "https://www.google.com"

const hasAgreed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "agreed"
  } catch {
    return false
  }
}

/** Opens the cookie notice again (the footer's "Cookie Preferences"). */
export const openCookiePreferences = () => window.dispatchEvent(new Event(OPEN_EVENT))

/**
 * The cookie notice: a panel at the bottom of the window, over a band that fades the page out under it, saying the site uses cookies and that using it means agreeing,
 * with "Agree". It opens by itself until the visitor agrees (remembered in this browser), and again from the footer's
 * "Cookie Preferences"; opened that way after agreeing, it also offers "Deny and leave", which takes the visitor off the
 * site. Nothing renders on the server: the notice appears after the page loads. Styles: wiki.css, "Cookie notice".
 */
export function CookieNotice() {
  const [open, setOpen] = useState(false)
  const [agreed, setAgreed] = useState(false)

  useEffect(() => {
    const already = hasAgreed()
    setAgreed(already)
    if (!already) setOpen(true)
    const reopen = () => {
      setAgreed(hasAgreed())
      setOpen(true)
    }
    window.addEventListener(OPEN_EVENT, reopen)
    return () => window.removeEventListener(OPEN_EVENT, reopen)
  }, [])

  if (!open) return null

  const agree = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "agreed")
    } catch {
      // Storage refused (private mode): the notice closes for this visit only.
    }
    setAgreed(true)
    setOpen(false)
  }
  const leave = () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Nothing stored to clear.
    }
    window.location.assign(LEAVE_URL)
  }

  return (
    <div className="wiki-cookies" role="region" aria-label="Cookie notice">
      <div className="wiki-cookies__panel">
        <p>
          This website uses cookies. By using it, you agree to their use. See the{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>.
        </p>
        <div className="wiki-cookies__actions">
          {agreed && (
            <button type="button" className="spectre-button spectre-button--secondary" onClick={leave}>
              Deny and leave
            </button>
          )}
          <button type="button" className="spectre-button spectre-button--primary" onClick={agree}>
            Agree
          </button>
        </div>
      </div>
    </div>
  )
}
