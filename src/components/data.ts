import { useEffect, useRef, useState, type RefObject } from "react"

// Where the wiki's live data comes from.
/** XRAY/Stats API (xray-network/homepage, packages/stats-backend): token, tokenomics, pools, prices, Stage 1. */
export const STATS_API = "https://stats.xraynetwork.io/api"
/** XRAY/Graph service counters, server health and the funding list (not part of the Stats API). */
export const GRAPH_STATS = "https://graph.xray.app/output/stats"
export const PROJECTS_MAP = "https://raw.githubusercontent.com/xray-network/projects-map/refs/heads/main/data"

// One request per URL per page load: several views read the same endpoint (the tokenomics summary feeds the
// metrics, both stages and the dev fund).
const requests = new Map<string, Promise<unknown>>()

/** JSON from `url`, once per page load (a failed request is retried by the next call). */
export function request(url: string): Promise<unknown> {
  let pending = requests.get(url)
  if (!pending) {
    pending = fetch(url).then(async (response) => {
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
      return response.json()
    })
    // A failed request is not cached, so the next view (or a retry) asks again.
    pending.catch(() => requests.delete(url))
    requests.set(url, pending)
  }
  return pending
}

export type Remote<T> = {
  data: T | undefined
  loading: boolean
  error: boolean
  retry: () => void
}

/**
 * JSON from `url`, fetched in the browser after the page renders (the static build has no data). With `pick`, the
 * view keeps only part of the response, or loads more from it (pick may return a promise). With `lazy`, nothing is
 * fetched until the element holding `ref` is on screen: a hidden tab costs nothing until it is opened. While a new
 * `url` loads, `data` keeps the previous response.
 */
export function useRemote<T, R = T>(
  url: string,
  { pick, lazy = false }: { pick?: (raw: R) => T | Promise<T>; lazy?: boolean } = {}
): Remote<T> & { ref: RefObject<HTMLDivElement | null> } {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(!lazy)
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<{ data?: T; loading: boolean; error: boolean }>({ loading: true, error: false })
  const pickRef = useRef(pick)
  pickRef.current = pick

  useEffect(() => {
    if (visible || !ref.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [visible])

  useEffect(() => {
    if (!visible) return
    let active = true
    setState((previous) => ({ ...previous, loading: true, error: false }))
    request(url)
      .then((raw) => (pickRef.current ? pickRef.current(raw as R) : (raw as T)))
      .then((data) => {
        if (active) setState({ data, loading: false, error: false })
      })
      .catch(() => {
        if (active) setState({ loading: false, error: true })
      })
    return () => {
      active = false
    }
  }, [url, visible, attempt])

  return { ...state, data: state.data, ref, retry: () => setAttempt((n) => n + 1) }
}
