const DB_NAME = "techuniverse-cache";
const STORE = "entries";

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;
const memoryCache = new Map<string, CacheEntry<unknown>>();

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB no disponible"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) {
        req.result.createObjectStore(STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("No se pudo abrir IndexedDB"));
  });

  return dbPromise;
}

async function idbRequest<T>(op: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const req = op(tx.objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Operación de caché fallida"));
  });
}

export async function getCache<T>(key: string, ttlMs: number): Promise<T | null> {
  try {
    const entry = await idbRequest(
      (store) => store.get(key) as IDBRequest<CacheEntry<T> | undefined>,
    );
    if (!entry) return null;
    if (Date.now() - entry.timestamp > ttlMs) {
      await setCache(key, null);
      return null;
    }
    return entry.data;
  } catch {
    const entry = memoryCache.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;
    if (Date.now() - entry.timestamp > ttlMs) {
      memoryCache.delete(key);
      return null;
    }
    return entry.data;
  }
}

export async function setCache<T>(key: string, data: T): Promise<void> {
  const entry: CacheEntry<T> = { data, timestamp: Date.now() };
  memoryCache.set(key, entry as CacheEntry<unknown>);
  try {
    await idbRequest((store) => store.put(entry, key));
  } catch {
    // IndexedDB no disponible: queda la copia en memoria
  }
}

export async function clearCache(): Promise<void> {
  memoryCache.clear();
  try {
    await idbRequest((store) => store.clear());
  } catch {
    // sin efecto
  }
}
