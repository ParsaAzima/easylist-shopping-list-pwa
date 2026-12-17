import { create } from "zustand";
import type {
  BackupData,
  Category,
  FrequentItem,
  ItemDraft,
  Settings,
  ShoppingItem,
  ShoppingList,
} from "../types";
import { newId } from "../lib/format";
import {
  clearAllData,
  exportBackup,
  importBackup,
  insertFrequent,
  insertItem,
  insertList,
  loadAll,
  removeFrequent,
  removeItem,
  removeList,
  removePurchasedItems,
  seedIfEmpty,
  touchList,
  updateItem,
  updateList,
} from "../db/repositories";
import { readSettings, writeSettings } from "../db/database";

export interface ToastState {
  id: number;
  message: string;
  actionLabel?: string;
}

const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  fontSize: "normal",
  haptics: true,
  hidePurchased: false,
};

interface AppState {
  initialized: boolean;
  loading: boolean;
  lists: ShoppingList[];
  items: ShoppingItem[];
  frequentItems: FrequentItem[];
  categories: Category[];
  settings: Settings;
  toast: ToastState | null;
  installPrompt: Event | null;

  init: () => Promise<void>;
  showToast: (message: string, actionLabel?: string, onAction?: () => void) => void;
  dismissToast: () => void;
  setInstallPrompt: (e: Event | null) => void;

  createList: (title: string) => Promise<ShoppingList>;
  renameList: (id: string, title: string) => Promise<void>;
  deleteList: (id: string) => Promise<void>;

  addItem: (listId: string, draft: ItemDraft) => Promise<ShoppingItem>;
  updateItem: (id: string, draft: ItemDraft) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  togglePurchased: (id: string) => Promise<void>;
  clearPurchased: (listId: string) => Promise<void>;
  undoDeleteItem: (item: ShoppingItem) => Promise<void>;

