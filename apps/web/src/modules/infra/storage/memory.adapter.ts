import type {
  LocalCollectionItem,
  LocalCollectionStore,
} from './storage.interface';

export class MemoryCollectionStore<TItem extends LocalCollectionItem>
  implements LocalCollectionStore<TItem>
{
  private readonly items = new Map<string, TItem>();

  async put(item: TItem): Promise<void> {
    this.items.set(item.id, item);
  }

  async getAll(): Promise<TItem[]> {
    return Array.from(this.items.values());
  }

  async removeMany(ids: readonly string[]): Promise<void> {
    for (const id of ids) {
      this.items.delete(id);
    }
  }

  async clear(): Promise<void> {
    this.items.clear();
  }
}
