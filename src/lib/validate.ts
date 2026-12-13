import { config } from '../config';

export interface SignupValues {
  email: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

export type FieldName = keyof SignupValues;

/** A message per invalid field. Valid fields are left out. */
export type SignupErrors = Partial<Record<FieldName, string>>;

/** Order fields appear in the form, used to focus the first invalid one. */
export const FIELD_ORDER: readonly FieldName[] = ['email', 'password', 'confirmPassword', 'terms'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value: string): string {
  const v = value.trim();
  if (!v) return 'Please enter your email.';
  if (!EMAIL_RE.test(v)) return 'Please enter a valid email address.';
  return '';
}

export function validatePassword(value: string): string {
  if (!value) return 'Please create a password.';
  if (value.length < config.passwordMinLength) {
    return `Password must be at least ${config.passwordMinLength} characters.`;
  }
  if (!/[A-Z]/.test(value)) return 'Password needs at least one capital letter.';
  if (!/\d/.test(value)) return 'Password needs at least one number.';
  if (!/[^A-Za-z0-9]/.test(value)) return 'Password needs at least one special character (e.g. ! @ # $).';
  return '';
}

export function validateConfirmPassword(value: string, password: string): string {
  if (!value) return 'Please confirm your password.';
  if (value !== password) return 'Passwords do not match.';
  return '';
}

export function validateTerms(checked: boolean): string {
  return checked ? '' : 'You must agree to the terms to continue.';
}

/** Validates one field. Returns an empty string when it is valid. */
export function validateField(name: FieldName, values: SignupValues): string {
  switch (name) {
    case 'email':
      return validateEmail(values.email);
    case 'password':
      return validatePassword(values.password);
    case 'confirmPassword':
      return validateConfirmPassword(values.confirmPassword, values.password);
    case 'terms':
      return validateTerms(values.terms);
  }
}

/** Validates every field. An empty object means the form is valid. */
export function validateSignup(values: SignupValues): SignupErrors {
  const errors: SignupErrors = {};
  for (const name of FIELD_ORDER) {
    const message = validateField(name, values);
    if (message) errors[name] = message;
  }
  return errors;
}

/** Scores a password from 0 (empty) to 5 (long, mixed case, digit and symbol). */
export function passwordStrength(value: string): number {
  if (!value) return 0;
  let score = 0;
  if (value.length >= config.passwordMinLength) score++;
  if (value.length >= 12) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  return score;
}
