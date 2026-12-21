import { useId, useRef, useState } from "react"
import { prompts } from "./prompts"
import { Icon, useClipboard } from "./ui"
import { WikiTabs } from "./WikiTabs"

function PromptEditor({ title, text, layout }: { title: string; text: string; layout: "hero" | "single" | "tabbed" }) {
  const id = useId()
  const field = useRef<HTMLTextAreaElement>(null)
  const [draft, setDraft] = useState(text)
  const [expanded, setExpanded] = useState(layout === "hero")
  const { state, onCopy } = useClipboard(draft, () => {
    field.current?.focus()
    field.current?.select()
  })

  const tabbed = layout === "tabbed"
  const reset = draft !== text && (
    <button
      type="button"
      onClick={() => {
        setDraft(text)
        field.current?.focus()
      }}
    >
      Reset
    </button>
  )
  const controls = (
    <div className="wiki-prompt__bar">
      {!tabbed && <label htmlFor={id}>{title}</label>}
      {!tabbed && reset}
      <button
        type="button"
        className="wiki-prompt__copy"
        disabled={!draft.trim()}
        onClick={onCopy}
        data-state={state}
      >
        <Icon name={state === "copied" ? "check" : "copy"} />
        <span aria-live="polite">{state === "copied" ? "Copied!" : "Copy Prompt"}</span>
      </button>
      {tabbed && reset}
      {layout !== "hero" && (
        <button
          type="button"
          className="wiki-prompt__toggle"
          aria-controls={id}
          aria-expanded={expanded}
          aria-label={expanded ? "Collapse prompt" : "Expand prompt"}
          onClick={() => {
            if (expanded && field.current) field.current.scrollTop = 0
            setExpanded(!expanded)
          }}
        >
          <span>{expanded ? "Collapse" : "Expand"}</span>
          <Icon name="chevronRight" />
        </button>
      )}
    </div>
  )

  return (
    <div className="wiki-prompt rp-not-doc">
      {!tabbed && controls}
      {state === "error" && <div role="status">Copy the selected text manually.</div>}
      <textarea
        ref={field}
        id={id}
        aria-label={tabbed ? title : undefined}
        data-collapsed={!expanded}
        value={draft}
        rows={layout === "hero" ? 3 : 12}
        spellCheck={false}
        onFocus={() => setExpanded(true)}
        onChange={(event) => setDraft(event.target.value)}
      />
      {tabbed && controls}
    </div>
  )
}

export function AskAI({ topic }: { topic: keyof typeof prompts }) {
  const options = prompts[topic]
  if (options.length === 1) return <PromptEditor {...options[0]} layout={topic === "home" ? "hero" : "single"} />

  return (
    <WikiTabs
      label="AI prompts"
      className="wiki-segments wiki-prompts rp-not-doc"
      labels={options.map((option) => option.title)}
      panels={options.map((option) => <PromptEditor key={option.title} {...option} layout="tabbed" />)}
    />
  )
}
