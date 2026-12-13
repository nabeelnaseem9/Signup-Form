import { describe, expect, it } from 'vitest';
import {
  passwordStrength,
  validateConfirmPassword,
  validateEmail,
  validatePassword,
  validateSignup,
  validateTerms,
  type SignupValues,
} from './validate';

const valid: SignupValues = {
  email: 'person@example.com',
  password: 'Abcdef1!',
  confirmPassword: 'Abcdef1!',
  terms: true,
};

describe('validateEmail', () => {
  it('requires a value', () => {
    expect(validateEmail('')).toBe('Please enter your email.');
    expect(validateEmail('   ')).toBe('Please enter your email.');
  });

  it.each(['plainaddress', 'no-at.example.com', 'a@b', 'a@b.c', 'a b@example.com'])('rejects %s', (email) => {
    expect(validateEmail(email)).toBe('Please enter a valid email address.');
  });

  it.each(['person@example.com', 'first.last+tag@sub.example.co', '  padded@example.com  '])('accepts %s', (email) => {
    expect(validateEmail(email)).toBe('');
  });
});

describe('validatePassword', () => {
  it('requires a value', () => {
    expect(validatePassword('')).toBe('Please create a password.');
  });

  it('requires at least 8 characters', () => {
    expect(validatePassword('abc123')).toBe('Password must be at least 8 characters.');
  });

  it('requires a capital letter', () => {
    expect(validatePassword('abcdef1!')).toBe('Password needs at least one capital letter.');
  });

  it('requires a number', () => {
    expect(validatePassword('Abcdefg!')).toBe('Password needs at least one number.');
  });

  it('requires a special character', () => {
    expect(validatePassword('Abcdefg1')).toBe('Password needs at least one special character (e.g. ! @ # $).');
  });

  it('accepts more than one capital letter or special character', () => {
    expect(validatePassword('ABCdef1!@#')).toBe('');
  });

  it('accepts a valid password', () => {
    expect(validatePassword('Abcdef1!')).toBe('');
  });
});

describe('validateConfirmPassword', () => {
  it('requires a value', () => {
    expect(validateConfirmPassword('', 'Abcdef1!')).toBe('Please confirm your password.');
  });

  it('must match the password', () => {
    expect(validateConfirmPassword('Abcdef2!', 'Abcdef1!')).toBe('Passwords do not match.');
    expect(validateConfirmPassword('Abcdef1!', 'Abcdef1!')).toBe('');
  });
});

describe('validateTerms', () => {
  it('must be checked', () => {
    expect(validateTerms(false)).toBe('You must agree to the terms to continue.');
    expect(validateTerms(true)).toBe('');
  });
});

describe('validateSignup', () => {
  it('returns no errors for valid values', () => {
    expect(validateSignup(valid)).toEqual({});
  });

  it('returns an error for every invalid field', () => {
    const errors = validateSignup({ email: '', password: '', confirmPassword: '', terms: false });
    expect(Object.keys(errors)).toEqual(['email', 'password', 'confirmPassword', 'terms']);
  });

  it('only reports the fields that are invalid', () => {
    expect(validateSignup({ ...valid, confirmPassword: 'different1' })).toEqual({
      confirmPassword: 'Passwords do not match.',
    });
  });
});

describe('passwordStrength', () => {
  it('scores an empty password as 0', () => {
    expect(passwordStrength('')).toBe(0);
  });

  it('scores higher as the password gets stronger', () => {
    const weak = passwordStrength('abc');
    const medium = passwordStrength('abcdef12');
    const strong = passwordStrength('Abcdefgh123!');
    expect(weak).toBeLessThan(medium);
    expect(medium).toBeLessThan(strong);
    expect(strong).toBe(5);
  });
});
