import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

type PageBackButtonProps = {
  href: string
  label: string
}

export function PageBackButton({ href, label }: PageBackButtonProps) {
  return (
    <Button asChild variant="outline" className="rounded-full px-5">
      <Link href={href}>
        <ArrowLeft aria-hidden="true" className="mr-2 h-4 w-4" />
        {label}
      </Link>
    </Button>
  )
}
