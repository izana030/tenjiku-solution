import type { ReactNode } from 'react';

/** id of the element describing a field: its error first, else its hint. */
export function describedBy(id: string, error?: string, hint?: ReactNode) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}
