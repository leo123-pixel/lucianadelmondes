import { LandingShell } from "@/components/site/landing-shell";

/** Layout das landings (PG-01 AC2): a moldura mínima, com o número sozinho no topo. */
export default function LandingLayout({ children }: LayoutProps<"/">) {
  return <LandingShell>{children}</LandingShell>;
}
