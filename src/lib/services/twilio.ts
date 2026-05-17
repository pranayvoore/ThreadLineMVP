import crypto from "crypto";

// ─────────────────────────────────────────────────────────────
// Twilio Webhook Security
//
// Validates X-Twilio-Signature to ensure requests come from Twilio.
// https://www.twilio.com/docs/usage/security#validating-signatures
// ─────────────────────────────────────────────────────────────

/**
 * Validates a Twilio webhook signature.
 *
 * @param authToken - Your Twilio Auth Token
 * @param twilioSignature - Value of X-Twilio-Signature header
 * @param url - The full URL of the webhook endpoint
 * @param params - Parsed body parameters as key-value pairs
 */
export function validateTwilioSignature(
  authToken: string,
  twilioSignature: string,
  url: string,
  params: Record<string, string>
): boolean {
  // Sort params alphabetically and concatenate to URL
  const sortedKeys = Object.keys(params).sort();
  let signatureBase = url;
  for (const key of sortedKeys) {
    signatureBase += key + (params[key] ?? "");
  }

  // HMAC-SHA1
  const hmac = crypto.createHmac("sha1", authToken);
  hmac.update(signatureBase);
  const expectedSignature = hmac.digest("base64");

  // Constant-time comparison to prevent timing attacks
  const expected = Buffer.from(expectedSignature);
  const actual = Buffer.from(twilioSignature);

  if (expected.length !== actual.length) {
    return false;
  }

  return crypto.timingSafeEqual(expected, actual);
}

/**
 * Parse application/x-www-form-urlencoded body into key-value pairs.
 */
export function parseFormBody(body: string): Record<string, string> {
  const params: Record<string, string> = {};
  const searchParams = new URLSearchParams(body);
  searchParams.forEach((value, key) => {
    params[key] = value;
  });
  return params;
}

/**
 * Build a Twilio TwiML response (for acknowledging webhooks).
 */
export function buildTwimlResponse(message?: string): string {
  if (message) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${escapeXml(message)}</Message>
</Response>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?><Response></Response>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
