import { BarChart3, Battery, Sparkles } from "lucide-react"
import { useTranslations } from "next-intl"

// Keep project anchors stable across locales, search results and the catalogue.
export function useFeaturedProjects() {
  const t = useTranslations("projects")
  return [BarChart3, Battery, Sparkles].map((icon, index) => {
    const key = `p${index + 1}`
    return {
      id: `project-${index}`,
      title: t(`${key}.title`),
      description: t(`${key}.description`),
      tags: t.raw(`${key}.tags`) as string[],
      icon,
    }
  })
}
