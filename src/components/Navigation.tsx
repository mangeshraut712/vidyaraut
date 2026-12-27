"use client"

import React, { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import { motion, AnimatePresence } from "framer-motion"
import {
  Briefcase,
  Code,
  Globe,
  GraduationCap,
  Home,
  Mail,
  Menu,
  Moon,
  Puzzle,
  Sparkles,
  Sun,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { withBasePath } from "@/lib/site"
import { cn } from "@/lib/utils"

// Keep exiting links out of the tab order while the closing animation finishes.
function MenuPresence({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div inert={!open}>
      <AnimatePresence>{children}</AnimatePresence>
    </div>
  )
}

export function Navigation() {
  const [menu, setMenu] = useState<"mobile" | "language" | null>(null)
  const isOpen = menu === "mobile"
  const isLangMenuOpen = menu === "language"
  const [scrolled, setScrolled] = useState(false)
  const mobileToggle = useRef<HTMLButtonElement>(null)
  const languageToggle = useRef<HTMLButtonElement>(null)
  const mobilePanel = useRef<HTMLDivElement>(null)
  const languagePanel = useRef<HTMLDivElement>(null)
  const { resolvedTheme, setTheme } = useTheme()
  const pathname = usePathname()
  const router = useRouter()
  const currentLocale = useLocale()
  const t = useTranslations("nav")
  const heroTitle = useTranslations("hero")("title")

  const isHomePage =
    pathname === `/${currentLocale}` || pathname === "/" || pathname === `/${currentLocale}/`

  const navigation = [
    { name: t("home"), href: "#home", icon: Home },
    { name: t("skills"), href: "#skills", icon: Sparkles },
    { name: t("projects"), href: "#projects", icon: Code },
    { name: t("experience"), href: "#experience", icon: Briefcase },
    { name: t("education"), href: "#education", icon: GraduationCap },
    { name: t("contact"), href: "#contact", icon: Mail },
    { name: t("game"), href: "#game", icon: Puzzle },
  ]

  const getSectionHref = (href: string) =>
    isHomePage || !href.startsWith("#")
      ? href
      : withBasePath(`/${currentLocale}${href}`)

  const toggleMenu = (button: HTMLButtonElement, target: "mobile" | "language") => {
    // A pointer click does not focus buttons in every browser. Keep Escape in the nav.
    button.focus({ preventScroll: true })
    setMenu(menu === target ? null : target)
  }

  const switchLanguage = (newLocale: string) => {
    const segments = pathname.split("/")
    segments[1] = newLocale
    router.push(segments.join("/") + window.location.search + window.location.hash)
    setMenu(null)
  }

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    if (!menu) return

    const toggle = menu === "mobile" ? mobileToggle.current : languageToggle.current
    const dismiss = () => {
      const panel = menu === "mobile" ? mobilePanel : languagePanel
      // Browsers may already have blurred the hidden control by the time resize runs.
      const active = document.activeElement
      const lostFocus = toggle && !toggle.offsetWidth && (active === toggle || active === document.body)
      if (lostFocus || panel.current?.contains(active)) {
        const trigger = languageToggle.current?.offsetWidth ? languageToggle : mobileToggle
        trigger.current?.focus({ preventScroll: true })
      }
      setMenu(null)
    }
    window.addEventListener("popstate", dismiss)
    // Container queries can switch layouts on text resize without a viewport change.
    const observer = new ResizeObserver(() => {
      if (toggle && !toggle.offsetWidth) dismiss()
    })
    if (toggle) observer.observe(toggle)
    return () => {
      window.removeEventListener("popstate", dismiss)
      observer.disconnect()
    }
  }, [menu])

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMenu(null)
    // Native section links update the fragment used by the language switcher.
    if (isHomePage || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return

    e.preventDefault()
    router.push(`/${currentLocale}${href}`)
  }

  return (
    <motion.nav
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented || !menu) return
        event.preventDefault()
        const trigger = isOpen ? mobileToggle : languageToggle
        trigger.current?.focus({ preventScroll: true })
        setMenu(null)
      }}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={cn(
        "@container fixed left-0 right-0 top-0 transition-colors duration-300 border-b",
        isOpen ? "z-[100000]" : "z-50",
        scrolled || !isHomePage
          ? "border-border bg-background shadow-xs"
          : "border-transparent bg-transparent"
      )}
    >
      <div className="container mx-auto px-2 @min-[20rem]:px-6 md:px-8 @min-[73.75rem]:min-w-[64rem]">
        <div className="flex h-16 md:h-20 items-center justify-between">
          <Link
            id="portfolio-home-link"
            aria-label="Vidya Raut"
            href={isHomePage ? "#home" : `/${currentLocale}`}
            onClick={isHomePage ? (e) => handleScrollTo(e, "#home") : undefined}
            className="group flex min-w-0 items-center gap-4"
          >
            <div className="relative h-10 w-10 shrink-0 overflow-hidden border border-foreground/10 bg-background">
              <Image
                src={withBasePath("/logo.png")}
                alt=""
                width={40}
                height={40}
                className="object-cover transition-transform group-hover:scale-110"
              />
            </div>
            <div className="hidden @min-[20rem]:block min-w-0 max-w-60 md:max-w-76 lg:max-w-[24rem]">
              <p className="truncate text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                Vidya Raut
              </p>
              <p className="line-clamp-1 text-sm font-medium leading-5 text-foreground/80 max-sm:hidden">
                {heroTitle}
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-1 @min-[73.75rem]:flex">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={getSectionHref(item.href)}
                onClick={(e) => handleScrollTo(e, item.href)}
                className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary/8 hover:text-foreground"
              >
                {item.name}
              </a>
            ))}

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="ml-2 rounded-full text-muted-foreground hover:bg-primary/5 hover:text-foreground"
              aria-label="Toggle theme"
            >
              <>
                <Sun className="hidden h-4 w-4 dark:block" />
                <Moon className="h-4 w-4 dark:hidden" />
              </>
            </Button>

            <div className="relative ml-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={(event) => toggleMenu(event.currentTarget, "language")}
                className="rounded-full text-muted-foreground hover:bg-primary/5 hover:text-foreground"
                ref={languageToggle}
                aria-expanded={isLangMenuOpen}
                aria-label="Change language"
              >
                <Globe className="h-4 w-4" />
              </Button>

              <MenuPresence open={isLangMenuOpen}>
                {isLangMenuOpen && (
                  <motion.div
                    ref={languagePanel}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 top-full mt-3 w-36 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xl"
                  >
                    {["en", "hi", "mr"].map((lang) => (
                      <button
                        key={lang}
                        onClick={() => switchLanguage(lang)}
                        className={cn(
                          "w-full px-4 py-2 text-left text-sm transition-colors hover:bg-primary/5 hover:text-primary",
                          currentLocale === lang
                            ? "bg-primary/5 font-bold text-primary"
                            : "text-muted-foreground"
                        )}
                      >
                        {lang === "en" ? "English" : lang === "hi" ? "Hindi" : "Marathi"}
                      </button>
                    ))}
                  </motion.div>
                )}
              </MenuPresence>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 @min-[73.75rem]:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="rounded-full text-muted-foreground hover:bg-primary/5 hover:text-foreground"
              aria-label="Toggle theme"
            >
              <>
                <Sun className="hidden h-4 w-4 dark:block" />
                <Moon className="h-4 w-4 dark:hidden" />
              </>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={(event) => toggleMenu(event.currentTarget, "mobile")}
              className="rounded-full text-muted-foreground hover:bg-primary/5 hover:text-foreground"
              aria-expanded={isOpen}
              ref={mobileToggle}
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      <MenuPresence open={isOpen}>
        {isOpen && (
          <motion.div
            ref={mobilePanel}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 overflow-hidden rounded-[1.75rem] border border-border bg-background shadow-2xl @min-[73.75rem]:hidden"
          >
            <div className="container mx-auto max-h-[calc(100dvh-6rem)] space-y-2 overflow-y-auto px-1 @min-[20rem]:px-4 py-4">
              {navigation.map((item) => {
                const Icon = item.icon
                return (
                  <a
                    key={item.name}
                    href={getSectionHref(item.href)}
                    onClick={(e) => handleScrollTo(e, item.href)}
                    className="flex items-center gap-3 rounded-2xl px-4 py-3 transition-colors hover:bg-primary/5 hover:text-primary"
                  >
                    <Icon className="h-5 w-5" />
                    <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{item.name}</span>
                  </a>
                )
              })}

              <div className="my-2 border-t border-border pt-3">
                <div className="px-4 py-2 text-sm font-semibold text-muted-foreground">
                  Language
                </div>
                <div className="grid grid-cols-3 gap-2 @min-[20rem]:px-4">
                  {["en", "hi", "mr"].map((lang) => (
                    <button
                      key={lang}
                      onClick={() => switchLanguage(lang)}
                      className={cn(
                        "rounded-lg border border-border/50 py-2 text-sm font-medium transition-colors",
                        currentLocale === lang
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-card text-foreground hover:bg-primary/5 hover:text-primary"
                      )}
                    >
                      {lang === "en" ? "EN" : lang === "hi" ? "HI" : "MR"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </MenuPresence>
    </motion.nav>
  )
}
