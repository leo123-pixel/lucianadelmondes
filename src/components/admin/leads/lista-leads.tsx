import { formatTime } from "@/lib/booking/timezone";
import { formatarDataComAno } from "@/lib/admin/agenda/periodo";
import { POR_PAGINA } from "@/lib/admin/banco";
import { conversa, mascararComFinal } from "@/lib/admin/contato";
import { ROTULO_LEAD } from "@/lib/admin/leads/lead";
import type { ListaDeLeads } from "@/lib/admin/leads/leitura";
import { CartaoTabela, Celula, Linha, Selo } from "../cartao-tabela";
import { BOTAO_CLARO } from "../estilos";
import { Paginas } from "../paginas";

const COLUNAS = [
  { nome: "Nome", largura: "13%" },
  { nome: "WhatsApp", largura: "14%" },
  { nome: "Modelo", largura: "15%" },
  { nome: "Origem", largura: "12%" },
  { nome: "Data", largura: "12%" },
  { nome: "Status", largura: "19%" },
  { nome: "Conversa", largura: "15%", oculto: true },
];

const endereco = (pagina: number) =>
  pagina === 1 ? "/admin/leads" : `/admin/leads?pagina=${pagina}`;

/** O cartão "Leads de aparelho" (VL-04). `novos`: os que chegaram nesta semana. */
export function ListaLeads({ lista, novos }: { lista: ListaDeLeads; novos: number }) {
  const { linhas, total, pagina } = lista;
  return (
    <div className="grid min-w-0 gap-5">
      <CartaoTabela
        id="leads"
        titulo="Leads de aparelho"
        larga
        nota={
          <p className="m-0 font-ui text-ui text-accent uppercase">
            {novos === 1 ? "1 novo esta semana" : `${novos} novos esta semana`}
          </p>
        }
        vazio={linhas.length === 0 ? "Nenhum lead por enquanto." : null}
        colunas={COLUNAS}
      >
        {linhas.map((l) => (
          <Linha key={l.id}>
            <Celula rotulo="Nome">{l.nome}</Celula>
            <Celula rotulo="WhatsApp">{mascararComFinal(l.whatsapp)}</Celula>
            <Celula rotulo="Modelo">{l.modelo ?? "Sem modelo"}</Celula>
            <Celula rotulo="Origem">{l.origem}</Celula>
            <Celula rotulo="Data">
              <time dateTime={l.quando}>
                {`${formatarDataComAno(l.quando)} ${formatTime(l.quando)}`}
              </time>
            </Celula>
            <Celula rotulo="Status">
              <Selo tom={l.status === "novo" ? "forte" : "neutro"}>{ROTULO_LEAD[l.status]}</Selo>
            </Celula>
            <Celula>
              <a
                href={conversa(l.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp de ${l.nome}`}
                className={BOTAO_CLARO}
              >
                WhatsApp
              </a>
            </Celula>
          </Linha>
        ))}
      </CartaoTabela>
      <Paginas
        anterior={pagina > 1 ? endereco(pagina - 1) : undefined}
        proxima={pagina * POR_PAGINA < total ? endereco(pagina + 1) : undefined}
      />
    </div>
  );
}
