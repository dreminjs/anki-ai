import { MemoryCollectionStore } from './memory.adapter';
import type {
  LocalCollectionItem,
  LocalCollectionStore,
} from './storage.interface';

const DB_VERSION = 1;
const openDbPromises = new Map<string, Promise<IDBDatabase>>();

function isIndexedDbSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDatabase(dbName: string, storeName: string): Promise<IDBDatabase> {
  const cachedKey = `${dbName}:${DB_VERSION}:${storeName}`;
  const existing = openDbPromises.get(cachedKey);
  if (existing) {
    return existing;
  }

  const promise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = window.indexedDB.open(dbName, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        openDbPromises.delete(cachedKey);
      };
      resolve(db);
    };

    request.onerror = () => {
      openDbPromises.delete(cachedKey);
      reject(request.error ?? new Error(`Failed to open IndexedDB "${dbName}"`));
    };
  });

  openDbPromises.set(cachedKey, promise);
  return promise;
}

function awaitRequest<TResult>(request: IDBRequest<TResult>): Promise<TResult> {
  return new Promise<TResult>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

function awaitTransaction(transaction: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction failed'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction aborted'));
  });
}

export class IndexedDbCollectionStore<TItem extends LocalCollectionItem>
  implements LocalCollectionStore<TItem>
{
  private readonly fallback = new MemoryCollectionStore<TItem>();
  private useFallback = false;

  constructor(
    private readonly dbName: string,
    private readonly storeName: string,
  ) {}

  private async getDb(): Promise<IDBDatabase | null> {
    if (this.useFallback || !isIndexedDbSupported()) {
      this.useFallback = true;
      return null;
    }

    try {
      return await openDatabase(this.dbName, this.storeName);
    } catch {
      this.useFallback = true;
      return null;
    }
  }

  async put(item: TItem): Promise<void> {
    const db = await this.getDb();
    if (!db) {
      await this.fallback.put(item);
      return;
    }

    const tx = db.transaction(this.storeName, 'readwrite');
    tx.objectStore(this.storeName).put(item);
    await awaitTransaction(tx);
  }

  async getAll(): Promise<TItem[]> {
    const db = await this.getDb();
    if (!db) {
      return this.fallback.getAll();
    }

    const tx = db.transaction(this.storeName, 'readonly');
    const result = await awaitRequest<TItem[]>(
      tx.objectStore(this.storeName).getAll(),
    );
    return result;
  }

  async removeMany(ids: readonly string[]): Promise<void> {
    if (ids.length === 0) return;

    const db = await this.getDb();
    if (!db) {
      await this.fallback.removeMany(ids);
      return;
    }

    const tx = db.transaction(this.storeName, 'readwrite');
    const store = tx.objectStore(this.storeName);
    for (const id of ids) {
      store.delete(id);
    }
    await awaitTransaction(tx);
  }

  async clear(): Promise<void> {
    const db = await this.getDb();
    if (!db) {
      await this.fallback.clear();
      return;
    }

    const tx = db.transaction(this.storeName, 'readwrite');
    tx.objectStore(this.storeName).clear();
    await awaitTransaction(tx);
  }
}
