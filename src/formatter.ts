import { DecodedJWT } from './types';
import { isExpired, formatTimeRemaining } from './decoder';

// ANSI color codes
const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
};

function colorize(text: string, ...codes: string[]): string {
  return `${codes.join('')}${text}${C.reset}`;
}

function formatTimestamp(ts: number): string {
  return new Date(ts * 1000).toISOString();
}

function formatEntry(label: string, value: unknown): string {
  if (value === undefined || value === null) return '';
  const strVal = typeof value === 'object' ? JSON.stringify(value) : String(value);
  return `  ${colorize(label + ':', C.cyan)} ${strVal}`;
}

export function formatDecoded(decoded: DecodedJWT, asJson: boolean): string {
  if (asJson) {
    return JSON.stringify({
      header: decoded.header,
      payload: decoded.payload,
      signature: decoded.signature,
    }, null, 2);
  }

  const lines: string[] = [];
  const { header, payload, signature } = decoded;

  // Header
  lines.push(colorize('=== JWT HEADER ===', C.bold, C.magenta));
  lines.push(formatEntry('Algorithm', header.alg));
  if (header.typ) lines.push(formatEntry('Type', header.typ));
  if (header.kid) lines.push(formatEntry('Key ID', header.kid));
  const headerExtra = Object.keys(header).filter(k => !['alg', 'typ', 'kid'].includes(k));
  for (const k of headerExtra) {
    lines.push(formatEntry(k, header[k]));
  }

  // Payload
  lines.push('');
  lines.push(colorize('=== JWT PAYLOAD ===', C.bold, C.blue));
  if (payload.iss) lines.push(formatEntry('Issuer', payload.iss));
  if (payload.sub) lines.push(formatEntry('Subject', payload.sub));
  if (payload.aud) lines.push(formatEntry('Audience', payload.aud));
  if (payload.jti) lines.push(formatEntry('JWT ID', payload.jti));
  if (payload.iat) lines.push(formatEntry('Issued At', `${formatTimestamp(payload.iat)} (${payload.iat})`));
  if (payload.nbf) lines.push(formatEntry('Not Before', `${formatTimestamp(payload.nbf)} (${payload.nbf})`));

  // Expiration with color
  if (payload.exp !== undefined) {
    const { expired, remaining } = isExpired(payload);
    const expStr = `${formatTimestamp(payload.exp)} (${payload.exp})`;
    const timeStr = formatTimeRemaining(remaining!);
    if (expired) {
      lines.push(formatEntry('Expiration', `${expStr} ${colorize(`[${timeStr}]`, C.red, C.bold)}`));
    } else {
      lines.push(formatEntry('Expiration', `${expStr} ${colorize(`[${timeStr}]`, C.green, C.bold)}`));
    }
  } else {
    lines.push(formatEntry('Expiration', colorize('NONE SET', C.yellow, C.bold)));
  }

  // Custom claims
  const standardClaims = ['iss', 'sub', 'aud', 'exp', 'nbf', 'iat', 'jti'];
  const custom = Object.keys(payload).filter(k => !standardClaims.includes(k));
  if (custom.length > 0) {
    lines.push('');
    lines.push(colorize('--- Custom Claims ---', C.dim));
    for (const k of custom) {
      lines.push(formatEntry(k, payload[k]));
    }
  }

  // Signature
  lines.push('');
  lines.push(colorize('=== SIGNATURE ===', C.bold, C.yellow));
  lines.push(formatEntry('Signature (base64url)', signature.length > 60 ? signature.substring(0, 60) + '...' : signature));
  lines.push(formatEntry('Algorithm', header.alg));

  return lines.filter(l => l !== '').join('\n');
}

export function formatVerification(valid: boolean, asJson: boolean): string {
  if (asJson) {
    return JSON.stringify({ valid });
  }
  if (valid) {
    return colorize('  Signature is VALID', C.green, C.bold);
  }
  return colorize('  Signature is INVALID', C.red, C.bold);
}

export function formatExpiredCheck(payload: { exp?: number }, asJson: boolean): string {
  const { expired, remaining } = isExpired(payload);
  if (asJson) {
    return JSON.stringify({ expired, remaining, exp: payload.exp ?? null });
  }
  if (payload.exp === undefined) {
    return colorize('  No expiration claim (exp) set on this token', C.yellow, C.bold);
  }
  if (expired) {
    return colorize(`  Token is EXPIRED (${formatTimeRemaining(remaining!)})`, C.red, C.bold);
  }
  return colorize(`  Token is VALID (${formatTimeRemaining(remaining!)})`, C.green, C.bold);
}
