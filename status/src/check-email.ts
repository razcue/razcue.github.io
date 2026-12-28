// Tries the email check with the key in RESEND_API_KEY and prints the result.
// It sends one email to Resend's test inbox. See README.md.
import { emailDelivery } from './core/checks.ts';

const resendKey = process.env.RESEND_API_KEY;
if (!resendKey) throw new Error('Set RESEND_API_KEY');

const result = await emailDelivery({
  fetch,
  resendKey,
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
});
console.log(
  result.outcome === 'ok'
    ? 'OK: Resend accepted the test email.'
    : result.outcome === 'skipped'
      ? 'Resend is busy, try again in a minute.'
      : `FAILED: ${result.reason}`
);
if (result.outcome !== 'ok') process.exitCode = 1;
