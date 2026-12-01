import { openDB, deleteDB, type IDBPDatabase } from 'idb';
import { EMERGENCY_CONFIG } from '@/config/emergency';

const DB_NAME = 'dailynotes-vault';
const DB_VERSION = 1;
const STORE_NAME = 'encrypted_records';

export interface EncryptedVaultRecord {
  id: string;
  kind: 'draft_report' | 'safety_plan' | 'journal' | 'offline_queue';
  ciphertext: string;
  iv: string;
  expiresAt: number;
  updatedAt: number;
}

async function getDb(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    },
  });
}

export async function putEncryptedVaultRecord(
  record: EncryptedVaultRecord
): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await getDb();
  await db.put(STORE_NAME, record);
}

export async function getEncryptedVaultRecord(
  id: string
): Promise<EncryptedVaultRecord | null> {
  if (typeof indexedDB === 'undefined') return null;
  const db = await getDb();
  const item = (await db.get(STORE_NAME, id)) as EncryptedVaultRecord | undefined;
  if (!item) return null;
  if (item.expiresAt < Date.now()) {
    await db.delete(STORE_NAME, id);
    return null;
  }
  return item;
}

export async function purgeExpiredVaultRecords(): Promise<number> {
  if (typeof indexedDB === 'undefined') return 0;
  const db = await getDb();
  const all = (await db.getAll(STORE_NAME)) as EncryptedVaultRecord[];
  let purged = 0;
  const now = Date.now();
  for (const item of all) {
    if (item.expiresAt < now) {
      await db.delete(STORE_NAME, item.id);
      purged++;
    }
  }
  return purged;
}

/**
 * Deletes all opt-in encrypted IndexedDB data, sessionStorage, and runtime caches.
 */
export async function wipeAllLocalData(): Promise<void> {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.clear();
    }
  } catch {
    // ignore storage errors on locked browsers
  }

  try {
    if (typeof indexedDB !== 'undefined') {
      await deleteDB(DB_NAME);
    }
  } catch {
    // ignore idb errors
  }

  try {
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => !k.includes('serwist-precache'))
          .map((k) => caches.delete(k))
      );
    }
  } catch {
    // ignore cache errors
  }
}

/**
 * Executes Quick Exit: wipes memory callback, clears local session/caches,
 * and replaces browser history entry with a neutral site.
 */
export async function executeQuickExit(
  wipeMemoryFn: () => void,
  redirectUrl: string = EMERGENCY_CONFIG.quickExitFallbackUrl
): Promise<void> {
  wipeMemoryFn();
  await wipeAllLocalData();
  if (typeof window !== 'undefined') {
    window.location.replace(redirectUrl);
  }
}
