"use client";

import { useId, useState } from "react";
import AnimatedNumber from "./AnimatedNumber";

/** Bloco de controles que abre e fecha — mantém a coluna curta em qualquer tela. */
export function Panel({
  title,
  icon,
  note,
  open = false,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  note?: React.ReactNode;
  open?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details className="panel" open={open}>
      <summary>
        {icon ? <span className="panel-icon">{icon}</span> : null}
        {title}
        {note ? <span className="panel-note">{note}</span> : null}
      </summary>
      <div className="panel-body">{children}</div>
    </details>
  );
}

/** Campo numérico com slider opcional acoplado ao mesmo estado. */
export function NumberField({
  label,
  value,
  onChange,
  hint,
  suffix,
  min,
  max,
  step = 1,
  slider,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  hint?: React.ReactNode;
  suffix?: React.ReactNode;
  min?: number;
  max?: number;
  step?: number;
  slider?: { min: number; max: number; step?: number };
}) {
  const id = useId();
  /**
   * O texto do campo enquanto ele está em foco.
   *
   * Sem isso o campo não pode ficar vazio: apagar o último dígito produz uma
   * string que não vira número, o `onChange` não propaga e o valor anterior
   * volta na tela. Aqui o rascunho manda enquanto o visitante digita, e no blur
   * um campo vazio cai para o mínimo do campo.
   */
  const [draft, setDraft] = useState<string | null>(null);

  const propagate = (raw: string) => {
    const parsed = Number.parseFloat(raw);
    if (!Number.isNaN(parsed)) onChange(parsed);
  };

  const handleTyping = (raw: string) => {
    setDraft(raw);
    propagate(raw);
  };

  const handleBlur = () => {
    if (draft === null) return;
    if (Number.isNaN(Number.parseFloat(draft))) onChange(min ?? 0);
    setDraft(null);
  };

  const display = draft ?? (Number.isFinite(value) ? String(value) : "");

  return (
    <div className="field">
      <label htmlFor={id}>
        <span>{label}</span>
        {suffix ? <span className="val">{suffix}</span> : null}
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={display}
        min={min}
        max={max}
        step={step}
        onFocus={() => setDraft(display)}
        onBlur={handleBlur}
        onChange={(event) => handleTyping(event.target.value)}
      />
      {slider && (
        <input
          type="range"
          aria-label={`${label} (controle deslizante)`}
          min={slider.min}
          max={slider.max}
          step={slider.step ?? step}
          value={Math.min(Math.max(value, slider.min), slider.max)}
          onChange={(event) => propagate(event.target.value)}
        />
      )}
      {hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: React.ReactNode;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        style={{ fontFamily: "var(--font-body)" }}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
  hint?: React.ReactNode;
}) {
  const id = useId();
  const pick = (raw: string) => {
    const found = options.find((option) => option.value === raw);
    if (found) onChange(found.value);
  };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => pick(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

/** Grupo de botões mutuamente exclusivos (SAC/Price, prazo/parcela). */
export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
  hint?: React.ReactNode;
}) {
  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="seg" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

export function CheckField({
  label,
  checked,
  onChange,
}: {
  label: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="check">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

/**
 * Cartão de destaque.
 *
 * Passe `amount` + `format` para o número transitar quando o valor muda; use
 * `value` quando o conteúdo for texto ("11 anos e 5 meses") e não houver o que
 * interpolar.
 */
export function Tile({
  label,
  value,
  amount,
  format,
  detail,
  hero,
  children,
}: {
  label: string;
  value?: string;
  amount?: number;
  format?: (value: number) => string;
  detail?: React.ReactNode;
  hero?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={hero ? "tile lead" : "tile"}>
      <div className="k">{label}</div>
      <div className="v">
        {amount !== undefined && format ? <AnimatedNumber value={amount} format={format} /> : value}
      </div>
      {detail ? <div className="d">{detail}</div> : null}
      {children}
    </div>
  );
}
