import SiteDocument from "../SiteDocument";
import { defaultLocale } from "@/i18n/config";

export { metadata, viewport } from "../SiteDocument";

export default function EntryLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument locale={defaultLocale}>{children}</SiteDocument>;
}
