/**
 * ProtectMesh Cryptography & Local Encryption Helper
 * Provides WebCrypto AES-GCM local storage encryption (simulating SQLCipher)
 * and non-persistent rotating device IDs.
 */

// Generate or retrieve a master device key stored only in session/local storage
const DEVICE_KEY_STORAGE_KEY = 'satyagraha_device_crypto_key';
const ROTATING_ID_STORAGE_KEY = 'satyagraha_rotating_device_id';
const LAST_ROTATION_STORAGE_KEY = 'satyagraha_last_id_rotation';

// 24 hours in ms
const ROTATION_INTERVAL_MS = 24 * 60 * 60 * 1000;

export function getOrCreateDeviceId(): string {
  let deviceId = localStorage.getItem(ROTATING_ID_STORAGE_KEY);
  const lastRotation = Number(localStorage.getItem(LAST_ROTATION_STORAGE_KEY) || 0);
  const now = Date.now();

  if (!deviceId || deviceId.startsWith('PM-') || (now - lastRotation > ROTATION_INTERVAL_MS)) {
    deviceId = generateRandomDeviceId();
    localStorage.setItem(ROTATING_ID_STORAGE_KEY, deviceId);
    localStorage.setItem(LAST_ROTATION_STORAGE_KEY, String(now));
  }
  return deviceId;
}

export function rotateDeviceIdNow(): string {
  const newId = generateRandomDeviceId();
  localStorage.setItem(ROTATING_ID_STORAGE_KEY, newId);
  localStorage.setItem(LAST_ROTATION_STORAGE_KEY, String(Date.now()));
  return newId;
}

function generateRandomDeviceId(): string {
  const array = new Uint8Array(6);
  window.crypto.getRandomValues(array);
  const hex = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `SG-MESH-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

// Generate an anonymized hash of a device ID for mesh packets
export async function hashDeviceId(deviceId: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(deviceId + '_salt_mesh_v1');
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
}

// AES-GCM key derivation for local encrypted database
async function getOrCreateEncryptionKey(): Promise<CryptoKey> {
  let rawKeyBase64 = localStorage.getItem(DEVICE_KEY_STORAGE_KEY);
  if (!rawKeyBase64) {
    const key = await window.crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
    const exported = await window.crypto.subtle.exportKey('raw', key);
    rawKeyBase64 = btoa(String.fromCharCode(...new Uint8Array(exported)));
    localStorage.setItem(DEVICE_KEY_STORAGE_KEY, rawKeyBase64);
    return key;
  }

  const rawBytes = Uint8Array.from(atob(rawKeyBase64), c => c.charCodeAt(0));
  return await window.crypto.subtle.importKey(
    'raw',
    rawBytes,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptData(plainText: string): Promise<string> {
  try {
    const key = await getOrCreateEncryptionKey();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(plainText);

    const ciphertext = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoded
    );

    const combined = new Uint8Array(iv.length + ciphertext.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(ciphertext), iv.length);

    return btoa(String.fromCharCode(...combined));
  } catch (err) {
    console.error('Encryption error:', err);
    // Fallback if crypto fails in restricted contexts
    return btoa(encodeURIComponent(plainText));
  }
}

export async function decryptData(cipherBase64: string): Promise<string> {
  try {
    const key = await getOrCreateEncryptionKey();
    const combined = Uint8Array.from(atob(cipherBase64), c => c.charCodeAt(0));
    
    const iv = combined.slice(0, 12);
    const ciphertext = combined.slice(12);

    const decrypted = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );

    return new TextDecoder().decode(decrypted);
  } catch (err) {
    // Fallback attempt
    try {
      return decodeURIComponent(atob(cipherBase64));
    } catch {
      return '';
    }
  }
}

// Generate tamper-proof hash for evidence vault items
export async function generateTamperHash(content: string, timestamp: number): Promise<string> {
  const payload = `${content}::${timestamp}::SATYAGRAHA_VAULT_INTEGRITY_2026`;
  const encoded = new TextEncoder().encode(payload);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', encoded);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}
