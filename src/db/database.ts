import Dexie, { type Table } from "dexie";
import type { Category, FrequentItem, Settings, ShoppingItem, ShoppingList } from "../types";

export const SETTINGS_KEY = "app-settings";

export class EasyListDB extends Dexie {
  lists!: Table<ShoppingList, string>;
  items!: Table<ShoppingItem, string>;
  frequentItems!: Table<FrequentItem, string>;
  categories!: Table<Category, string>;
  meta!: Table<{ key: string; value: unknown }, string>;

  constructor() {
    super("easylist-db");
    this.version(1).stores({
      lists: "id, updatedAt",
      items: "id, listId, categoryId, isPurchased",
      frequentItems: "id, categoryId",
      categories: "id, sortOrder",
      meta: "key",
    });
    // v2: add the missing `createdAt` index on frequentItems.
    // loadAll() sorts frequent items via orderBy("createdAt"), which Dexie
    // rejects with a SchemaError when the key path is not indexed.
    // Existing v1 databases migrate automatically and keep their data.
    this.version(2).stores({
      lists: "id, updatedAt",
      items: "id, listId, categoryId, isPurchared",
      frequentItems: "id, categoryId, createdAt",
      categories: "id, sortOrder",
      meta: "key",
    });
  }
}

export const db = new EasyListDB();

export async function readSettings(): Promise<Settings | null> {
  const row = await db.meta.get(SETTINGS_KEY);
  return (row?.value as Settings) ?? null;
}

export async function writeSettings(settings: Settings): Promise<void> {
  await db.meta.put({ key: SETTINGS_KEY, value: settings });
}
