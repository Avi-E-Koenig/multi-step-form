import { useId, type InputHTMLAttributes } from 'react';
import './TextField.scss';

type Props = {
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'id'>;

/** A labelled input whose error sits on the label row, as in the design. */
export function TextField({ label, value, error, onChange, ...inputProps }: Props) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="text-field">
      <div className="text-field__top">
        <label className="text-field__label" htmlFor={id}>
          {label}
        </label>
        {error && (
          <p className="text-field__error" id={errorId}>
            {error}
          </p>
        )}
      </div>
      <input
        {...inputProps}
        className="text-field__input"
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
    </div>
  );
}
