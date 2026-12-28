import { personalConfig } from './personal';
import type { MemoryCategoryConfig, MemoryEntry } from './schema';

/* Memory Lane content. Entries are placeholders until real photos and
   captions are added in the active configuration. */

export const memoryCategories: MemoryCategoryConfig[] = personalConfig.memories;

export const isMemoryPlaceholder = (entry: MemoryEntry): boolean => !entry.photo || Boolean(entry.placeholder);

export const getMemoryCategory = (id: string): MemoryCategoryConfig | undefined =>
  memoryCategories.find((category) => category.id === id);
