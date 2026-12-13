import { type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, useId } from "react";
import { cx } from "@/lib/cx";

/*
 * Campos de formulário (AP-04). Rótulo ligado ao campo, erro ligado por aria-describedby e
 * anunciado, alvo de pelo menos 44 px e texto de 18 px. As cores vêm da superfície
 * (data-surface): o mesmo campo serve no fundo grafite e no off-white.
 */

const labelClass = "font-ui text-ui tracking-[0.2em] text-(--color-text) uppercase";

const controlClass =
  "min-h-[52px] w-full rounded-[14px] border bg-(--color-surface-sunken) px-4 font-ui text-[1.125rem] text-(--color-text) outline-offset-2 focus-visible:outline-2 focus-visible:outline-(--color-accent-text)";

function borderFor(error?: string) {
  return error ? "border-(--color-accent-text)" : "border-(--color-border)";
}

/** Mensagem de erro do campo: marcada com "Atenção:" para não depender só da cor. */
function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} role="alert" className="m-0 font-ui text-[1rem] text-(--color-accent-text)">
      <span className="font-medium">Atenção:</span> {children}
    </p>
  );
}

type TextFieldProps = {
  label: string;
  name: string;
  error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "id" | "className" | "type"> & {
    type?: "text" | "tel" | "email";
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
        className={cx(controlClass, borderFor(error))}
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

type SelectFieldProps = {
  label: string;
  name: string;
  error?: string;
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
  error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "id" | "className" | "type">;

export function CheckboxField({ label, name, error, ...input }: CheckboxFieldProps) {
  const id = useId();
  const errorId = `${id}-erro`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-11 items-center gap-3">
        <input
          {...input}
          id={id}
          name={name}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="size-6 shrink-0 accent-ouro outline-offset-2 focus-visible:outline-2 focus-visible:outline-(--color-accent-text)"
        />
        <label htmlFor={id} className="font-ui text-[1rem] text-(--color-text)">
          {label}
        </label>
      </div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
