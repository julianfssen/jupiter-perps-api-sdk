import type { JupiterErrorResponse } from './types.js';

export class PerpsApiError extends Error {
  readonly status: number;
  readonly response: unknown;
  readonly code: string | undefined;
  readonly metadata: unknown;

  constructor(status: number, response: unknown) {
    const maybeError = response as (Partial<JupiterErrorResponse> & { error?: unknown }) | undefined;
    const message =
      typeof maybeError?.message === 'string'
        ? maybeError.message
        : typeof maybeError?.error === 'string'
          ? maybeError.error
          : `Perps API request failed with status ${status}`;

    super(message);
    this.name = 'PerpsApiError';
    this.status = status;
    this.response = response;
    this.code = typeof maybeError?.code === 'string' ? maybeError.code : undefined;
    this.metadata = maybeError?.metadata;
  }
}
