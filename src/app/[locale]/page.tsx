"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowRight,
  Award,
  Briefcase,
  Download,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { assistantAgents } from "@/lib/assistant-agents"
import { dedupeBy } from "@/lib/collection-utils"
import { certificationsData } from "@/lib/legacy-data"
import { withBasePath } from "@/lib/site"
import { contactInfo } from "@/lib/data"
import { Footer } from "@/components/Footer"
import { Game } from "@/components/Game"
import { SectionIntro } from "@/components/SectionIntro"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PortfolioSearch } from "@/components/PortfolioSearch"
import { Timeline } from "@/components/Timeline"

interface TimelineItem {
  type: "education" | "experience"
  date: string
  title: string
  subtitle: string
  description: string
  highlights?: string[]
  skills?: string[]
}

const fadeInUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

export default function PortfolioPage() {
  const t = useTranslations()
  const locale = useLocale()
  const homepageAgents = dedupeBy(assistantAgents, (agent) => agent.id).sort(
    (left, right) => left.sortOrder - right.sortOrder
  )

  const experienceData: TimelineItem[] = [
    {
      type: "experience",
      title: t("experience.analyst.title"),
      subtitle: t("experience.analyst.subtitle"),
      date: t("experience.analyst.date"),
      description: t("experience.analyst.description"),
      highlights: t.raw("experience.analyst.highlights") as string[],
      skills: t.raw("experience.analyst.skills") as string[],
    },
    {
      type: "experience",
      title: t("experience.intern.title"),
      subtitle: t("experience.intern.subtitle"),
      date: t("experience.intern.date"),
      description: t("experience.intern.description"),
      highlights: t.raw("experience.intern.highlights") as string[],
      skills: t.raw("experience.intern.skills") as string[],
    },
    {
      type: "experience",
      title: t("experience.teacher.title"),
      subtitle: t("experience.teacher.subtitle"),
      date: t("experience.teacher.date"),
      description: t("experience.teacher.description"),
      highlights: t.raw("experience.teacher.highlights") as string[],
      skills: t.raw("experience.teacher.skills") as string[],
    },
    {
      type: "experience",
      title: t("experience.dataAnalyst.title"),
      subtitle: t("experience.dataAnalyst.subtitle"),
      date: t("experience.dataAnalyst.date"),
      description: t("experience.dataAnalyst.description"),
      highlights: t.raw("experience.dataAnalyst.highlights") as string[],
      skills: t.raw("experience.dataAnalyst.skills") as string[],
    },
  ]

  const educationData: TimelineItem[] = [
    {
      type: "education",
      title: t("education.mtech.title"),
      subtitle: t("education.mtech.subtitle"),
      date: t("education.mtech.date"),
      description: t("education.mtech.description"),
    },
    {
      type: "education",
      title: t("education.bed.title"),
      subtitle: t("education.bed.subtitle"),
      date: t("education.bed.date"),
      description: t("education.bed.description"),
    },
    {
      type: "education",
      title: t("education.msc.title"),
      subtitle: t("education.msc.subtitle"),
      date: t("education.msc.date"),
      description: t("education.msc.description"),
    },
    {
      type: "education",
      title: t("education.bsc.title"),
      subtitle: t("education.bsc.subtitle"),
      date: t("education.bsc.date"),
      description: t("education.bsc.description"),
    },
  ]

  const metrics = [
    { value: "4+", label: t("home.metrics.experience") },
    { value: "500+", label: t("home.metrics.reports") },
    { value: "200+", label: t("home.metrics.tests") },
  ]

  const strengths = t.raw("home.strengths") as string[]
  const projects = [
    {
      title: t("projects.p1.title"),
      description: t("projects.p1.description"),
      tags: t.raw("projects.p1.tags") as string[],
    },
    {
      title: t("projects.p2.title"),
      description: t("projects.p2.description"),
      tags: t.raw("projects.p2.tags") as string[],
    },
    {
      title: t("projects.p3.title"),
      description: t("projects.p3.description"),
      tags: t.raw("projects.p3.tags") as string[],
    },
  ]

  const expertise = [
    { title: t("skills.marketAnalysis.title"), items: t.raw("skills.marketAnalysis.items") as string[] },
    { title: t("skills.energyTech.title"), items: t.raw("skills.energyTech.items") as string[] },
    { title: t("skills.dataTools.title"), items: t.raw("skills.dataTools.items") as string[] },
    { title: t("skills.technical.title"), items: t.raw("skills.technical.items") as string[] },
  ]

  const searchEntries = [
    ...projects.map((project, index) => ({
      id: `project-${index}`, title: project.title, group: t("nav.projects"),
      text: [project.description, ...project.tags].join(" · "),
    })),
    ...expertise.map((item, index) => ({
      id: `skill-${index}`, title: item.title, group: t("nav.skills"), text: item.items.join(" · "),
    })),
    ...[experienceData, educationData].flatMap(items => items.map((item, index) => ({
      id: `${item.type}-${index}`, title: item.title, group: t(`nav.${item.type}`),
      text: [item.subtitle, item.date, item.description, ...(item.highlights ?? []), ...(item.skills ?? [])].join(" · "),
    }))),
    ...certificationsData.map((cert, index) => ({
      id: `credential-${index}`, title: cert.title, group: t("search.credentials"),
      text: [cert.issuer, cert.date, cert.description].join(" · "),
    })),
  ]

  const openAgentConversation = (agent: (typeof assistantAgents)[number]) => {
    window.dispatchEvent(
      new CustomEvent("portfolio-chat:open", {
        detail: {
          agent: agent.id,
          draft: agent.starterPrompt,
        },
      })
    )
  }

  return (
    <div className="overflow-x-hidden bg-background">
      <main>
        <section id="home" className="relative scroll-mt-24 border-b bg-[#f3f6fb] dark:bg-[#0b1323]">
          <div className="mx-auto grid max-w-[1280px] items-center gap-9 px-6 pb-10 pt-24 sm:px-10 lg:grid-cols-[1.2fr_1fr] lg:gap-12 lg:pb-16 lg:pt-36">
            <div className="min-w-0">
              <p className="mb-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <MapPin size={16} className="text-blue-700 dark:text-blue-300" />
                {contactInfo.location}
              </p>
              <h1 className="font-display text-[clamp(3.7rem,7.6vw,7.35rem)] font-semibold leading-[1.05] text-[#122d56] dark:text-white">
                {t("hero.name")}
              </h1>
              <p className="mt-3 text-xl font-medium tracking-tight text-blue-800 sm:text-3xl dark:text-blue-300">
                {t("hero.title")}
              </p>
              <p className="mt-5 max-w-[555px] text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                {t("hero.description")}
              </p>
              <div className="my-7 flex flex-wrap gap-3 text-sm font-semibold">
                <a className="inline-flex items-center gap-2 rounded-lg bg-[#154aab] px-4 py-3.5 text-white hover:bg-blue-950 sm:px-6" href={`mailto:${contactInfo.email}`}>
                  <Mail size={17} />{t("home.primaryCta")}
                </a>
                <a className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-background px-4 py-3.5 hover:border-blue-600 sm:px-6 dark:border-slate-700"
                  href={withBasePath("/Vidya_Raut_Resume.md")} download="Vidya_Raut_Resume.md">
                  <Download size={17} />{t("hero.downloadResume")}
                </a>
              </div>
              <PortfolioSearch entries={searchEntries} />
            </div>
            <div className="relative isolate mx-auto w-full max-w-[485px]">
              <svg aria-hidden="true" viewBox="0 0 500 500" className="pointer-events-none absolute inset-0 -z-10 size-full">
                <defs>
                  <pattern id="dot-grid" width="16" height="16" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="1.8" fill="#4272b5" opacity=".52"/>
                  </pattern>
                </defs>
                <rect x="322" y="12" width="170" height="175" fill="url(#dot-grid)" />
                <rect x="5" y="301" width="160" height="190" fill="url(#dot-grid)" />
                <path d="M21 155Q21 68 108 68H406V446H21Z" fill="#174b9b" />
                <circle cx="414" cy="402" r="79" fill="#f19b5b" />
                <circle cx="96" cy="96" r="78" fill="none" stroke="#eb9658" strokeWidth="2"/>
              </svg>
              <div className="relative mx-auto aspect-square w-full">
                <div className="absolute inset-[8%] overflow-hidden rounded-bl-[26%] rounded-tr-[26%] border-[6px] border-white bg-muted shadow-xl dark:border-slate-800">
                  <Image
                    src={withBasePath("/home picture.jpeg")}
                    alt={t("hero.name")}
                    fill
                    className="origin-[center_25%] scale-[1.49] object-cover object-[center_35%]"
                    sizes="(max-width: 640px) 80vw, 410px"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="bg-[#112e57] text-white dark:bg-[#10203a]">
            <dl className="mx-auto grid max-w-[1260px] grid-cols-3 items-start divide-x divide-white/20 px-3 py-7 sm:px-8 sm:py-9">
              {metrics.map(metric => (
                <div key={metric.label} className="flex flex-col-reverse items-center justify-center gap-2 px-2 text-center md:flex-row-reverse md:gap-5 md:px-6 md:text-left">
                  <dt className="max-w-44 text-xs leading-snug text-blue-100 sm:text-base">{metric.label}</dt>
                  <dd className="text-3xl font-semibold tracking-tight text-[#ffb882] sm:text-5xl">{metric.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mx-auto grid max-w-[1280px] gap-9 px-6 py-12 sm:px-10 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <h2 className="font-display text-3xl font-semibold">{t("home.snapshotTitle")}</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">{t("home.snapshotBody")}</p>
              <p className="mt-4 text-sm font-medium text-primary">{t("home.focusLabel")}</p>
            </div>
            <div>
              <h2 className="font-display text-3xl font-semibold">{t("home.strengthsTitle")}</h2>
              <p className="mt-2 text-muted-foreground">{t("home.strengthsDescription")}</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm marker:text-primary">
                {strengths.map(strength => <li key={strength}>{strength}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section id="skills" className="relative scroll-mt-24 py-16 sm:py-24">
          <div className="absolute inset-0 bg-background -z-10" />
          <div className="container relative mx-auto px-4">
            <motion.div {...fadeInUp}>
              <SectionIntro
                eyebrow={t("skills.title")}
                title={t("home.expertiseTitle")}
                description={t("skills.description")}
                align="center"
              />
            </motion.div>

            <motion.div
              {...fadeInUp}
              transition={{ ...fadeInUp.transition, delay: 0.1 }}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto"
            >
              {expertise.map((item, index) => (
                <div id={`skill-${index}`} key={item.title} tabIndex={-1} className="portfolio-result">
                  <ExpertiseCard {...item} />
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        <section id="projects" className="relative scroll-mt-24 py-16 sm:py-24 border-b border-border/40 bg-background">
          <div className="container mx-auto px-6 md:px-8 max-w-7xl">
            <motion.div {...fadeInUp}>
              <SectionIntro
                eyebrow={t("projects.title")}
                title={t("home.projectsHeading")}
                description={t("projects.description")}
                align="left"
              />
            </motion.div>

            <div className="grid gap-8 lg:grid-cols-3">
              {projects.map((project, index) => (
                <motion.div
                  id={`project-${index}`}
                  tabIndex={-1}
                  key={project.title}
                  {...fadeInUp}
                  transition={{ ...fadeInUp.transition, delay: 0.1 * index }}
                  className="group portfolio-result"
                >
                  <div className="h-full border border-border/70 bg-background p-8 sm:p-10 transition-all duration-500 hover:border-foreground/20 hover:shadow-[0_20px_40px_rgba(0,0,0,0.04)]">
                    <div className="flex flex-col h-full">
                      <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-muted-foreground">
                        Project 0{index + 1}
                      </p>
                      <h3 className="mt-6 font-display text-2xl font-semibold leading-tight text-foreground sm:text-3xl group-hover:text-primary transition-colors duration-300">
                        {project.title}
                      </h3>
                      <p className="mt-4 flex-1 text-[15px] leading-relaxed text-muted-foreground font-light">
                        {project.description}
                      </p>
                      <div className="mt-10 flex flex-wrap gap-2.5">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="bg-secondary/50 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.15em] text-foreground/80 border border-border/40 rounded-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div {...fadeInUp} className="mt-16 sm:mt-20 flex justify-center lg:justify-end">
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-none px-10 border-foreground/20 bg-transparent hover:bg-foreground hover:text-background transition-all font-medium text-foreground h-14 tracking-wide text-sm"
              >
                <Link href={`/${locale}/projects`}>
                  {t("home.secondaryCta")}
                  <ArrowRight className="ml-3 h-4 w-4" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </section>

        <section id="agents" className="relative scroll-mt-24 py-16 sm:py-24">
          <div className="container mx-auto px-6 md:px-8 max-w-7xl">
            <motion.div {...fadeInUp}>
              <SectionIntro
                eyebrow="AI Agent Desk"
                title="A more helpful portfolio, not just a static one."
                description="Three specialist agents help recruiters, customers, and energy-sector visitors explore Vidya’s work, understand energy markets, and map her skills to real project needs. When OpenAI is configured, the market agent can use the newer Responses API path and live web-search tools for current market questions."
                align="left"
              />
            </motion.div>

            <div className="grid gap-6 lg:grid-cols-3">
              {homepageAgents.map((agent, index) => (
                <motion.div
                  key={agent.id}
                  {...fadeInUp}
                  transition={{ ...fadeInUp.transition, delay: 0.1 * index }}
                >
                  <div className="h-full border border-border/60 bg-background p-8 sm:p-10 transition-all duration-300 hover:border-foreground/20">
                    <div className="mb-8 inline-flex h-12 w-12 items-center justify-center border border-border/40 text-foreground">
                      <Sparkles className="h-5 w-5 opacity-70" />
                    </div>
                    <h3 className="font-display text-2xl font-medium tracking-tight text-foreground">
                      {agent.homepageTitle}
                    </h3>
                    <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground font-light">
                      {agent.homepageSummary}
                    </p>
                    <ul className="mt-8 grid gap-4 border-t border-border/40 pt-8">
                      {agent.capabilityBullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start text-sm leading-relaxed text-foreground/80 font-light"
                        >
                          <span className="mr-3 block mt-2 h-px w-2 bg-foreground/40 shrink-0" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      variant="outline"
                      className="mt-10 rounded-none w-full border-border/70 hover:bg-secondary/50 hover:border-foreground/30 transition-all font-medium uppercase tracking-widest text-[11px] h-12"
                      onClick={() => openAgentConversation(agent)}
                    >
                      Launch {agent.shortName}
                      <ArrowRight className="ml-3 h-3 w-3" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>

          </div>
        </section>

        <section className="relative py-16 sm:py-24 bg-background border-t border-border/40">
          <div className="container mx-auto px-6 md:px-8 max-w-7xl">
            <motion.div {...fadeInUp}>
              <SectionIntro
                eyebrow="Credentials & Research"
                title="Proof points beyond the timeline."
                description="Academic milestones, conference participation, and certification-style credentials that reinforce Vidya’s analytical and technical foundation."
                align="center"
              />
            </motion.div>

            <div className="grid gap-6 md:grid-cols-3">
              {certificationsData.map((cert, index) => (
                <motion.div
                  id={`credential-${index}`}
                  tabIndex={-1}
                  className="portfolio-result"
                  key={`${cert.title}-${cert.date}`}
                  {...fadeInUp}
                  transition={{ ...fadeInUp.transition, delay: 0.1 * index }}
                >
                  <div className="h-full border border-border/60 bg-background p-8 transition-colors hover:border-foreground/20 text-center sm:text-left">
                    <div className="mb-6 inline-flex h-12 w-12 items-center justify-center border border-border/50 text-foreground/70 sm:mx-0 mx-auto">
                      <Award className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-xl font-medium tracking-tight text-foreground">
                      {cert.title}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-muted-foreground font-light">
                      {cert.description}
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3 sm:justify-start justify-center">
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-foreground/70 border-b border-border/60 pb-1">
                        {cert.issuer}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-foreground/70 border-b border-border/60 pb-1">
                        {cert.date}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="experience" className="scroll-mt-24 py-16 sm:py-24">
          <div className="container mx-auto px-6 md:px-8 max-w-7xl">
            <motion.div {...fadeInUp}>
              <SectionIntro
                eyebrow={t("experience.title")}
                title={t("experience.title")}
                description={t("home.experienceNote")}
                align="left"
                className="mb-12"
              />
            </motion.div>
            <Timeline
              items={experienceData}
              title=""
              icon={Briefcase}
            />
          </div>
        </section>

        <section id="education" className="scroll-mt-24 py-16 sm:py-24 bg-background border-t border-border/40">
          <div className="container mx-auto px-6 md:px-8 max-w-7xl">
            <motion.div {...fadeInUp}>
              <SectionIntro
                eyebrow={t("education.title")}
                title={t("education.title")}
                description={t("home.educationNote")}
                align="left"
                className="mb-12"
              />
            </motion.div>
            <Timeline
              items={educationData}
              title=""
              icon={GraduationCap}
            />
          </div>
        </section>

        <section id="contact" className="relative scroll-mt-24 border-t border-border/40 bg-background py-16 sm:py-24 text-foreground">
          <div className="container relative mx-auto px-6 md:px-8 text-center max-w-4xl">
            <motion.div {...fadeInUp}>
              <SectionIntro
                eyebrow={t("contact.title")}
                title="Ready to optimize your next project?"
                description={t("contact.description")}
                align="center"
              />
              <Card className="rounded-4xl border-border bg-card shadow-xs">
                <CardContent className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                        {t("contact.infoTitle")}
                      </p>
                      <p className="text-base leading-7 text-foreground/80">
                        {t("home.contactNote")}
                      </p>
                    </div>

                    <div className="grid gap-3 text-sm text-foreground/80">
                      <a
                        href={`mailto:${contactInfo.email}`}
                        className="inline-flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 hover:border-primary/35 hover:text-primary"
                      >
                        <Mail className="h-4 w-4" />
                        {contactInfo.email}
                      </a>
                      <div className="inline-flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3">
                        <MapPin className="h-4 w-4" />
                        {contactInfo.location}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 sm:flex-col">
                    <Button asChild className="rounded-full">
                      <a href={`mailto:${contactInfo.email}`}>
                        <Mail className="mr-2 h-4 w-4" />
                        {t("home.primaryCta")}
                      </a>
                    </Button>
                    <Button asChild variant="outline" className="rounded-full">
                      <a
                        href={contactInfo.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Linkedin className="mr-2 h-4 w-4 text-[#0A66C2]" />
                        LinkedIn
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        <Game />
      </main>

      <Footer />
    </div>
  )
}
function ExpertiseCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="border-t border-border/60 pt-6 mt-4">
      <h3 className="font-display text-2xl font-medium tracking-tight text-foreground mb-6">
        {title}
      </h3>
      <ul className="grid gap-3 flex-wrap">
        {items.map((item) => (
          <li
            key={item}
            className="flex items-center text-[14px] leading-relaxed text-muted-foreground font-light tracking-wide before:content-[''] before:block before:w-1.5 before:h-px before:bg-foreground/40 before:mr-3"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
