import { useId, useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent } from 'react';
import { config } from '../config';
import {
  FIELD_ORDER,
  passwordStrength,
  validateField,
  validateSignup,
  type FieldName,
  type SignupErrors,
  type SignupValues,
} from '../lib/validate';
import '../styles/form.css';

export interface SignupFormProps {
  /**
   * Called with the validated values. Reject to show an error on the form.
   * Defaults to POSTing to `config.signupEndpoint`, or a simulated request when it is empty.
   */
  onSubmit?: (values: SignupValues) => Promise<void>;
}

const INITIAL_VALUES: SignupValues = {
  email: '',
  password: '',
  confirmPassword: '',
  terms: false,
};

async function defaultSubmit(values: SignupValues): Promise<void> {
  if (!config.signupEndpoint) {
    await new Promise((resolve) => setTimeout(resolve, config.simulatedDelayMs));
    return;
  }
  const res = await fetch(config.signupEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: values.email, password: values.password }),
  });
  if (!res.ok) throw new Error(`Sign up failed (${res.status}). Please try again.`);
}

function strengthLevel(score: number): 'weak' | 'medium' | 'strong' {
  if (score <= 1) return 'weak';
  if (score <= 3) return 'medium';
  return 'strong';
}

export function SignupForm({ onSubmit = defaultSubmit }: SignupFormProps) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);

  const [values, setValues] = useState<SignupValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<SignupErrors>({});
  // Errors only show for fields the user has left at least once, so they don't appear mid-typing.
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);

  const fieldId = (name: FieldName) => `${id}-${name}`;
  const errorId = (name: FieldName) => `${id}-${name}-error`;

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const name = e.target.name as FieldName;
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    const next = { ...values, [name]: value };
    setValues(next);

    const updates: SignupErrors = {};
    if (touched[name] || name === 'terms') updates[name] = validateField(name, next);
    if (name === 'password' && touched.confirmPassword) {
      updates.confirmPassword = validateField('confirmPassword', next);
    }
    if (name === 'terms') setTouched((t) => ({ ...t, terms: true }));
    if (Object.keys(updates).length) setErrors((prev) => ({ ...prev, ...updates }));
  }

  function handleBlur(e: FocusEvent<HTMLInputElement>) {
    const name = e.target.name as FieldName;
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, values) }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError('');

    const allErrors = validateSignup(values);
    setErrors(allErrors);
    setTouched({ email: true, password: true, confirmPassword: true, terms: true });

    const firstInvalid = FIELD_ORDER.find((name) => allErrors[name]);
    if (firstInvalid) {
      const el = formRef.current?.elements.namedItem(firstInvalid);
      if (el instanceof HTMLElement) el.focus();
      return;
    }

    setSubmitting(true);
    const cleaned: SignupValues = { ...values, email: values.email.trim() };
    try {
      await onSubmit(cleaned);
      setCreatedEmail(cleaned.email);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setValues(INITIAL_VALUES);
    setErrors({});
    setTouched({});
    setShowPassword(false);
    setShowConfirm(false);
    setSubmitError('');
    setCreatedEmail(null);
  }

  // Shared props for each input: wiring for value, events and the accessible error message.
  function inputProps(name: Exclude<FieldName, 'terms'>) {
    const error = errors[name];
    return {
      id: fieldId(name),
      name,
      value: values[name],
      onChange: handleChange,
      onBlur: handleBlur,
      className: error ? 'invalid' : undefined,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? errorId(name) : undefined,
    };
  }

  function fieldError(name: FieldName) {
    const error = errors[name];
    return error ? (
      <p className="error" id={errorId(name)} role="alert">
        {error}
      </p>
    ) : null;
  }

  if (createdEmail) {
    return (
      <div className="signup-card">
        <div className="success" role="status">
          <h2>Welcome aboard!</h2>
          <p>
            Your account for <strong>{createdEmail}</strong> has been created.
          </p>
          <button type="button" className="submit secondary" onClick={handleReset}>
            Sign up another account
          </button>
        </div>
      </div>
    );
  }

  const strength = passwordStrength(values.password);

  return (
    <div className="signup-card">
      <header>
        <h1>Create your account</h1>
        <p className="subtitle">It only takes a minute.</p>
      </header>

      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor={fieldId('email')}>Email</label>
          <input type="email" autoComplete="email" {...inputProps('email')} />
          {fieldError('email')}
        </div>

        <div className="field">
          <label htmlFor={fieldId('password')}>Password</label>
          <div className="password-wrap">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              {...inputProps('password')}
              aria-describedby={[`${id}-password-hint`, errors.password && errorId('password')]
                .filter(Boolean)
                .join(' ')}
            />
            <button
              type="button"
              className="toggle"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <div className="strength" aria-hidden="true">
            <span
              data-level={values.password ? strengthLevel(strength) : undefined}
              style={{ width: values.password ? `${Math.max(strength, 1) * 20}%` : 0 }}
            />
          </div>
          <p className="hint" id={`${id}-password-hint`}>
            At least {config.passwordMinLength} characters, with a capital letter, a number and a special character.
          </p>
          {fieldError('password')}
        </div>

        <div className="field">
          <label htmlFor={fieldId('confirmPassword')}>Confirm password</label>
          <div className="password-wrap">
            <input
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              {...inputProps('confirmPassword')}
            />
            <button
              type="button"
              className="toggle"
              onClick={() => setShowConfirm((s) => !s)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
            >
              {showConfirm ? 'Hide' : 'Show'}
            </button>
          </div>
          {fieldError('confirmPassword')}
        </div>

        <div className="field">
          <div className="checkbox">
            <input
              type="checkbox"
              id={fieldId('terms')}
              name="terms"
              checked={values.terms}
              onChange={handleChange}
              aria-invalid={errors.terms ? true : undefined}
              aria-describedby={errors.terms ? errorId('terms') : undefined}
            />
            <label htmlFor={fieldId('terms')}>I agree to the Terms of Service and Privacy Policy</label>
          </div>
          {fieldError('terms')}
        </div>

        {submitError && (
          <p className="error form-error" role="alert">
            {submitError}
          </p>
        )}

        <button type="submit" className="submit" disabled={submitting}>
          {submitting ? 'Creating accountâ€¦' : 'Sign up'}
        </button>
      </form>
    </div>
  );
}

export default SignupForm;
