import type { MetadataRoute } from "next";
import { regrasDeRobots } from "@/lib/seo/indexacao";
import { noDominioOficial, urlDoSite } from "@/lib/seo/dominio";

/** `/robots.txt` (SE-02, AC 3; LN-02): só o domínio oficial aponta o sitemap. */
export default function robots(): MetadataRoute.Robots {
  return regrasDeRobots(urlDoSite(), noDominioOficial());
}
