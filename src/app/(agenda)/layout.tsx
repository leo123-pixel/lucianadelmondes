import { LandingShell } from "@/components/site/landing-shell";

/** Layout da agenda (BK-03): a moldura das landings, com "Prefere conversar?" antes do número. */
export default function AgendaLayout({ children }: LayoutProps<"/">) {
  return <LandingShell phoneLabel="Prefere conversar?">{children}</LandingShell>;
}
