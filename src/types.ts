export type Unit = "عدد" | "کیلو" | "گرم" | "لیتر" | "بسته" | "بطری" | "قوطی" | "دانه";

export const UNITS: Unit[] = ["عدد", "کیلو", "گرم", "لیتر", "بسته", "بطری", "قوطی", "دانه"];

export interface Category {
  id: string;
  name: string;
  icon: string;
  sortOrder: number;
}

export interface ShoppingList {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}

export interface ShoppingItem {
  id: string;
  listId: string;
  name: string;
  quantity: number;
  unit: Unit;
  categoryId: string;
  notes: string;
  isPurchased: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface FrequentItem {
  id: string;
  name: string;
  quantity: number;
  unit: Unit;
  categoryId: string;
  createdAt: number;
}

export type ThemeMode = "light" | "dark" | "system";
export type FontSizeMode = "normal" | "large" | "xl";

export interface Settings {
  theme: ThemeMode;
  fontSize: FontSizeMode;
  haptics: boolean;
  hidePurchased: boolean;
}

export interface BackupData {
  version: 1;
  exportedAt: number;
  lists: ShoppingList[];
  items: ShoppingItem[];
  frequentItems: FrequentItem[];
  categories: Category[];
  settings: Settings;
}

export interface ItemDraft {
  name: string;
  quantity: number;
  unit: Unit;
  categoryId: string;
  notes: string;
}
