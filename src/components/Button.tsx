import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Link } from 'react-router';
import './Button.css';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'md' | 'lg';

interface BaseProps {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconPosition?: 'start' | 'end';
  children: ReactNode;
  className?: string;
}

type ButtonAsButton = BaseProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof BaseProps> & { to?: undefined };
type ButtonAsLink = BaseProps &
  Omit<ComponentPropsWithoutRef<typeof Link>, keyof BaseProps> & { to: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

/** Primary interactive atom. Renders a router Link when `to` is given. */
export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', icon, iconPosition = 'end', children, className, ...rest } = props;
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, className].filter(Boolean).join(' ');
  const content = (
    <>
      {icon && iconPosition === 'start' && <span className="btn__icon" aria-hidden="true">{icon}</span>}
      <span className="btn__label">{children}</span>
      {icon && iconPosition === 'end' && <span className="btn__icon" aria-hidden="true">{icon}</span>}
    </>
  );

  if ('to' in rest && rest.to !== undefined) {
    return (
      <Link className={classes} {...(rest as Omit<ButtonAsLink, keyof BaseProps>)}>
        {content}
      </Link>
    );
  }
  const buttonProps = rest as Omit<ButtonAsButton, keyof BaseProps>;
  return (
    <button type={buttonProps.type ?? 'button'} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
