import { redirect } from "next/navigation";
import { INICIO_DO_PAINEL } from "@/lib/admin/proxy";

/** `/admin` leva à Agenda enquanto o painel inicial não existe (AD-043, 6; AU-04, AC 4). */
export default function Painel() {
  redirect(INICIO_DO_PAINEL);
}
