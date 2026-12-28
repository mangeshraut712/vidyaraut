"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Search, X } from "lucide-react"
import { useTranslations } from "next-intl"

type SearchEntry = {
  id: string
  title: string
  group: string
  text: string
}

export function PortfolioSearch({ entries }: { entries: SearchEntry[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const composing = useRef(false)
  const [query, setQuery] = useState("")
  const t = useTranslations("search")

  function open() {
    dialog.current?.showModal()
    input.current?.select()
  }

  useEffect(() => {
    function onShortcut(event: KeyboardEvent) {
      if (composing.current || event.defaultPrevented || event.isComposing || event.keyCode === 229) return
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        // A second modal would leave the selected result behind the first one.
        if (!dialog.current?.open && document.querySelector("dialog:modal")) return
        open()
      }
    }
    window.addEventListener("keydown", onShortcut)
    return () => window.removeEventListener("keydown", onShortcut)
  }, [])

  const words = query.toLowerCase().trim().split(/\s+/)
  const matches = entries.filter(entry => {
    const text = [entry.group, entry.title, entry.text].join(" ").toLowerCase()
    return words.every(word => text.includes(word))
  })

  function goTo(id: string) {
    const target = document.getElementById(id)
    if (!target) return
    dialog.current?.close()
    window.location.hash = id
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: "start" })
  }

  return (
    <>
      <button type="button" onClick={event => {
        // WebKit can activate a button without focusing it. Give the native
        // dialog a return target without changing the Ctrl/Cmd+K shortcut.
        event.currentTarget.focus({ preventScroll: true })
        open()
      }} aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K"
        className="flex min-h-12 w-full max-w-md items-center gap-3 rounded-lg border border-slate-300 bg-background px-4 text-left text-sm shadow-xs transition hover:border-blue-600 dark:border-slate-700">
        <Search size={17} className="shrink-0 text-primary" />
        <span>{t("label")}</span>
        <kbd aria-hidden className="ml-auto hidden rounded border bg-muted px-2 py-0.5 text-xs text-muted-foreground sm:inline">⌘ / Ctrl K</kbd>
      </button>
      <dialog ref={dialog} aria-label={t("label")}
        onCancel={event => {
          // A platform close request can also arrive without a keydown.
          if (composing.current) event.preventDefault()
        }}
        className="fixed inset-0 m-auto w-[min(92vw,620px)] rounded-xl border border-border bg-background text-foreground shadow-2xl backdrop:bg-slate-950/60">
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <Search size={18} aria-hidden />
          <input type="search" ref={input} value={query} aria-label={t("label")} placeholder={t("label")}
            onCompositionStart={() => { composing.current = true }}
            onCompositionEnd={() => { composing.current = false }}
            onBlur={() => { composing.current = false }}
            onChange={event => setQuery(event.target.value)}
            onKeyDown={event => {
              if (event.defaultPrevented) return
              if (composing.current || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
                // Block native dialog dismissal while the input method owns Escape.
                if (event.key === "Escape") event.preventDefault()
                return
              }
              if (event.key === "Escape") {
                event.preventDefault()
                dialog.current?.close()
              }
              if (event.key === "Enter" && matches.length) {
                event.preventDefault()
                goTo(matches[0].id)
              }
            }}
            className="h-10 min-w-0 flex-1 bg-transparent px-1 text-base"
          />
          <button type="button" onClick={() => dialog.current?.close()} aria-label={t("close")} className="rounded-md p-2 hover:bg-muted">
            <X size={20}/>
          </button>
        </div>
        <p className="px-5 py-3 text-sm text-muted-foreground" role="status">
          {matches.length ? t("results", { count: matches.length }) : t("empty")}
        </p>
        <ul className="max-h-[55dvh] divide-y overflow-y-auto overscroll-contain">
          {matches.map(entry => (
            <li key={entry.id}>
              <button type="button" onClick={() => goTo(entry.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-muted focus-visible:bg-muted">
                <span>
                  <span className="mb-1 block text-xs font-semibold text-primary">{entry.group}</span>
                  <span className="block font-medium">{entry.title}</span>
                  <span className="mt-1 line-clamp-2 text-sm text-muted-foreground">{entry.text}</span>
                </span>
                <ArrowUpRight size={17} className="shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  )
}
