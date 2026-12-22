/**
 * Platform-agnostic persistence port for offline-first collections.
 * Web implements this via IndexedDB; React Native can swap in SQLite, MMKV, or AsyncStorage
 * without changing any domain or feature code.
 */
export interface LocalCollectionItem {
  id: string;
}

export interface LocalCollectionStore<TItem extends LocalCollectionItem> {
  put(item: TItem): Promise<void>;
  getAll(): Promise<TItem[]>;
  removeMany(ids: readonly string[]): Promise<void>;
  clear(): Promise<void>;
}
