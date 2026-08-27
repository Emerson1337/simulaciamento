"use client";

import { useId } from "react";
import AnimatedNumber from "./AnimatedNumber";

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
  const handle = (raw: string) => {
    const parsed = Number.parseFloat(raw);
    if (!Number.isNaN(parsed)) onChange(parsed);
  };

  return (
    <div className="field">
      <label htmlFor={id}>
        <span>{label}</span>
        {suffix ? <span className="val">{suffix}</span> : null}
      </label>
      <input
        id={id}
        type="number"
        value={Number.isFinite(value) ? value : ""}
        min={min}
        max={max}
        step={step}
        onChange={(e) => handle(e.target.value)}
      />
      {slider && (
        <input
          type="range"
          aria-label={`${label} (controle deslizante)`}
          min={slider.min}
          max={slider.max}
          step={slider.step ?? step}
          value={Math.min(Math.max(value, slider.min), slider.max)}
          onChange={(e) => handle(e.target.value)}
        />
      )}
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
  options: { value: T; label: string }[];
  hint?: React.ReactNode;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)}>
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

/** Par de botões mutuamente exclusivos (SAC/Price, prazo/parcela). */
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
  options: { value: T; label: string }[];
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
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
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
    <div className={hero ? "tile hero" : "tile"}>
      <div className="k">{label}</div>
      <div className="v">
        {amount !== undefined && format ? (
          <AnimatedNumber value={amount} format={format} />
        ) : (
          value
        )}
      </div>
      {detail ? <div className="d">{detail}</div> : null}
      {children}
    </div>
  );
}
