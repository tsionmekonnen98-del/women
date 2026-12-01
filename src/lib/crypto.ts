/**
 * Client-side Cryptography Module (Web Crypto API)
 * - AES-256-GCM with random 96-bit (12-byte) IV per record
 * - PBKDF2-SHA256 (600,000+ iterations) -> HKDF-SHA256 into verifier + data key
 * - Hybrid encryption (RSA-OAEP + AES-256-GCM) for two-layer consented sharing
 * - Client-side EXIF/GPS metadata removal via Canvas re-encoding
 */

export const PBKDF2_ITERATIONS = 600_000;

const te = new TextEncoder();
const td = new TextDecoder();

export function toBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

export function fromBase64(b64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function randomBytes(length: number): Uint8Array {
  const buf = new Uint8Array(length);
  globalThis.crypto.getRandomValues(buf);
  return buf;
}

export function generateSaltB64(): string {
  return toBase64(randomBytes(16));
}

export function generateCaseCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(8);
  let code = 'WS-';
  for (let i = 0; i < 8; i++) {
    if (i === 4) code += '-';
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

const PHRASE_WORDS = [
  'river', 'olive', 'morning', 'bridge', 'cedar', 'lantern', 'meadow', 'silver',
  'cloud', 'harbor', 'jasmine', 'pebble', 'valley', 'willow', 'breeze', 'acacia',
];

export function generateSecretPhrase(): string {
  const bytes = randomBytes(4);
  return Array.from(bytes)
    .map((b) => PHRASE_WORDS[b % PHRASE_WORDS.length])
    .join(' ');
}

export interface DerivedCaseKeys {
  verifierHash: string;
  aesKey: CryptoKey;
  saltB64: string;
}

/**
 * Derive both a server-safe status verifier and a local-only AES-256-GCM key
 * from the survivor's case code + secret phrase using PBKDF2-SHA256 (600k+) + HKDF.
 */
export async function deriveCaseKeys(
  caseCode: string,
  secretPhrase: string,
  saltB64?: string,
  iterations: number = PBKDF2_ITERATIONS
): Promise<DerivedCaseKeys> {
  const subtle = globalThis.crypto.subtle;
  const resolvedSaltB64 = saltB64 ?? generateSaltB64();
  const saltBytes = fromBase64(resolvedSaltB64);
  const input = te.encode(`${caseCode.trim().toUpperCase()}::${secretPhrase.trim().toLowerCase()}`);

  const baseKey = await subtle.importKey('raw', input, 'PBKDF2', false, ['deriveBits']);
  const masterBits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: saltBytes as BufferSource,
      iterations,
    },
    baseKey,
    256
  );

  const hkdfKey = await subtle.importKey('raw', masterBits, 'HKDF', false, [
    'deriveBits',
    'deriveKey',
  ]);

  // 1. Verifier branch
  const verifierBits = await subtle.deriveBits(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: saltBytes as BufferSource,
      info: te.encode('womensafe-status-verifier-v1'),
    },
    hkdfKey,
    256
  );
  const verifierDigest = await subtle.digest('SHA-256', verifierBits);
  const verifierHash = toHex(new Uint8Array(verifierDigest));

  // 2. Data encryption key branch (AES-256-GCM)
  const aesKey = await subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: saltBytes as BufferSource,
      info: te.encode('womensafe-report-aes-key-v1'),
    },
    hkdfKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  return { verifierHash, aesKey, saltB64: resolvedSaltB64 };
}

export interface EncryptedPayload {
  ciphertext: string;
  iv: string;
}

export async function encryptJson(
  aesKey: CryptoKey,
  payload: unknown
): Promise<EncryptedPayload> {
  const iv = randomBytes(12); // 96-bit random IV per record
  const encoded = te.encode(JSON.stringify(payload));
  const encrypted = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    aesKey,
    encoded
  );
  return {
    ciphertext: toBase64(new Uint8Array(encrypted)),
    iv: toBase64(iv),
  };
}

