"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { Copy } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"

export function CopyTextButton({ text, compact = false }: { text: string; compact?: boolean }) {
  const t = useTranslations("clipboard")
  const [state, setState] = useState<"idle" | "pending" | "done" | "failed">("idle")

  useEffect(() => {
    if (state !== "done") return
    const timer = window.setTimeout(() => setState("idle"), 1600)
    return () => window.clearTimeout(timer)
  }, [state])

  async function copy() {
    if (!text || state === "pending") return
    setState("pending")
    try {
      await navigator.clipboard.writeText(text)
      setState("done")
    } catch {
      setState("failed")
    }
  }

  const statusClass = compact ? "ml-2 text-xs" : "self-center text-sm"

  return (
    <>
      <button
        type="button"
        disabled={!text}
        aria-disabled={state === "pending" || !text}
        onClick={copy}
        className={compact
          ? "mt-2 inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-primary"
          : buttonVariants({ variant: "outline", className: "rounded-full" })}
      >
        <Copy aria-hidden="true" className={compact ? "h-3 w-3" : "mr-2 h-4 w-4"} />
        {compact ? t("copy") : t("copyText")}
      </button>
      <span role="status" className={state === "failed" ? "block w-full text-sm" : state === "done" ? statusClass : "sr-only"}>
        {state === "failed" ? t("manual") : state === "done" ? t("copied") : ""}
      </span>
    </>
  )
}
