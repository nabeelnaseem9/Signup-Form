export const config = {
  /** Minimum number of characters a password must have. */
  passwordMinLength: 8,

  /**
   * Where the form POSTs `{ email, password }` as JSON.
   * Set VITE_SIGNUP_ENDPOINT in a .env.local file. When empty, the form
   * simulates a request instead of sending anything.
   */
  signupEndpoint: import.meta.env.VITE_SIGNUP_ENDPOINT ?? '',

  /** How long the simulated request takes when no endpoint is set. */
  simulatedDelayMs: 600,
} as const;