  addFrequent: (draft: Omit<FrequentItem, "id" | "createdAt">) => Promise<void>;
  deleteFrequent: (id: string) => Promise<void>;
  addFrequentToList: (listId: string, freq: FrequentItem) => Promise<void>;

  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  doExport: () => Promise<void>;
  doImport: (data: BackupData) => Promise<void>;
  doClearAll: () => Promise<void>;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;
let toastAction: (() => void) | null = null;

export function vibrate(settings: Settings, ms = 12): void {
  if (settings.haptics && typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(ms);
    } catch {
      /* haptics not supported — ignore */
    }
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  initialized: false,
  loading: true,
  lists: [],
  items: [],
  frequentItems: [],
  categories: [],
  settings: DEFAULT_SETTINGS,
  toast: null,
  installPrompt: null,

  init: async () => {
    set({ loading: true });
    await seedIfEmpty();
    const [data, settings] = await Promise.all([loadAll(), readSettings()]);
    set({
      lists: data.lists,
      items: data.items,
      frequentItems: data.frequentItems,
      categories: data.categories,
      settings: settings ?? DEFAULT_SETTINGS,
      initialized: true,
      loading: false,
    });
  },

  showToast: (message, actionLabel, onAction) => {
    if (toastTimer) clearTimeout(toastTimer);
    toastAction = onAction ?? null;
    set({ toast: { id: Date.now(), message, actionLabel } });
    toastTimer = setTimeout(() => {
      set({ toast: null });
      toastAction = null;
    }, 5000);
  },

  dismissToast: () => {
    if (toastTimer) clearTimeout(toastTimer);
    toastAction = null;
    set({ toast: null });
  },

  setInstallPrompt: (e) => set({ installPrompt: e }),

  createList: async (title) => {
    const now = Date.now();
    const list: ShoppingList = { id: newId(), title: title.trim(), createdAt: now, updatedAt: now };
    await insertList(list);
    set((s) => ({ lists: [list, ...s.lists] }));
    vibrate(get().settings);
    return list;
  },

  renameList: async (id, title) => {
    const list = get().lists.find((l) => l.id === id);
    if (!list) return;
    const updated = { ...list, title: title.trim(), updatedAt: Date.now() };
    await updateList(updated);
    set((s) => ({ lists: s.lists.map((l) => (l.id === id ? updated : l)) }));
  },

  deleteList: async (id) => {
    await removeList(id);
    set((s) => ({
      lists: s.lists.filter((l) => l.id !== id),
      items: s.items.filter((i) => i.listId !== id),
    }));
    vibrate(get().settings, 20);
  },

  addItem: async (listId, draft) => {
    const now = Date.now();
    const item: ShoppingItem = {
      id: newId(),
      listId,
      name: draft.name.trim(),
      quantity: draft.quantity,
      unit: draft.unit,
      categoryId: draft.categoryId,
      notes: draft.notes.trim(),
      isPurchased: false,
      createdAt: now,
      updatedAt: now,
    };
    await insertItem(item);
    await touchList(listId);
    set((s) => ({
      items: [...s.items, item],
      lists: s.lists.map((l) => (l.id === listId ? { ...l, updatedAt: now } : l)),
    }));
    vibrate(get().settings);
    return item;
  },

  updateItem: async (id, draft) => {
    const item = get().items.find((i) => i.id === id);
    if (!item) return;
    const updated: ShoppingItem = {
      ...item,
      name: draft.name.trim(),
      quantity: draft.quantity,
      unit: draft.unit,
      categoryId: draft.categoryId,
      notes: draft.notes.trim(),
      updatedAt: Date.now(),
    };
    await updateItem(updated);
    await touchList(item.listId);
    set((s) => ({ items: s.items.map((i) => (i.id === id ? updated : i)) }));
    vibrate(get().settings);
  },

  deleteItem: async (id) => {
    const item = get().items.find((i) => i.id === id);
    if (!item) return;
    await removeItem(id);
    set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
    vibrate(get().settings, 20);
    get().showToast("قلم حذف شد", "بازگردانی", () => {
      void get().undoDeleteItem(item);
    });
  },

  undoDeleteItem: async (item) => {
    await insertItem(item);
    set((s) => ({ items: [...s.items, item] }));
    get().showToast("قلم بازگردانده شد");
  },

  togglePurchased: async (id) => {
    const item = get().items.find((i) => i.id === id);
    if (!item) return;
    const updated = { ...item, isPurchased: !item.isPurchased, updatedAt: Date.now() };
    await updateItem(updated);
    set((s) => ({ items: s.items.map((i) => (i.id === id ? updated : i)) }));
    vibrate(get().settings);
  },

  clearPurchased: async (listId) => {
    const removed = await removePurchasedItems(listId);
    if (removed.length === 0) return;
    await touchList(listId);
    set((s) => ({ items: s.items.filter((i) => !(i.listId === listId && i.isPurchased)) }));
    vibrate(get().settings, 20);
    get().showToast(`${removed.length} قلم خریدشده حذف شد`, "بازگردانی", () => {
      void Promise.all(removed.map((i) => insertItem(i))).then(() => {
        set((s) => ({ items: [...s.items, ...removed] }));
        get().showToast("قلم‌ها بازگردانده شدند");
      });
    });
  },

  addFrequent: async (draft) => {
    const item: FrequentItem = { ...draft, id: newId(), createdAt: Date.now() };
    await insertFrequent(item);
    set((s) => ({ frequentItems: [...s.frequentItems, item] }));
    vibrate(get().settings);
  },

  deleteFrequent: async (id) => {
    const item = get().frequentItems.find((f) => f.id === id);
    if (!item) return;
    await removeFrequent(id);
    set((s) => ({ frequentItems: s.frequentItems.filter((f) => f.id !== id) }));
    vibrate(get().settings, 20);
    get().showToast("قلم حذف شد", "بازگردانی", () => {
      void insertFrequent(item).then(() => {
        set((s) => ({ frequentItems: [...s.frequentItems, item] }));
        get().showToast("قلم بازگردانده شد");
      });
    });
  },

  addFrequentToList: async (listId, freq) => {
    await get().addItem(listId, {
      name: freq.name,
      quantity: freq.quantity,
      unit: freq.unit,
      categoryId: freq.categoryId,
      notes: "",
    });
    get().showToast(`«${freq.name}» به لیست اضافه شد`);
  },

  updateSettings: async (patch) => {
    const next = { ...get().settings, ...patch };
    await writeSettings(next);
    set({ settings: next });
    if (patch.haptics === true) vibrate(next, 15);
  },

  doExport: async () => {
    const data = await exportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .format(new Date())
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
    a.href = url;
    a.download = `easylist-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    get().showToast("پشتیبان‌گیری دانلود شد");
  },

  doImport: async (data) => {
    await importBackup(data);
    const fresh = await loadAll();
    set({
      lists: fresh.lists,
      items: fresh.items,
      frequentItems: fresh.frequentItems,
      categories: fresh.categories,
      settings: data.settings ?? get().settings,
    });
    get().showToast("پشتیبان‌گیری با موفقیت وارد شد");
  },

  doClearAll: async () => {
    await clearAllData();
    const fresh = await loadAll();
    set({
      lists: fresh.lists,
      items: fresh.items,
      frequentItems: fresh.frequentItems,
      categories: fresh.categories,
      settings: DEFAULT_SETTINGS,
    });
    get().showToast("همه داده‌ها پاک شدند");
  },
}));

/** Run the pending toast action (used by the Toast component). */
export function runToastAction(): void {
  const action = toastAction;
  toastAction = null;
  action?.();
}
