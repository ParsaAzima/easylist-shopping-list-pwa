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
