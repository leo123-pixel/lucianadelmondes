"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type Ref,
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Button } from "@/components/ui/button";
import { COOKIES_CATEGORIAS } from "@/content/privacidade";
import {
  assinarConsentimento,
  assinarPreferencias,
  type Categorias,
  lerConsentimento,
  salvarConsentimento,
} from "@/lib/consent/consentimento";

type Vista = "inicio" | "escolher";

const SEM_ESCOLHA: Categorias = { estatistica: false, marketing: false };

/**
 * "sem" quando não há escolha válida guardada. No servidor, "sem": o aviso vem no primeiro HTML,
 * escondido por CSS até o script do `<head>` dizer que não há escolha (E14, QA-01); depois da
 * hidratação, a escolha guardada decide.
 */
function subscribe(onChange: () => void) {
  return assinarConsentimento(() => onChange());
}
const temEscolha = () => (lerConsentimento() ? "com" : "sem");
const temEscolhaNoServidor = () => "sem" as const;

/** `false` no HTML do servidor e durante a hidratação; `true` depois. */
const semAssinatura = () => () => {};
const noNavegador = () => true;
const noServidor = () => false;

/** Leva o foco ao início do conteúdo (o `<main id="conteudo">`), sem rolar a página. */
function focarConteudo() {
  const alvo = document.getElementById("conteudo") ?? document.querySelector("main");
  if (!(alvo instanceof HTMLElement)) return;
  if (!alvo.hasAttribute("tabindex")) alvo.setAttribute("tabindex", "-1");
  alvo.focus({ preventScroll: true });
}

/** Variável CSS com o espaço que o aviso aberto toma do fim da janela (ver `globals.css`). */
const VAR_ESPACO = "--aviso-cookies-espaco";
/** Folga entre o fim da página e o topo do aviso. */
const FOLGA = 12;

/**
 * Enquanto o aviso está aberto, a página ganha embaixo o espaço que ele ocupa, para o fim
 * dela (o rodapé com a identificação e "Preferências de cookies") rolar até acima dele
 * (CK-01, AC 8). Fechado, o espaço sai.
 */
function useEspacoDoAviso(aviso: RefObject<HTMLDivElement | null>, aberto: boolean) {
  useEffect(() => {
    const el = aviso.current;
    if (!aberto || !el) return;
    const raiz = document.documentElement;
    const medir = () => {
      const topo = el.getBoundingClientRect().top;
      const espaco = Math.max(0, Math.ceil(window.innerHeight - topo + FOLGA));
      raiz.style.setProperty(VAR_ESPACO, `${espaco}px`);
    };
    medir();
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(medir);
    observador?.observe(el);
    window.addEventListener("resize", medir);
    return () => {
      observador?.disconnect();
      window.removeEventListener("resize", medir);
      raiz.style.removeProperty(VAR_ESPACO);
    };
  }, [aviso, aberto]);
}

/** Mesmo estilo nos três botões (CK-01, AC 1): mesma variante, mesmo tamanho, sem movimento. */
const botao = "w-full motion-reduce:transition-none motion-reduce:hover:translate-y-0";

/**
 * Aviso de cookies (CK-01): aparece sem uma escolha guardada, no rodapé da janela, sem
 * fundo escuro nem bloqueio da página, e sem cobrir o botão flutuante do WhatsApp (que fica
 * à direita, embaixo): no celular o aviso fica acima dele; a partir de 768 px, à esquerda.
 * "Preferências de cookies" (no rodapé) o reabre em "Escolher" com a escolha guardada.
 */
