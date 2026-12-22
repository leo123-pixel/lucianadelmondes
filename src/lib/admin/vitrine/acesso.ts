import "server-only";
import { redirect } from "next/navigation";
import { type Equipe, exigirEquipe } from "../equipe";
import { VITRINE } from "./enderecos";

/** Só o admin cadastra (AD-048): a recepção volta para a lista. O banco também recusa (RLS). */
export async function exigirAdminDaVitrine(): Promise<Equipe> {
  const equipe = await exigirEquipe();
  if (equipe.papel !== "admin") redirect(VITRINE);
  return equipe;
}
