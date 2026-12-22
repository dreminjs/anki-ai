import { IndexedDbCollectionStore } from './indexed-db.adapter';
import type {
  LocalCollectionItem,
  LocalCollectionStore,
} from './storage.interface';

export type { LocalCollectionItem, LocalCollectionStore } from './storage.interface';

const DEFAULT_DB_NAME = 'senso-offline-db';

/**
 * Single factory swap point for future React Native migration.
 */
export function createLocalCollectionStore<TItem extends LocalCollectionItem>(
  storeName: string,
  dbName = DEFAULT_DB_NAME,
): LocalCollectionStore<TItem> {
  return new IndexedDbCollectionStore<TItem>(dbName, storeName);
}
