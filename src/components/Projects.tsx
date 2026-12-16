"use client"

import { useId, useRef } from "react"
import Link from "next/link"
import { X } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import type { useFeaturedProjects } from "@/lib/projects"

type Project = ReturnType<typeof useFeaturedProjects>[number]

export function ProjectDetails({ project, catalogue = false }: { project: Project; catalogue?: boolean }) {
  const t = useTranslations()
  const locale = useLocale()
  const titleId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-label={`${t("projects.viewProject")}: ${project.title}`}
        onClick={() => dialog.current?.showModal()}
        className="mt-6 min-h-11 self-start text-sm font-medium text-primary underline underline-offset-4"
      >
        {t("projects.viewProject")}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => trigger.current?.focus()}
        className="m-auto w-[min(90vw,32rem)] rounded-xl border border-border bg-background p-6 text-foreground shadow-xl backdrop:bg-black/55"
      >
        <div className="flex items-start justify-between gap-4">
          <h3 id={titleId} className="font-display text-3xl">{project.title}</h3>
          <button
            type="button"
            aria-label={t("projects.closeDetails")}
            className="grid size-11 shrink-0 place-items-center rounded-full border"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        <p className="mt-4 leading-relaxed">{project.description}</p>
        <ul className="my-5 flex flex-wrap gap-2">
          {project.tags.map(tag => <li key={tag} className="rounded-md bg-secondary px-3 py-1 text-sm">{tag}</li>)}
        </ul>
        <Link
          className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
          href={catalogue ? `/${locale}/#contact` : `/${locale}/projects/#${project.id}`}
        >
          {catalogue ? t("contact.title") : t("home.secondaryCta")}
        </Link>
      </dialog>
    </>
  )
}
