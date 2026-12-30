import "server-only";
import { SITE, type PublicSettings } from "@/content/site";
import { createServiceClient } from "@/lib/supabase/service";

/** Endereço padrão do aviso à clínica, o mesmo da migration 0035. */
export const DEFAULT_NOTIFICATION_EMAIL = "contato@centroauditivoplenitude.com.br";
/** Prazo padrão para reagendar ou cancelar pelo link, o mesmo da migration 0008. */
export const DEFAULT_DEADLINE_HOURS = 24;

/** O que os e-mails usam de `settings`: os dados públicos, o endereço do aviso e o prazo do link. */
export type EmailSettings = PublicSettings & {
  notification_email: string;
  reschedule_deadline_hours: number;
};

/** Lê a linha de settings. Lança ou devolve null quando não há dado. */
export type EmailSettingsFetcher = () => Promise<Partial<EmailSettings> | null>;

export const FALLBACK_EMAIL_SETTINGS: EmailSettings = {
  ...SITE,
  notification_email: DEFAULT_NOTIFICATION_EMAIL,
  reschedule_deadline_hours: DEFAULT_DEADLINE_HOURS,
};

const COLUMNS = Object.keys(FALLBACK_EMAIL_SETTINGS).join(", ");

/** `settings` pelo service role: `notification_email` não está na view pública. */
const fetchFromDatabase: EmailSettingsFetcher = async () => {
  const { data, error } = await createServiceClient()
    .from("settings")
    .select(COLUMNS)
    .eq("id", 1)
    .abortSignal(AbortSignal.timeout(3000))
    .maybeSingle();
  if (error) throw error;
  return data as Partial<EmailSettings> | null;
};

/**
 * Settings dos e-mails. Nunca falha: sem banco, usa `content/site.ts` e o endereço padrão
 * do aviso (edge case de settings, AD-006).
 */
export async function emailSettings(
  fetcher: EmailSettingsFetcher = fetchFromDatabase,
): Promise<EmailSettings> {
  try {
    const row = await fetcher();
    if (!row) return FALLBACK_EMAIL_SETTINGS;
    const defined = Object.fromEntries(
      Object.entries(row).filter(
        ([key, value]) => key in FALLBACK_EMAIL_SETTINGS && value !== undefined && value !== null,
      ),
    ) as Partial<EmailSettings>;
    // A coluna aceita texto vazio: sem endereço, o aviso vai ao padrão (DO-04).
    if (!defined.notification_email?.trim()) delete defined.notification_email;
    return { ...FALLBACK_EMAIL_SETTINGS, ...defined };
  } catch (error) {
    console.warn("e-mail: usando content/site.ts porque settings não foi lido", error);
    return FALLBACK_EMAIL_SETTINGS;
  }
}
