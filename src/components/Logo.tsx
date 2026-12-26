interface LogoProps {
  /** Show the "Smart Home" sub-brand line. */
  withSub?: boolean;
  subLabel?: string;
}

/** TENJIKU SOLUTION mark: roof chevron forming a T, with a sensing node. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="62" height="62" rx="13" fill="#0C1120" stroke="#2E3B54" strokeWidth="2" />
      <path d="M12 29 32 14l20 15" fill="none" stroke="#B79CFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 23v18" fill="none" stroke="#F1F5F9" strokeWidth="5" strokeLinecap="round" />
      <circle cx="32" cy="50" r="4" fill="#22D3EE" />
    </svg>
  );
}

export function Logo({ withSub = true, subLabel = 'Smart Home' }: LogoProps) {
  return (
    <span className="logo">
      <LogoMark />
      <span className="logo__words">
        <span className="logo__name">
          TENJIKU <span className="logo__solution">SOLUTION</span>
        </span>
        {withSub && <span className="logo__sub">{subLabel}</span>}
      </span>
    </span>
  );
}
