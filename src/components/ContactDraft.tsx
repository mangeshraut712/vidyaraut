"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { contactInfo } from "@/lib/data"
import { Button } from "@/components/ui/button"

export function ContactDraft() {
  const t = useTranslations("contact.form")
  const [draftUrl, setDraftUrl] = useState("")
  const field = "mt-2 block w-full rounded-lg border bg-background p-3"
  return (
    <form
      noValidate
      className="mt-6 grid gap-5 rounded-2xl border p-6 sm:grid-cols-2"
      onChange={event => {
        setDraftUrl("")
        const field = event.target
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
          field.setCustomValidity("")
        }
      }}
      onSubmit={event => {
        event.preventDefault()
        for (const key of ["name", "message"]) {
          const input = event.currentTarget.elements.namedItem(key)
          if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)) continue
          // Keep joiners in real names and emoji intact when building the draft.
          const visible = /[^\s\p{Default_Ignorable_Code_Point}]/u.test(input.value)
          input.setCustomValidity(input.value && !visible ? t("blank") : "")
        }
        // Refresh both custom errors before the browser checks all fields in order.
        if (!event.currentTarget.reportValidity()) return
        const data = new FormData(event.currentTarget)
        const subject = `Portfolio enquiry from ${data.get("name")}`
        const body = `Name: ${data.get("name")}\nReply to: ${data.get("email")}\n\n${data.get("message")}`
        setDraftUrl(`mailto:${contactInfo.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`)
      }}
    >
      <label>{t("name")}
        <input id="name" className={field} name="name" autoComplete="name" required maxLength={100} />
      </label>
      <label>{t("email")}
        <input id="email" className={field} type="email" name="email" autoComplete="email" required />
      </label>
      <label className="sm:col-span-2">{t("message")}
        <textarea id="message" className={field} name="message" rows={4} required maxLength={1500} />
      </label>
      <Button type="submit">{t("prepare")}</Button>
      <p role="status">
        {draftUrl && <>{t("ready")} <a className="underline" href={draftUrl}>{t("open")}</a></>}
      </p>
    </form>
  )
}
