import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Info, Send } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { useI18n } from '../i18n/context';
import { Button } from '../components/Button';
import { FieldShell, Select, TextArea, TextInput } from '../components/FormField';
import { describedBy } from '../components/formUtils';
import {
  MESSAGE_MAX,
  validateAll,
  validateField,
  type ContactErrors,
  type ContactValues,
} from './contact/validate';
import './Contact.css';

const EMPTY: ContactValues = { name: '', email: '', subject: '', message: '' };
const FIELDS: (keyof ContactValues)[] = ['name', 'email', 'subject', 'message'];

export default function Contact() {
  useSeo('contact');
  const { t } = useI18n();
  const c = t.contact;
  const reduce = useReducedMotion();
  const uid = useId();
  const id = (f: keyof ContactValues) => `${uid}-${f}`;

  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactValues, boolean>>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [status, setStatus] = useState<'idle' | 'checking' | 'success'>('idle');
  const [sent, setSent] = useState<ContactValues | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const change = (f: keyof ContactValues, v: string) => {
    const next = { ...values, [f]: v };
    setValues(next);
    // Once a field has been visited, its error updates live as the user fixes it.
    if (touched[f]) setErrors((e) => ({ ...e, [f]: validateField(f, next, t) }));
  };

  const blur = (f: keyof ContactValues) => {
    setTouched((s) => ({ ...s, [f]: true }));
    setErrors((e) => ({ ...e, [f]: validateField(f, values, t) }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const all = validateAll(values, t);
    setErrors(all);
    setTouched({ name: true, email: true, subject: true, message: true });
    if (Object.keys(all).length) {
      setShowSummary(true);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setShowSummary(false);
    setStatus('checking');
    timer.current = window.setTimeout(() => {
      setSent(values);
      setStatus('success');
      requestAnimationFrame(() => successRef.current?.focus());
    }, 500);
  };

  const restart = () => {
    setValues(EMPTY);
    setErrors({});
    setTouched({});
    setSent(null);
    setStatus('idle');
    requestAnimationFrame(() => document.getElementById(id('name'))?.focus());
  };

  const errorList = FIELDS.filter((f) => errors[f]);
  const len = values.message.trim().length;

  return (
    <div className="container contact">
      <header className="page-head">
        <h1>{c.title}</h1>
        <p>{c.lead}</p>
      </header>

      <div className="grid contact__grid">
        <aside className="contact__aside span-4">
          <div className="demo-note" role="note">
            <AlertTriangle size={18} aria-hidden="true" />
            <p>
              <strong>{c.demoNoteTitle}</strong> {c.demoNote}
            </p>
          </div>
          <h2 className="contact__aside-title">{c.asideTitle}</h2>
          <ul className="contact__topics">
            {c.asideItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="contact__req">
            <Info size={16} aria-hidden="true" />
            {c.asideNote}
          </p>
        </aside>

        <div className="contact__main span-7 start-6">
          <AnimatePresence mode="wait" initial={false}>
            {status === 'success' && sent ? (
              <motion.div
                key="success"
                ref={successRef}
                tabIndex={-1}
                className="form-result form-result--success"
                role="status"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <CheckCircle2 className="form-result__icon" size={32} aria-hidden="true" />
                <h2 className="form-result__title">{c.successTitle}</h2>
                <p>{c.successText}</p>
                <h3 className="form-result__sub">{c.successSummary}</h3>
                <dl className="form-result__summary">
                  <div>
                    <dt>{c.fields.name}</dt>
                    <dd>{sent.name}</dd>
                  </div>
                  <div>
                    <dt>{c.fields.email}</dt>
                    <dd>{sent.email}</dd>
                  </div>
                  <div>
                    <dt>{c.fields.subject}</dt>
                    <dd>{c.fields.subjects[sent.subject as keyof typeof c.fields.subjects]}</dd>
                  </div>
                  <div>
                    <dt>{c.fields.message}</dt>
                    <dd className="form-result__msg">{sent.message}</dd>
                  </div>
                </dl>
                <Button variant="secondary" onClick={restart}>
                  {c.newMessage}
                </Button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                className="contact-form"
                noValidate
                onSubmit={submit}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                aria-describedby={`${uid}-req`}
              >
                <p id={`${uid}-req`} className="visually-hidden">
                  {c.asideNote}
                </p>

                {showSummary && errorList.length > 0 && (
                  <div ref={summaryRef} tabIndex={-1} className="form-result form-result--error" role="alert">
                    <h2 className="form-result__title form-result__title--sm">{c.summaryTitle(errorList.length)}</h2>
                    <ul>
                      {errorList.map((f) => (
                        <li key={f}>
                          <a
                            href={`#${id(f)}`}
                            onClick={(e) => {
                              e.preventDefault();
                              document.getElementById(id(f))?.focus();
                            }}
                          >
                            {errors[f]}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="contact-form__row">
                  <FieldShell id={id('name')} label={c.fields.name} error={errors.name} required requiredLabel={c.fields.required}>
                    <TextInput
                      id={id('name')}
                      name="name"
                      autoComplete="name"
                      value={values.name}
                      placeholder={c.fields.namePh}
                      aria-invalid={!!errors.name}
                      aria-describedby={describedBy(id('name'), errors.name)}
                      aria-required="true"
                      onChange={(e) => change('name', e.target.value)}
                      onBlur={() => blur('name')}
                    />
                  </FieldShell>
                  <FieldShell
                    id={id('email')}
                    label={c.fields.email}
                    hint={c.fields.emailHint}
                    error={errors.email}
                    required
                    requiredLabel={c.fields.required}
                  >
                    <TextInput
                      id={id('email')}
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={values.email}
                      placeholder={c.fields.emailPh}
                      aria-invalid={!!errors.email}
                      aria-describedby={describedBy(id('email'), errors.email, c.fields.emailHint)}
                      aria-required="true"
                      onChange={(e) => change('email', e.target.value)}
                      onBlur={() => blur('email')}
                    />
                  </FieldShell>
                </div>

                <FieldShell id={id('subject')} label={c.fields.subject} error={errors.subject} required requiredLabel={c.fields.required}>
                  <Select
                    id={id('subject')}
                    name="subject"
                    value={values.subject}
                    aria-invalid={!!errors.subject}
                    aria-describedby={describedBy(id('subject'), errors.subject)}
                    aria-required="true"
                    onChange={(e) => change('subject', e.target.value)}
                    onBlur={() => blur('subject')}
                  >
                    <option value="" disabled>
                      {c.fields.subjectPh}
                    </option>
                    {Object.entries(c.fields.subjects).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </FieldShell>

                <FieldShell
                  id={id('message')}
                  label={c.fields.message}
                  error={errors.message}
                  required
                  requiredLabel={c.fields.required}
                  counter={
                    <span
                      className={`field__counter tabular${len > MESSAGE_MAX ? ' is-over' : ''}`}
                      aria-label={c.fields.counterLabel(len, MESSAGE_MAX)}
                    >
                      {c.fields.counter(len, MESSAGE_MAX)}
                    </span>
                  }
                >
                  <TextArea
                    id={id('message')}
                    name="message"
                    rows={6}
                    value={values.message}
                    placeholder={c.fields.messagePh}
                    aria-invalid={!!errors.message}
                    aria-describedby={describedBy(id('message'), errors.message)}
                    aria-required="true"
                    onChange={(e) => change('message', e.target.value)}
                    onBlur={() => blur('message')}
                  />
                </FieldShell>

                <div className="contact-form__actions">
                  <Button type="submit" size="lg" icon={<Send />} disabled={status === 'checking'} aria-busy={status === 'checking'}>
                    {status === 'checking' ? c.checking : c.submit}
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