export function AvisoCookies() {
  const estado = useSyncExternalStore(subscribe, temEscolha, temEscolhaNoServidor);
  const hidratado = useSyncExternalStore(semAssinatura, noNavegador, noServidor);
  // Fechado nesta página mesmo quando o navegador não guarda a escolha.
  const [dispensado, setDispensado] = useState(false);
  const [reaberto, setReaberto] = useState(0);
  const [vista, setVista] = useState<Vista>("inicio");
  const [marcas, setMarcas] = useState<Categorias>(SEM_ESCOLHA);
  const primeiraCaixa = useRef<HTMLInputElement>(null);
  const regiao = useRef<HTMLDivElement>(null);
  const tituloId = useId();

  // Sem escolha legível (armazenamento bloqueado), fechar vale só para a página aberta: a
  // cada nova página, também pelo menu, o aviso volta (Edge Cases).
  const pathname = usePathname();
  const [rota, setRota] = useState(pathname);
  if (rota !== pathname) {
    setRota(pathname);
    if (dispensado && !lerConsentimento()) setDispensado(false);
  }

  useEffect(
    () =>
      assinarPreferencias(() => {
        const guardada = lerConsentimento();
        setMarcas(
          guardada
            ? { estatistica: guardada.estatistica, marketing: guardada.marketing }
            : SEM_ESCOLHA,
        );
        setVista("escolher");
        setDispensado(false);
        setReaberto((n) => n + 1);
      }),
    [],
  );

  // Aberto pelo rodapé: o foco vai para a primeira caixa, para seguir no teclado.
  useEffect(() => {
    if (reaberto > 0) primeiraCaixa.current?.focus();
  }, [reaberto]);

  // O painel (`/admin`) só usa cookies necessários: nenhum aviso ali (AU-04, AC 3).
  const noPainel = pathname === "/admin" || !!pathname?.startsWith("/admin/");
  const aberto = !noPainel && !dispensado && (estado === "sem" || reaberto > 0);
  useEspacoDoAviso(regiao, aberto && hidratado);
  if (!aberto) return null;

  function salvar(categorias: Categorias) {
    salvarConsentimento(categorias);
    setDispensado(true);
    setReaberto(0);
    setVista("inicio");
    focarConteudo();
  }

  function escolher() {
    const guardada = lerConsentimento();
    setMarcas(
      guardada ? { estatistica: guardada.estatistica, marketing: guardada.marketing } : SEM_ESCOLHA,
    );
    setVista("escolher");
    // O botão "Escolher" some: o foco segue para a primeira caixa.
    setReaberto((n) => n + 1);
  }

  return (
    <div
      ref={regiao}
      role="region"
      aria-label="Aviso de cookies"
      aria-describedby={tituloId}
      data-surface="dark"
      data-aviso-cookies=""
      // Até a hidratação, o CSS esconde o aviso quando o script do <head> achou uma escolha.
      data-aviso-inicial={hidratado ? undefined : ""}
      className="fixed inset-x-3 bottom-[5.75rem] z-40 max-h-[60dvh] overflow-y-auto rounded-card border border-ouro/35 bg-(--color-surface-raised) p-5 shadow-raised md:right-[7.5rem] md:bottom-7 md:left-7 md:max-h-[calc(100dvh-4rem)] md:max-w-[56rem] md:p-7"
    >
      <p
        id={tituloId}
        className="m-0 text-[1.125rem] leading-normal text-(--color-text) md:text-body-sm"
      >
        Usamos cookies necessários para o site funcionar. Com o seu aceite, usamos também cookies de
        estatística e de marketing, para entender as visitas e medir os anúncios. Saiba mais na{" "}
        <Link
          href="/privacidade"
          className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)"
        >
          Política de privacidade
        </Link>
        .
      </p>

      {vista === "inicio" ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-3" data-aviso-botoes="">
          <Button
            variant="outline"
            className={botao}
            onClick={() => salvar({ estatistica: true, marketing: true })}
          >
            Aceitar todos
          </Button>
          <Button variant="outline" className={botao} onClick={() => salvar(SEM_ESCOLHA)}>
            Só os necessários
          </Button>
          <Button variant="outline" className={botao} onClick={escolher}>
            Escolher
          </Button>
        </div>
      ) : (
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            salvar(marcas);
          }}
        >
          <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
            <legend className="sr-only">Categorias de cookies</legend>
            <Categoria
              nome="Estatística"
              frase={COOKIES_CATEGORIAS.estatistica}
              marcada={marcas.estatistica}
              onChange={(v) => setMarcas((m) => ({ ...m, estatistica: v }))}
              inputRef={primeiraCaixa}
            />
            <Categoria
              nome="Marketing"
              frase={COOKIES_CATEGORIAS.marketing}
              marcada={marcas.marketing}
              onChange={(v) => setMarcas((m) => ({ ...m, marketing: v }))}
            />
          </fieldset>
          <div className="grid gap-3 sm:grid-cols-3">
            <Button variant="outline" type="submit" className={botao}>
              Salvar escolha
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

function Categoria({
  nome,
  frase,
  marcada,
  onChange,
  inputRef,
}: {
  nome: string;
  frase: string;
  marcada: boolean;
  onChange: (marcada: boolean) => void;
  inputRef?: Ref<HTMLInputElement>;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[1.125rem] leading-normal text-(--color-text) md:text-body-sm">
      <input
        ref={inputRef}
        type="checkbox"
        checked={marcada}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 size-6 shrink-0 cursor-pointer accent-ouro focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)"
      />
      <span>
        <strong className="font-semibold">{nome}:</strong> {frase}
      </span>
    </label>
  );
}
