import { JWTHeader, JWTPayload, DecodedJWT } from './types';

function base64urlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const padding = base64.length % 4;
  if (padding) base64 += '='.repeat(4 - padding);
  return Buffer.from(base64, 'base64').toString('utf-8');
}

function parseJSON<T>(raw: string, label: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error(`Invalid ${label}: not valid JSON`);
  }
}

export function splitToken(token: string): [string, string, string] {
  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    throw new Error(`Invalid JWT: expected 3 parts, got ${parts.length}`);
  }
  return parts as [string, string, string];
}

export function decodeHeader(headerB64: string): JWTHeader {
  return parseJSON<JWTHeader>(base64urlDecode(headerB64), 'header');
}

export function decodePayload(payloadB64: string): JWTPayload {
  return parseJSON<JWTPayload>(base64urlDecode(payloadB64), 'payload');
}

export function decode(token: string): DecodedJWT {
  const [headerB64, payloadB64, signatureB64] = splitToken(token);
  const header = decodeHeader(headerB64);
  const payload = decodePayload(payloadB64);
  return { header, payload, signature: signatureB64 };
}

export function isExpired(payload: JWTPayload): { expired: boolean; remaining: number | null } {
  if (payload.exp === undefined) {
    return { expired: false, remaining: null };
  }
  const nowSec = Math.floor(Date.now() / 1000);
  const remaining = payload.exp - nowSec;
  return { expired: remaining <= 0, remaining };
}

export function formatTimeRemaining(seconds: number): string {
  if (seconds <= 0) {
    const abs = Math.abs(seconds);
    return `expired ${formatDuration(abs)} ago`;
  }
  return `${formatDuration(seconds)} remaining`;
}

function formatDuration(totalSec: number): string {
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);
  return parts.join(' ');
}
