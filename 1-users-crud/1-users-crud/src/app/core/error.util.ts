import { HttpErrorResponse } from '@angular/common/http';

/** Turns any thrown error into a short message that is safe to show to the user. */
export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Network error. Check your internet connection.';
    }
    const apiMessage: unknown = err.error?.message;
    if (typeof apiMessage === 'string' && apiMessage) {
      return apiMessage;
    }
    return `${err.status} ${err.statusText}`.trim();
  }
  return fallback;
}
