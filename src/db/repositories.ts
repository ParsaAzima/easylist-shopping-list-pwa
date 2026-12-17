import type { BackupData, Category, FrequentItem, ShoppingItem, ShoppingList } from "../types";
import { db, readSettings, writeSettings } from "./database";

/**
 * Data-access layer. UI components never touch IndexedDB directly;
 * all persistence goes through these functions.
 */

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-dairy", name: "لبنیات", icon: "Milk", sortOrder: 1 },
  { id: "cat-produce", name: "میوه و سبزیجات", icon: "Carrot", sortOrder: 2 },
  { id: "cat-bakery", name: "نان و غلات", icon: "Wheat", sortOrder: 3 },
  { id: "cat-protein", name: "گوشت و پروتئین", icon: "Drumstick", sortOrder: 4 },
  { id: "cat-drinks", name: "نوشیدنی", icon: "CupSoda", sortOrder: 5 },
  { id: "cat-pantry", name: "مواد غذایی", icon: "Package", sortOrder: 6 },
  { id: "cat-hygiene", name: "بهداشتی", icon: "Sparkles", sortOrder: 7 },
  { id: "cat-cleaning", name: "نظافت", icon: "SprayCan", sortOrder: 8 },
  { id: "cat-other", name: "سایر", icon: "LayoutGrid", sortOrder: 9 },
];

const DEFAULT_FREQUENT: Array<Omit<FrequentItem, "id" | "createdAt">> = [
  { name: "شیر", quantity: 1, unit: "لیتر", categoryId: "cat-dairy" },
  { name: "ماست", quantity: 1, unit: "بسته", categoryId: "cat-dairy" },
  { name: "پنیر", quantity: 1, unit: "بسته", categoryId: "cat-dairy" },
  { name: "تخم‌مرغ", quantity: 1, unit: "بسته", categoryId: "cat-protein" },
  { name: "گوشت گوسفندی", quantity: 1, unit: "کیلو", categoryId: "cat-protein" },
  { name: "مرغ", quantity: 1, unit: "عدد", categoryId: "cat-protein" },
  { name: "نان لواش", quantity: 1, unit: "بسته", categoryId: "cat-bakery" },
  { name: "برنج", quantity: 1, unit: "کیلو", categoryId: "cat-bakery" },
  { name: "سیب‌زمینی", quantity: 1, unit: "کیلو", categoryId: "cat-produce" },
  { name: "گوجه‌فرنگی", quantity: 1, unit: "کیلو", categoryId: "cat-produce" },
  { name: "پیاز", quantity: 1, unit: "کیلو", categoryId: "cat-produce" },
  { name: "آب معدنی", quantity: 1, unit: "بسته", categoryId: "cat-drinks" },
  { name: "چای", quantity: 1, unit: "بسته", categoryId: "cat-drinks" },
  { name: "قهوه", quantity: 1, unit: "بسته", categoryId: "cat-drinks" },
  { name: "روغن مایع", quantity: 1, unit: "بطری", categoryId: "cat-pantry" },
  { name: "شکر", quantity: 1, unit: "کیلو", categoryId: "cat-pantry" },
  { name: "نمک", quantity: 1, unit: "بسته", categoryId: "cat-pantry" },
  { name: "شامپو", quantity: 1, unit: "عدد", categoryId: "cat-hygiene" },
  { name: "خمیردندان", quantity: 1, unit: "عدد", categoryId: "cat-hygiene" },
  { name: "مایع ظرفشویی", quantity: 1, unit: "بطری", categoryId: "cat-cleaning" },
  { name: "دستمال کاغذی", quantity: 1, unit: "بسته", categoryId: "cat-cleaning" },
];

export async function seedIfEmpty(): Promise<void> {
  const [catCount, freqCount] = await Promise.all([
    db.categories.count(),
    db.frequentItems.count(),
  ]);
  if (catCount === 0) {
    await db.categories.bulkAdd(DEFAULT_CATEGORIES);
  }
  if (freqCount === 0) {
    const now = Date.now();
    await db.frequentItems.bulkAdd(
      DEFAULT_FREQUENT.map((f, i) => ({
        ...f,
        id: `freq-seed-${i}`,
        createdAt: now + i,
      }))
    );
  }
}

export async function loadAll(): Promise<{
  lists: ShoppingList[];
  items: ShoppingItem[];
  frequentItems: FrequentItem[];
  categories: Category[];
}> {
  const [lists, items, frequentItems, categories] = await Promise.all([
    db.lists.orderBy("updatedAt").reverse().toArray(),
    db.items.toArray(),
    db.frequentItems.orderBy("createdAt").toArray(),
    db.categories.orderBy("sortOrder").toArray(),
  ]);
  return { lists, items, frequentItems, categories };
}

export async function insertList(list: ShoppingList): Promise<void> {
  await db.lists.add(list);
}

export async function updateList(list: ShoppingList): Promise<void> {
  await db.lists.put(list);
}

export async function removeList(listId: string): Promise<void> {
  await db.transaction("rw", [db.lists, db.items], async () => {
    await db.items.where("listId").equals(listId).delete();
    await db.lists.delete(listId);
  });
}

export async function insertItem(item: ShoppingItem): Promise<void> {
  await db.items.add(item);
}

export async function updateItem(item: ShoppingItem): Promise<void> {
  await db.items.put(item);
}

export async function removeItem(itemId: string): Promise<void> {
  await db.items.delete(itemId);
}

export async function removePurchasedItems(listId: string): Promise<ShoppingItem[]> {
  const purchased = await db.items
    .where("listId")
    .equals(listId)
    .filter((i) => i.isPurchased)
    .toArray();
  await db.items.where("listId").equals(listId).filter((i) => i.isPurchased).delete();
  return purchased;
}

export async function insertFrequent(item: FrequentItem): Promise<void> {
  await db.frequentItems.add(item);
}

export async function removeFrequent(id: string): Promise<void> {
  await db.frequentItems.delete(id);
}

export async function touchList(listId: string): Promise<void> {
  const list = await db.lists.get(listId);
  if (list) {
    await db.lists.update(listId, { updatedAt: Date.now() });
  }
}

export async function exportBackup(): Promise<BackupData> {
  const [lists, items, frequentItems, categories, settings] = await Promise.all([
    db.lists.toArray(),
    db.items.toArray(),
    db.frequentItems.toArray(),
    db.categories.toArray(),
    readSettings(),
  ]);
  return {
    version: 1,
    exportedAt: Date.now(),
    lists,
    items,
    frequentItems,
    categories,
    settings: settings ?? { theme: "system", fontSize: "normal", haptics: true, hidePurchased: false },
  };
}

export async function importBackup(data: BackupData): Promise<void> {
  await db.transaction("rw", [db.lists, db.items, db.frequentItems, db.categories, db.meta], async () => {
    await db.lists.clear();
    await db.items.clear();
    await db.frequentItems.clear();
    await db.categories.clear();
    if (data.lists.length) await db.lists.bulkAdd(data.lists);
    if (data.items.length) await db.items.bulkAdd(data.items);
    if (data.frequentItems.length) await db.frequentItems.bulkAdd(data.frequentItems);
    if (data.categories.length) await db.categories.bulkAdd(data.categories);
    if (data.settings) await writeSettings(data.settings);
  });
}

export async function clearAllData(): Promise<void> {
  await db.transaction("rw", [db.lists, db.items, db.frequentItems, db.categories, db.meta], async () => {
    await db.lists.clear();
    await db.items.clear();
    await db.frequentItems.clear();
    await db.categories.clear();
    await db.meta.clear();
  });
  await seedIfEmpty();
}
