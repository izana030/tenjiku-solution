import type { Dict } from '../../i18n/strings';

export interface ContactValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 1000;

const NAME_RE = /^[\p{L}\s'’.-]+$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateField(field: keyof ContactValues, values: ContactValues, t: Dict): string | undefined {
  const e = t.contact.errors;
  const v = values[field].trim();
  switch (field) {
    case 'name':
      if (!v) return e.nameRequired;
      if (v.length < 3) return e.nameShort;
      if (!NAME_RE.test(v)) return e.nameInvalid;
      return undefined;
    case 'email':
      if (!v) return e.emailRequired;
      if (!EMAIL_RE.test(v)) return e.emailInvalid;
      return undefined;
    case 'subject':
      return v ? undefined : e.subjectRequired;
    case 'message':
      if (!v) return e.messageRequired;
      if (v.length < MESSAGE_MIN) return e.messageShort(v.length);
      if (v.length > MESSAGE_MAX) return e.messageLong;
      return undefined;
  }
}

export function validateAll(values: ContactValues, t: Dict): ContactErrors {
  const errors: ContactErrors = {};
  (Object.keys(values) as (keyof ContactValues)[]).forEach((f) => {
    const msg = validateField(f, values, t);
    if (msg) errors[f] = msg;
  });
  return errors;
}
