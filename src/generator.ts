import * as crypto from 'crypto';
import { GenerateOptions } from './types';

function base64urlEncode(input: string | Buffer): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf-8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function parseExpiration(exp: string): number {
  const match = exp.match(/^(\d+)(s|m|h|d)$/);
  if (!match) {
    throw new Error(`Invalid expiration format: "${exp}". Use: 30s, 15m, 1h, 7d`);
  }
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
  return Math.floor(Date.now() / 1000) + value * multipliers[unit];
}

export function generateJWT(options: GenerateOptions): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const nowSec = Math.floor(Date.now() / 1000);

  const payload: Record<string, unknown> = {
    iat: nowSec,
    ...options.claims,
  };

  if (options.sub) payload.sub = options.sub;
  if (options.iss) payload.iss = options.iss;
  if (options.aud) payload.aud = options.aud;
  if (options.exp) payload.exp = parseExpiration(options.exp);

  const headerB64 = base64urlEncode(JSON.stringify(header));
  const payloadB64 = base64urlEncode(JSON.stringify(payload));
  const signingInput = `${headerB64}.${payloadB64}`;

  const signature = base64urlEncode(
    crypto.createHmac('sha256', options.secret).update(signingInput).digest()
  );

  return `${signingInput}.${signature}`;
}
