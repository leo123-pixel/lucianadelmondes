import {
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useId,
} from "react";
import { cx } from "@/lib/cx";

/*
 * Campos de formulário (AP-04). Rótulo ligado ao campo, erro ligado por aria-describedby e
 * anunciado, alvo de pelo menos 44 px e texto de 18 px. As cores vêm da superfície
 * (data-surface): o mesmo campo serve no fundo grafite e no off-white.
 */

const labelClass = "font-ui text-ui tracking-[0.2em] text-(--color-text) uppercase";

const controlClass =
  "min-h-[52px] w-full rounded-[14px] border bg-(--color-surface-sunken) px-4 font-ui text-[1.125rem] text-(--color-text) outline-offset-2 focus-visible:outline-2 focus-visible:outline-(--color-accent-text)";

function borderFor(error?: ReactNode) {
  return error ? "border-(--color-accent-text)" : "border-(--color-border)";
}

/** Mensagem de erro do campo: marcada com "Atenção:" para não depender só da cor. */
function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="m-0 font-ui text-[1.125rem] text-(--color-accent-text)">
      <span className="font-medium">Atenção:</span> {children}
    </p>
  );
}

type TextFieldProps = {
  label: string;
  name: string;
  error?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "id" | "className" | "type"> & {
    type?: "text" | "tel" | "email" | "password" | "date" | "time" | "number" | "file";
  };

export function TextField({ label, name, error, type = "text", ...input }: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-erro`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        {...input}
        id={id}
        name={name}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cx(
          controlClass,
          type === "file" && "py-2.5 file:mr-4 file:cursor-pointer file:font-ui",
          borderFor(error),
        )}
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

type TextAreaFieldProps = {
  label: string;
  name: string;
  error?: ReactNode;
  /** Como preencher, abaixo do rótulo. */
  hint?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "name" | "id" | "className">;

export function TextAreaField({ label, name, error, hint, ...textarea }: TextAreaFieldProps) {
  const id = useId();
  const errorId = `${id}-erro`;
  const hintId = `${id}-dica`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {hint && (
        <p id={hintId} className="m-0 font-ui text-[1.125rem] text-(--color-text)">
          {hint}
        </p>
      )}
      <textarea
        {...textarea}
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={cx(hint && hintId, error ? errorId : undefined) || undefined}
        className={cx(controlClass, "py-3 leading-relaxed", borderFor(error))}
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

type SelectFieldProps = {
  label: string;
  name: string;
  error?: ReactNode;
  options: { value: string; label: string }[];
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "name" | "id" | "className" | "children">;

export function SelectField({ label, name, error, options, ...select }: SelectFieldProps) {
  const id = useId();
  const errorId = `${id}-erro`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <select
        {...select}
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cx(controlClass, borderFor(error))}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

type CheckboxFieldProps = {
  /** Texto ao lado da caixa; pode ter link, como o da política de privacidade. */
  label: ReactNode;
  name: string;
  error?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "id" | "className" | "type">;

export function CheckboxField({ label, name, error, ...input }: CheckboxFieldProps) {
  const id = useId();
  const errorId = `${id}-erro`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-11 items-center gap-2">
        {/* A caixa vista tem 24 px; a área de toque é o input inteiro, com 44 px. */}
        <span className="relative -ml-2.5 flex size-11 shrink-0 items-center justify-center">
          <input
            {...input}
            id={id}
            name={name}
            type="checkbox"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="peer absolute inset-0 m-0 size-11 cursor-pointer appearance-none"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none flex size-6 items-center justify-center rounded-[4px] border-2 border-(--color-accent-text) text-grafite peer-checked:bg-(--color-accent-text) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--color-accent-text) [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 7.5 5.5 11 12 3.5" stroke="currentColor" strokeWidth="2.2" />
            </svg>
          </span>
        </span>
        <label htmlFor={id} className="font-ui text-[1rem] text-(--color-text)">
          {label}
        </label>
      </div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
