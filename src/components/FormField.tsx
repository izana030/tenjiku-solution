import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { AlertCircle } from 'lucide-react';
import './FormField.css';

interface FieldShellProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  requiredLabel?: string;
  children: ReactNode;
  counter?: ReactNode;
}

/** Label + control + hint + error, wired for screen readers. */
export function FieldShell({ id, label, hint, error, required, requiredLabel, children, counter }: FieldShellProps) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <div className="field__top">
        <label className="field__label" htmlFor={id}>
          {label}
          {required && (
            <span className="field__req">
              <span aria-hidden="true"> *</span>
              {requiredLabel && <span className="visually-hidden"> ({requiredLabel})</span>}
            </span>
          )}
        </label>
        {counter}
      </div>
      {children}
      {hint && !error && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${id}-error`}>
          <AlertCircle size={16} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function TextInput({ className, ...props }, ref) {
    return <input ref={ref} className={['control', className].filter(Boolean).join(' ')} {...props} />;
  },
);

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function TextArea({ className, ...props }, ref) {
    return <textarea ref={ref} className={['control', 'control--area', className].filter(Boolean).join(' ')} {...props} />;
  },
);

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <div className="select-wrap">
        <select ref={ref} className={['control', 'control--select', className].filter(Boolean).join(' ')} {...props}>
          {children}
        </select>
        <svg className="select-wrap__chev" viewBox="0 0 16 16" aria-hidden="true">
          <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  },
);
