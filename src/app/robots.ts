import type { MetadataRoute } from "next";
import { regrasDeRobots } from "@/lib/seo/indexacao";
import { ehProducao, urlDoSite } from "@/lib/seo/metadados";

/** `/robots.txt` (SE-02, AC 3 e 4): o ambiente decide se o site se indexa. */
export default function robots(): MetadataRoute.Robots {
  return regrasDeRobots(urlDoSite(), ehProducao());
}
