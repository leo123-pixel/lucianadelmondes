import { z } from "zod";

// Valor vazio no .env conta como ausente.
const blankToUndefined = (value: unknown) => (value === "" ? undefined : value);
const required = <T extends z.ZodType>(schema: T) => z.preprocess(blankToUndefined, schema);
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(blankToUndefined, schema.optional());

export const publicSchema = z.object({
  NEXT_PUBLIC_SITE_URL: required(z.url()),
  NEXT_PUBLIC_SUPABASE_URL: required(z.url()),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: required(z.string()),
});

export const serverSchema = publicSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: required(z.string()),
  BOOKING_TOKEN_SECRET: required(z.string().min(32)),
  RESEND_API_KEY: optional(z.string()),
  EMAIL_FROM: optional(z.string()),
  MAILPIT_URL: optional(z.url()),
  CRON_SECRET: optional(z.string().min(32)),
  // Só nos testes: o servidor local no papel do domínio oficial (src/lib/seo/dominio.ts).
  DOMINIO_OFICIAL_DE_TESTE: optional(z.url()),
  // Ferramentas de medição (E13): opcionais; sem código, a ferramenta não carrega. O
  // navegador lê cada uma pelo nome em src/lib/analytics/ferramentas.ts.
  NEXT_PUBLIC_GA4_ID: optional(z.string()),
  NEXT_PUBLIC_META_PIXEL_ID: optional(z.string()),
  NEXT_PUBLIC_GOOGLE_ADS_ID: optional(z.string()),
  NEXT_PUBLIC_GOOGLE_ADS_LABEL_WHATSAPP_CLICK: optional(z.string()),
  NEXT_PUBLIC_GOOGLE_ADS_LABEL_PHONE_CLICK: optional(z.string()),
  NEXT_PUBLIC_GOOGLE_ADS_LABEL_BOOKING_COMPLETED: optional(z.string()),
  NEXT_PUBLIC_GOOGLE_ADS_LABEL_HEARING_AID_LEAD: optional(z.string()),
  NEXT_PUBLIC_GOOGLE_ADS_LABEL_FORM_SUBMITTED: optional(z.string()),
  ENABLE_DESIGN_SYSTEM: z.preprocess(
    blankToUndefined,
    z
      .enum(["1", "0", "true", "false"])
      .default("0")
      .transform((value) => value === "1" || value === "true"),
  ),
});

export type PublicEnv = z.infer<typeof publicSchema>;
export type ServerEnv = z.infer<typeof serverSchema>;

export function parseEnv<T extends z.ZodType>(schema: T, source: Record<string, unknown>) {
  const result = schema.safeParse(source);
  if (result.success) return result.data as z.infer<T>;
  const problems = result.error.issues.map((issue) => {
    const name = issue.path.join(".");
    return source[name] === undefined || source[name] === ""
      ? `${name} (ausente)`
      : `${name} (${issue.message})`;
  });
  throw new Error(`Variáveis de ambiente inválidas: ${problems.join(", ")}`);
}

let publicEnv: PublicEnv | undefined;
let serverEnv: ServerEnv | undefined;

/** Variáveis públicas. Cada uma é lida pelo nome literal para o Next embutir no bundle do navegador. */
export function getPublicEnv(): PublicEnv {
  publicEnv ??= parseEnv(publicSchema, {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  return publicEnv;
}

/** Todas as variáveis, só no servidor. */
export function getServerEnv(): ServerEnv {
  serverEnv ??= parseEnv(serverSchema, process.env);
  return serverEnv;
}
