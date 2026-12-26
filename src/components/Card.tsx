import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import './Card.css';

type CardProps<T extends ElementType> = {
  as?: T;
  interactive?: boolean;
  selected?: boolean;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className'>;

/** Surface slab with hairline border. `interactive` adds hover lift and focus ring. */
export function Card<T extends ElementType = 'div'>({
  as,
  interactive = false,
  selected = false,
  children,
  className,
  ...rest
}: CardProps<T>) {
  const Tag = (as ?? 'div') as ElementType;
  const classes = ['card', interactive && 'card--interactive', selected && 'is-selected', className]
    .filter(Boolean)
    .join(' ');
  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
