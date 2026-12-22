import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";
import type { ClienteDoPainel } from "./banco";

type Resposta = { corpo: unknown; status?: number; total?: number };

/** Só para testes: o cliente de verdade com a rede simulada, que guarda cada pedido. */
export function bancoDeTeste(responder: (url: URL, pedido: RequestInit) => Resposta) {
  const pedidos: URL[] = [];
  const cliente = createClient<Database>("http://banco.local", "chave", {
    auth: { persistSession: false },
    global: {
      fetch: async (entrada, init) => {
        const url = new URL(entrada instanceof Request ? entrada.url : String(entrada));
        pedidos.push(url);
        const { corpo, status = 200, total } = responder(url, init ?? {});
        return new Response(JSON.stringify(corpo), {
          status,
          headers: {
            "content-type": "application/json",
            ...(total === undefined ? {} : { "content-range": `0-0/${total}` }),
          },
        });
      },
    },
  });
  return { cliente: cliente as unknown as ClienteDoPainel, pedidos };
}
