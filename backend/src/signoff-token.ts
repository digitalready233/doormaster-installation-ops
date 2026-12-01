import * as crypto from 'node:crypto';

const SIGNOFF_SECRET =
  process.env['SIGNOFF_TOKEN_SECRET'] ||
  process.env['JWT_SECRET'] ||
  'doormaster-signoff-hmac-key-2026';

const TOKEN_VERSION_PREFIX = 'dm-verify-v1:';

/**
 * Generates a cryptographically signed, URL-safe verification token bound to a specific jobId.
 * Uses HMAC-SHA256 truncated to 32 base64url chars (192 bits of entropy) so SMS links stay compact.
 */
export function createSignoffToken(jobId: string): string {
  const normalizedJobId = String(jobId || '').trim();
  return crypto
    .createHmac('sha256', SIGNOFF_SECRET)
    .update(`${TOKEN_VERSION_PREFIX}${normalizedJobId}`)
    .digest('base64url')
    .slice(0, 32);
}

/**
 * Verifies a customer verification token for a specific jobId using constant-time comparison.
 */
export function verifySignoffToken(jobId: string, token: string): boolean {
  const normalizedJobId = String(jobId || '').trim();
  const normalizedToken = String(token || '').trim();
  if (!normalizedJobId || !normalizedToken) return false;

  const expected = createSignoffToken(normalizedJobId);
  const actualBuf = Buffer.from(normalizedToken, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');

  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}
