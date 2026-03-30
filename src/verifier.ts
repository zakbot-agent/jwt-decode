import * as crypto from 'crypto';
import { splitToken } from './decoder';

const ALGORITHM_MAP: Record<string, string> = {
  HS256: 'sha256',
  HS384: 'sha384',
  HS512: 'sha512',
};

function base64urlEncode(data: Buffer): string {
  return data.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function verifyHMAC(token: string, secret: string, algorithm: string): boolean {
  const hashAlg = ALGORITHM_MAP[algorithm];
  if (!hashAlg) {
    throw new Error(`Unsupported algorithm for HMAC verification: ${algorithm}. Supported: ${Object.keys(ALGORITHM_MAP).join(', ')}`);
  }

  const [headerB64, payloadB64, signatureB64] = splitToken(token);
  const signingInput = `${headerB64}.${payloadB64}`;
  const expectedSig = base64urlEncode(
    crypto.createHmac(hashAlg, secret).update(signingInput).digest()
  );

  return crypto.timingSafeEqual(
    Buffer.from(expectedSig),
    Buffer.from(signatureB64)
  );
}

export function getSupportedAlgorithms(): string[] {
  return Object.keys(ALGORITHM_MAP);
}