export async function decryptJson<T = unknown>(
  aesKey: CryptoKey,
  ciphertextB64: string,
  ivB64: string
): Promise<T> {
  const iv = fromBase64(ivB64);
  const ciphertext = fromBase64(ciphertextB64);
  const decrypted = await globalThis.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    aesKey,
    ciphertext as BufferSource
  );
  return JSON.parse(td.decode(decrypted)) as T;
}

export interface HybridEncryptedPacket {
  encryptedPacket: string;
  wrappedKey: string;
  iv: string;
}

export async function generateDemoRsaKeyPair(): Promise<{
  publicKeyJwk: JsonWebKey;
  privateKeyJwk: JsonWebKey;
}> {
  const kp = await globalThis.crypto.subtle.generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['encrypt', 'decrypt']
  );
  const publicKeyJwk = await globalThis.crypto.subtle.exportKey('jwk', kp.publicKey);
  const privateKeyJwk = await globalThis.crypto.subtle.exportKey('jwk', kp.privateKey);
  return { publicKeyJwk, privateKeyJwk };
}

/**
 * Hybrid-encrypts a minimal consented referral/booking packet to the recipient's
 * RSA-OAEP public key so only that partner or professional can decrypt it.
 */
export async function hybridEncryptPacket(
  recipientPublicKeyJwk: JsonWebKey,
  packet: unknown
): Promise<HybridEncryptedPacket> {
  const subtle = globalThis.crypto.subtle;
  const sessionKey = await subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
  const { ciphertext, iv } = await encryptJson(sessionKey, packet);
  const rawSessionKey = await subtle.exportKey('raw', sessionKey);

  const rsaPub = await subtle.importKey(
    'jwk',
    recipientPublicKeyJwk,
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    false,
    ['encrypt']
  );
  const wrapped = await subtle.encrypt(
    { name: 'RSA-OAEP' },
    rsaPub,
    rawSessionKey
  );

  return {
    encryptedPacket: ciphertext,
    wrappedKey: toBase64(new Uint8Array(wrapped)),
    iv,
  };
}

export async function hybridDecryptPacket<T = unknown>(
  recipientPrivateKeyJwk: JsonWebKey,
  packet: HybridEncryptedPacket
): Promise<T> {
  const subtle = globalThis.crypto.subtle;
  const rsaPriv = await subtle.importKey(
    'jwk',
    recipientPrivateKeyJwk,
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    false,
    ['decrypt']
  );
  const rawKey = await subtle.decrypt(
    { name: 'RSA-OAEP' },
    rsaPriv,
    fromBase64(packet.wrappedKey) as BufferSource
  );
  const sessionKey = await subtle.importKey(
    'raw',
    rawKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
  return decryptJson<T>(sessionKey, packet.encryptedPacket, packet.iv);
}

/**
 * Deterministic PIN verifier hash using PBKDF2-SHA256.
 */
export async function hashPin(pin: string, saltB64: string): Promise<string> {
  const subtle = globalThis.crypto.subtle;
  const baseKey = await subtle.importKey(
    'raw',
    te.encode(`pin:${pin}`),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: fromBase64(saltB64) as BufferSource,
      iterations: 100_000,
    },
    baseKey,
    256
  );
  return toHex(new Uint8Array(bits));
}

/**
 * Strips EXIF / GPS metadata from an image file client-side by decoding and
 * re-encoding onto an offscreen canvas.
 */
export async function stripImageExif(
  file: File
): Promise<{ cleanDataUrl: string; stripped: boolean; sizeBytes: number }> {
  if (typeof document === 'undefined') {
    return { cleanDataUrl: '', stripped: false, sizeBytes: 0 };
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image'));
      el.src = objectUrl;
    });
    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0, w, h);
    const cleanDataUrl = canvas.toDataURL('image/jpeg', 0.82);
    return {
      cleanDataUrl,
      stripped: true,
      sizeBytes: Math.round((cleanDataUrl.length * 3) / 4),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
