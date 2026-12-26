import './Switch.css';

interface SwitchProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  /** Visible state text next to the track (e.g. "Açık"). */
  stateText?: string;
  id?: string;
  tone?: 'violet' | 'lamp' | 'cyan';
}

/** On/off control with role="switch". Label is announced, state text is visual. */
export function Switch({ checked, onChange, label, stateText, id, tone = 'violet' }: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch switch--${tone}`}
      onClick={onChange}
    >
      {stateText && (
        <span className="switch__text" aria-hidden="true">
          {stateText}
        </span>
      )}
      <span className="switch__track" aria-hidden="true">
        <span className="switch__thumb" />
      </span>
    </button>
  );
}
