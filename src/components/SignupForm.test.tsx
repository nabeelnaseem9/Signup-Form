import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SignupForm } from './SignupForm';

function setup(onSubmit = vi.fn().mockResolvedValue(undefined)) {
  const user = userEvent.setup();
  render(<SignupForm onSubmit={onSubmit} />);
  return {
    user,
    onSubmit,
    email: screen.getByLabelText('Email'),
    password: screen.getByLabelText('Password'),
    confirm: screen.getByLabelText('Confirm password'),
    terms: screen.getByRole('checkbox', { name: /i agree/i }),
    submit: screen.getByRole('button', { name: 'Sign up' }),
  };
}

describe('SignupForm', () => {
  it('has no name field', () => {
    setup();
    expect(screen.queryByLabelText(/name/i)).not.toBeInTheDocument();
  });

  it('shows every error and focuses the first field when submitted empty', async () => {
    const { user, onSubmit, submit, email } = setup();

    await user.click(submit);

    expect(screen.getByText('Please enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Please create a password.')).toBeInTheDocument();
    expect(screen.getByText('Please confirm your password.')).toBeInTheDocument();
    expect(screen.getByText('You must agree to the terms to continue.')).toBeInTheDocument();
    expect(email).toHaveFocus();
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('does not show an error while the user is still typing in a field for the first time', async () => {
    const { user, email } = setup();

    await user.type(email, 'not-an-email');
    expect(screen.queryByText('Please enter a valid email address.')).not.toBeInTheDocument();

    await user.tab();
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
  });

  it('tells the user when the password has no capital letter or special character', async () => {
    const { user, password } = setup();

    await user.type(password, 'abcdefg1');
    await user.tab();
    expect(screen.getByText('Password needs at least one capital letter.')).toBeInTheDocument();

    await user.clear(password);
    await user.type(password, 'Abcdefg1');
    expect(
      screen.getByText('Password needs at least one special character (e.g. ! @ # $).'),
    ).toBeInTheDocument();
  });

  it('tells the user when the passwords do not match', async () => {
    const { user, password, confirm } = setup();

    await user.type(password, 'Abcdef1!');
    await user.type(confirm, 'Abcdef2!');
    await user.tab();

    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
  });

  it('submits valid values with the email trimmed and shows the success message', async () => {
    const { user, onSubmit, email, password, confirm, terms, submit } = setup();

    await user.type(email, '  person@example.com ');
    await user.type(password, 'Abcdef1!');
    await user.type(confirm, 'Abcdef1!');
    await user.click(terms);
    await user.click(submit);

    expect(onSubmit).toHaveBeenCalledWith({
      email: 'person@example.com',
      password: 'Abcdef1!',
      confirmPassword: 'Abcdef1!',
      terms: true,
    });
    expect(await screen.findByText('Welcome aboard!')).toBeInTheDocument();
    expect(screen.getByText('person@example.com')).toBeInTheDocument();
  });

  it('shows the error when submitting fails and keeps the form', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Email already registered.'));
    const { user, email, password, confirm, terms, submit } = setup(onSubmit);

    await user.type(email, 'person@example.com');
    await user.type(password, 'Abcdef1!');
    await user.type(confirm, 'Abcdef1!');
    await user.click(terms);
    await user.click(submit);

    expect(await screen.findByText('Email already registered.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign up' })).toBeEnabled();
  });

  it('shows and hides the password', async () => {
    const { user, password } = setup();

    expect(password).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(password).toHaveAttribute('type', 'password');
  });

  it('goes back to an empty form after "Sign up another account"', async () => {
    const { user, email, password, confirm, terms, submit } = setup();

    await user.type(email, 'person@example.com');
    await user.type(password, 'Abcdef1!');
    await user.type(confirm, 'Abcdef1!');
    await user.click(terms);
    await user.click(submit);
    await user.click(await screen.findByRole('button', { name: 'Sign up another account' }));

    expect(screen.getByLabelText('Email')).toHaveValue('');
    expect(screen.getByRole('checkbox', { name: /i agree/i })).not.toBeChecked();
  });
});
