import { useId } from "react";
import { cx } from "@/lib/cx";

export const AUDIOGRAMA_LEGENDA = "Ilustrativo · cada audiograma é lido junto com a sua história";

/** Frequências do eixo horizontal, na posição x do viewBox 520 × 360. */
const FREQUENCIAS = [
  { x: 40, rotulo: "250" },
  { x: 120, rotulo: "500" },
  { x: 200, rotulo: "1k" },
  { x: 280, rotulo: "2k" },
  { x: 360, rotulo: "4k" },
  { x: 440, rotulo: "6k" },
  { x: 500, rotulo: "8k Hz" },
] as const;

/** Limiar ilustrativo em cada frequência medida (y no viewBox; mais baixo = pior). */
const PONTOS = [
  [40, 58],
  [120, 64],
  [200, 78],
  [280, 132],
  [360, 206],
  [440, 236],
] as const;

const NIVEIS = [20, 80, 140, 200, 260, 320];

const CURVA =
  "M40 58 C 90 60, 110 62, 120 64 S 190 70, 200 78 S 260 110, 280 132 S 340 190, 360 206 S 420 228, 440 236 L 500 250";

const DESCRICAO =
  "Curva ilustrativa de via aérea, de 250 Hz a 8 kHz: o limiar fica perto da faixa de audição normal nos sons graves, de 250 Hz a 1 kHz, e desce de forma progressiva a partir de 2 kHz até 8 kHz, nos sons agudos.";

type AudiogramaProps = { className?: string };

/** Audiograma ilustrativo da Home e da página de serviços. Não representa um exame real. */
export function Audiograma({ className }: AudiogramaProps) {
  const id = useId();
  const descricaoId = `${id}-descricao`;

  return (
    <figure
      className={cx(
        "m-0 flex flex-col gap-[18px] rounded-card border border-bronze/25 bg-raised p-6 md:p-10",
        className,
      )}
      data-audiograma=""
      data-surface="light"
    >
      <div className="flex justify-between font-ui text-[0.75rem] tracking-[0.14em] text-grafite-medio uppercase">
        <span>Audiograma</span>
        <span>Via aérea</span>
      </div>
      <svg
        viewBox="0 0 520 360"
        role="img"
        aria-label="Ilustração de um audiograma com a curva de limiar auditivo"
        aria-describedby={descricaoId}
        className="h-auto w-full"
      >
        <g stroke="var(--color-ouro)" strokeOpacity=".35" strokeWidth="1">
          {FREQUENCIAS.map(({ x }) => (
            <line key={`v${x}`} x1={x} y1="20" x2={x} y2="320" />
          ))}
          {NIVEIS.map((y) => (
            <line key={`h${y}`} x1="40" y1={y} x2="500" y2={y} />
          ))}
        </g>
        {/* Faixa de audição normal. */}
        <rect x="40" y="20" width="460" height="60" fill="var(--color-ouro)" fillOpacity=".08" />
        <path
          className="desenha-curva"
          pathLength={1}
          d={CURVA}
          fill="none"
          stroke="var(--color-bronze)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* A captura do celular desenha só a curva; os pontos entram a partir de 768 px. */}
        <g
          data-pontos=""
          className="max-md:hidden"
          fill="var(--color-surface-raised)"
          stroke="var(--color-bronze)"
          strokeWidth="2"
        >
          {PONTOS.map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="6" />
          ))}
        </g>
        <g
          fontFamily="var(--font-ui)"
          fontSize="12"
          fill="var(--color-grafite-medio)"
          aria-hidden="true"
        >
          {FREQUENCIAS.map(({ x, rotulo }) => (
            <text key={rotulo} x={x} y="344" textAnchor="middle" data-frequencia={rotulo}>
              {rotulo}
            </text>
          ))}
        </g>
      </svg>
      <p id={descricaoId} className="sr-only">
        {DESCRICAO}
      </p>
      <figcaption className="font-ui text-[0.8125rem] tracking-[0.1em] text-grafite-medio">
        {AUDIOGRAMA_LEGENDA}
      </figcaption>
    </figure>
  );
}
