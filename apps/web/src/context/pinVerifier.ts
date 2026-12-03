/**
 * Device-side parent PIN verifier.
 *
 * The PIN itself is never stored. Instead the device keeps a salted
 * PBKDF2-SHA256 verifier record (same parameters as the server's
 * password hashing) so offline unlock/change checks can run without
 * holding the plaintext PIN. A legacy plaintext key from before this
 * hardening is migrated to a verifier and deleted on first use.
 *
 * Honest limit: a 4-digit PIN has only 10,000 combinations, so the
 * verifier stops casual reading (devtools/storage shows a hash, not
 * the PIN) but not offline brute force by someone who extracts it.
 * The server-side attempt throttle is the barrier against guessing.
 */

export const PIN_VERIFIER_STORAGE_KEY = 'math_archer_parent_pin_verifier';
export const LEGACY_PIN_STORAGE_KEY = 'math_archer_parent_pin';

/** Demo PIN accepted offline when no verifier exists yet (fresh device). */
const DEMO_PIN = '1234';

interface PinVerifierRecord {
  salt: string;
  hash: string;
}

async function derivePinHash(pin: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(pin),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const derivedKey = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: enc.encode(salt),
      iterations: 10000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(derivedKey))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readVerifier(): PinVerifierRecord | null {
  try {
    const raw = localStorage.getItem(PIN_VERIFIER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PinVerifierRecord>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return { salt: parsed.salt, hash: parsed.hash };
    }
    return null;
  } catch {
    return null;
  }
}

/** Store a verifier for the PIN and remove any legacy plaintext key. */
export async function storePinVerifier(pin: string): Promise<void> {
  const salt = crypto.randomUUID().replace(/-/g, '');
  const hash = await derivePinHash(pin, salt);
  try {
    localStorage.setItem(PIN_VERIFIER_STORAGE_KEY, JSON.stringify({ salt, hash }));
    localStorage.removeItem(LEGACY_PIN_STORAGE_KEY);
  } catch {
    // Storage unavailable (private mode etc.) — offline checks will
    // fall back to the demo behavior, same as before this hardening.
  }
}

/** Convert a legacy plaintext PIN key to a verifier, deleting the plaintext. */
export async function migrateLegacyPin(): Promise<void> {
  try {
    const legacy = localStorage.getItem(LEGACY_PIN_STORAGE_KEY);
    if (legacy) {
      await storePinVerifier(legacy);
    }
  } catch {
    // ignore
  }
}

/**
 * Check a PIN against the device verifier. Migrates any legacy
 * plaintext key first. With no verifier on the device, only the demo
 * PIN matches, preserving the fresh-device offline behavior.
 */
export async function verifyPinLocally(pin: string): Promise<boolean> {
  await migrateLegacyPin();
  const verifier = readVerifier();
  if (!verifier) {
    return pin === DEMO_PIN;
  }
  const hash = await derivePinHash(pin, verifier.salt);
  return hash === verifier.hash;
}
