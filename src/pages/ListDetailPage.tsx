import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  ShoppingBasket,
  Trash2,
} from "lucide-react";
import { useAppStore } from "../store/appStore";
import { formatFullDate, formatQuantity, parseQuantity, toFa } from "../lib/format";
import { UNITS, type ItemDraft, type ShoppingItem, type Unit } from "../types";
import {
  CategoryIcon,
  ConfirmDialog,
  EmptyState,
  IconButton,
  PrimaryButton,
  SecondaryButton,
  Sheet,
  Toggle,
} from "../components/ui";
import { cn } from "../utils/cn";

/* ---------------- Item editor (add / edit) ---------------- */

function ItemEditor({
  open,
  onClose,
  listId,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  listId: string;
  editing: ShoppingItem | null;
}) {
  const categories = useAppStore((s) => s.categories);
  const addItem = useAppStore((s) => s.addItem);
  const updateItem = useAppStore((s) => s.updateItem);
  const showToast = useAppStore((s) => s.showToast);

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState<Unit>("عدد");
  const [categoryId, setCategoryId] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  // Reset form whenever the sheet opens or the edited item changes
  const [sessionKey, setSessionKey] = useState("");
  const key = editing ? `edit-${editing.id}` : "add";
  if (open && sessionKey !== key) {
    setSessionKey(key);
    if (editing) {
      setName(editing.name);
      setQuantity(String(editing.quantity));
      setUnit(editing.unit);
      setCategoryId(editing.categoryId);
      setNotes(editing.notes);
    } else {
      setName("");
      setQuantity("1");
      setUnit("عدد");
      setCategoryId(categories[0]?.id ?? "");
      setNotes("");
    }
    setError("");
  }
  if (!open && sessionKey !== "") setSessionKey("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) {
      setError("نام قلم را بنویسید");
      return;
    }
    const q = parseQuantity(quantity);
    if (q === null) {
      setError("مقدار را درست وارد کنید (مثلاً ۲)");
      return;
    }
    const draft: ItemDraft = { name: n, quantity: q, unit, categoryId, notes };
    if (editing) {
      await updateItem(editing.id, draft);
      showToast("قلم به‌روزرسانی شد");
      onClose();
    } else {
      await addItem(listId, draft);
      // Fast-add: keep the sheet open, clear for the next item
      setName("");
      setNotes("");
      setError("");
      showToast(`«${n}» اضافه شد`);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? "ویرایش قلم" : "افزودن قلم"}>
      <form onSubmit={submit} noValidate>
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="item-name" className="mb-2 block text-[1.05rem] font-bold">
              نام قلم <span aria-hidden="true" className="text-danger">*</span>
            </label>
            <input
              id="item-name"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="مثلاً: شیر"
              className="min-h-[56px] w-full rounded-xl border border-line bg-surface px-4 text-[1.1rem] text-ink placeholder:text-muted"
              aria-invalid={!!error}
              aria-describedby={error ? "item-error" : undefined}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="item-qty" className="mb-2 block text-[1.05rem] font-bold">
                مقدار
              </label>
              <input
                id="item-qty"
                inputMode="decimal"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="min-h-[56px] w-full rounded-xl border border-line bg-surface px-4 text-[1.1rem] text-ink"
              />
            </div>
            <div>
              <label htmlFor="item-unit" className="mb-2 block text-[1.05rem] font-bold">
                واحد
              </label>
              <select
                id="item-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as Unit)}
                className="min-h-[56px] w-full rounded-xl border border-line bg-surface px-3 text-[1.1rem] text-ink"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="item-cat" className="mb-2 block text-[1.05rem] font-bold">
              دسته‌بندی
            </label>
            <select
              id="item-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="min-h-[56px] w-full rounded-xl border border-line bg-surface px-3 text-[1.1rem] text-ink"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="item-notes" className="mb-2 block text-[1.05rem] font-bold">
              یادداشت <span className="font-normal text-muted">(اختیاری)</span>
            </label>
            <input
              id="item-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثلاً: کم‌چرب"
              className="min-h-[56px] w-full rounded-xl border border-line bg-surface px-4 text-[1.1rem] text-ink placeholder:text-muted"
            />
          </div>

          {error && (
            <p id="item-error" role="alert" className="text-[1rem] font-bold text-danger">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 pt-1">
            <PrimaryButton type="submit">
              <Plus className="h-5 w-5" aria-hidden="true" />
              {editing ? "ذخیره تغییرات" : "افزودن به لیست"}
            </PrimaryButton>
            <SecondaryButton onClick={onClose}>{editing ? "انصراف" : "تمام شد"}</SecondaryButton>
          </div>
        </div>
      </form>
    </Sheet>
  );
}

/* ---------------- Item row ---------------- */

function ItemRow({
  item,
  categoryName,
  onToggle,
  onEdit,
  onDelete,
}: {
  item: ShoppingItem;
  categoryName: string;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="flex items-center gap-2 px-3 py-2">
      <button
        type="button"
        onClick={onToggle}
        role="checkbox"
        aria-checked={item.isPurchased}
        aria-label={`${item.name} — ${item.isPurchased ? "خریدشده" : "خرید نشده"}. برای تغییر وضعیت ضربه بزنید.`}
        className={cn(
          "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 transition-colors",
          item.isPurchased
            ? "border-success bg-success text-white"
            : "border-line bg-surface text-transparent hover:border-accent"
        )}
      >
        <Check className="h-8 w-8" strokeWidth={3} aria-hidden="true" />
      </button>

      <div className="min-w-0 flex-1 py-1">
        <p
          className={cn(
            "truncate text-[1.15rem] font-bold leading-8",
            item.isPurchased && "text-muted line-through decoration-2"
          )}
        >
          {item.name}
        </p>
        <p className="text-[0.95rem] leading-6 text-muted">
          {formatQuantity(item.quantity)} {item.unit} · {categoryName}
          {item.notes ? ` · ${item.notes}` : ""}
        </p>
        {item.isPurchased && (
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-0.5 text-[0.85rem] font-bold text-success">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            خریدشده
          </span>
        )}
      </div>

      <IconButton onClick={onEdit} label={`ویرایش ${item.name}`}>
        <Pencil className="h-5 w-5" />
      </IconButton>
      <IconButton onClick={onDelete} label={`حذف ${item.name}`} className="hover:text-danger">
        <Trash2 className="h-5 w-5" />
      </IconButton>
    </li>
  );
}

/* ---------------- Page ---------------- */

export default function ListDetailPage() {
  const { id } = useParams<{ id: string }>();
  const initialized = useAppStore((s) => s.initialized);
  const list = useAppStore((s) => s.lists.find((l) => l.id === id));
  const allItems = useAppStore((s) => s.items);
  const categories = useAppStore((s) => s.categories);
  const settings = useAppStore((s) => s.settings);
  const togglePurchased = useAppStore((s) => s.togglePurchased);
  const deleteItem = useAppStore((s) => s.deleteItem);
  const clearPurchased = useAppStore((s) => s.clearPurchased);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const deleteList = useAppStore((s) => s.deleteList);
  const renameList = useAppStore((s) => s.renameList);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<ShoppingItem | null>(null);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<string>("all");
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDeleteList, setConfirmDeleteList] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameValue, setRenameValue] = useState("");

  const items = useMemo(() => allItems.filter((i) => i.listId === id), [allItems, id]);

  const purchasedCount = items.filter((i) => i.isPurchased).length;
  const total = items.length;
  const percent = total === 0 ? 0 : Math.round((purchasedCount / total) * 100);

  const visible = useMemo(() => {
    const q = search.trim();
    return items.filter((i) => {
      if (settings.hidePurchased && i.isPurchased) return false;
      if (catFilter !== "all" && i.categoryId !== catFilter) return false;
      if (q && !i.name.includes(q) && !i.notes.includes(q)) return false;
      return true;
    });
  }, [items, search, catFilter, settings.hidePurchased]);

  const grouped = useMemo(() => {
    const groups = new Map<string, ShoppingItem[]>();
    for (const cat of categories) {
      const inCat = visible.filter((i) => i.categoryId === cat.id);
      if (inCat.length > 0) groups.set(cat.id, inCat);
    }
    // Items whose category no longer exists
    const known = new Set(categories.map((c) => c.id));
    const orphan = visible.filter((i) => !known.has(i.categoryId));
    if (orphan.length > 0) groups.set("__orphan", orphan);
    return [...groups.entries()];
  }, [visible, categories]);

  const catName = (cid: string) => categories.find((c) => c.id === cid)?.name ?? "سایر";

  if (!initialized) {
    return (
      <div className="flex flex-col items-center gap-4 py-24" role="status" aria-label="در حال بارگذاری">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-accent" />
        <p className="text-lg text-muted">در حال بارگذاری…</p>
      </div>
    );
  }

  if (!list) {
    return <Navigate to="/" replace />;
  }

  const openAdd = () => {
    setEditing(null);
    setEditorOpen(true);
  };
  const openEdit = (item: ShoppingItem) => {
    setEditing(item);
    setEditorOpen(true);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex items-start gap-2">
        <Link
          to="/"
          aria-label="بازگشت به لیست‌ها"
          className="mt-1 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-surface2 hover:text-ink"
        >
          <ArrowRight className="h-6 w-6" aria-hidden="true" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-bold leading-snug">{list.title}</h1>
          <p className="text-[0.95rem] text-muted">آخرین ویرایش: {formatFullDate(list.updatedAt)}</p>
        </div>
        <IconButton
          onClick={() => {
            setRenameValue(list.title);
            setRenameOpen(true);
          }}
          label="تغییر نام لیست"
        >
          <Pencil className="h-5 w-5" />
        </IconButton>
        <IconButton onClick={() => setConfirmDeleteList(true)} label="حذف لیست" className="hover:text-danger">
          <Trash2 className="h-5 w-5" />
        </IconButton>
      </div>

      {/* Progress */}
      <section aria-label="پیشرفت خرید" className="mb-4 rounded-3xl border border-line bg-surface p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[1.05rem] font-bold">
            {toFa(purchasedCount)} از {toFa(total)} خریدشده
          </p>
          <p className="tnum text-[1.05rem] font-bold text-accent">{toFa(percent)}٪</p>
        </div>
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${toFa(percent)} درصد خریدشده`}
          className="h-3 overflow-hidden rounded-full bg-surface2"
        >
          <div
            className="h-full rounded-full bg-success transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
        {total > 0 && purchasedCount === total && (
          <p className="mt-2 flex items-center gap-1.5 text-[1rem] font-bold text-success">
            <Check className="h-5 w-5" aria-hidden="true" />
            همه قلم‌ها خرید شدند
          </p>
        )}
      </section>

      {/* Search */}
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute top-1/2 right-4 h-6 w-6 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجو در این لیست…"
          aria-label="جستجو در این لیست"
          className="min-h-[56px] w-full rounded-2xl border border-line bg-surface pr-12 pl-4 text-[1.1rem] text-ink placeholder:text-muted"
        />
      </div>

      {/* Category filter */}
      <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="فیلتر دسته‌بندی">
        <button
          type="button"
          onClick={() => setCatFilter("all")}
          aria-pressed={catFilter === "all"}
          className={cn(
            "min-h-[48px] shrink-0 rounded-full px-4 text-[1rem] font-bold transition-colors",
            catFilter === "all" ? "bg-accent text-white dark:text-[#161714]" : "border border-line bg-surface text-muted"
          )}
        >
          همه
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCatFilter(catFilter === c.id ? "all" : c.id)}
            aria-pressed={catFilter === c.id}
            className={cn(
              "inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-full px-4 text-[1rem] font-bold transition-colors",
              catFilter === c.id ? "bg-accent text-white dark:text-[#161714]" : "border border-line bg-surface text-muted"
            )}
          >
            <CategoryIcon icon={c.icon} className="h-5 w-5" />
            {c.name}
          </button>
        ))}
      </div>

      {/* Options row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-h-[48px] cursor-pointer items-center gap-3">
          <Toggle
            checked={settings.hidePurchased}
            onChange={(v) => void updateSettings({ hidePurchased: v })}
            label="پنهان کردن خریدشده‌ها"
          />
          <span className="flex items-center gap-1.5 text-[1rem] font-bold">
            {settings.hidePurchased ? (
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Eye className="h-5 w-5" aria-hidden="true" />
            )}
            پنهان کردن خریدشده‌ها
          </span>
        </label>
        {purchasedCount > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl px-3 text-[1rem] font-bold text-danger hover:bg-danger-soft"
          >
            <Trash2 className="h-5 w-5" aria-hidden="true" />
            حذف خریدشده‌ها ({toFa(purchasedCount)})
          </button>
        )}
      </div>

      {/* Items */}
      {total === 0 ? (
        <div className="rounded-3xl border border-line bg-surface">
          <EmptyState
            icon={<ShoppingBasket className="h-10 w-10" aria-hidden="true" />}
            title="این لیست خالی است"
            description="با دکمه «افزودن قلم» اولین قلم را به لیست اضافه کنید."
            action={
              <PrimaryButton onClick={openAdd}>
                <Plus className="h-5 w-5" aria-hidden="true" />
                افزودن قلم
              </PrimaryButton>
            }
          />
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-line bg-surface">
          <EmptyState
            icon={<Search className="h-10 w-10" aria-hidden="true" />}
            title="چیزی پیدا نشد"
            description={
              settings.hidePurchased && purchasedCount === total
                ? "همه قلم‌ها خرید شده‌اند و پنهان هستند."
                : "جستجو یا فیلتر را تغییر دهید."
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4 pb-24">
          {grouped.map(([catId, groupItems]) => {
            const cat = categories.find((c) => c.id === catId);
            return (
              <section key={catId} aria-label={cat?.name ?? "سایر"}>
                <h2 className="mb-2 flex items-center gap-2 px-1 text-[1.05rem] font-bold text-muted">
                  {cat && <CategoryIcon icon={cat.icon} className="h-5 w-5" />}
                  {cat?.name ?? "سایر"}
                  <span className="text-[0.9rem] font-normal">({toFa(groupItems.length)})</span>
                </h2>
                <ul className="overflow-hidden rounded-3xl border border-line bg-surface divide-y divide-line">
                  {groupItems.map((item) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      categoryName={catName(item.categoryId)}
                      onToggle={() => void togglePurchased(item.id)}
                      onEdit={() => openEdit(item)}
                      onDelete={() => void deleteItem(item.id)}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {/* Sticky add bar (one-hand friendly, above bottom nav) */}
      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto max-w-2xl">
          <PrimaryButton onClick={openAdd} className="w-full" ariaLabel="افزودن قلم به لیست">
            <Plus className="h-6 w-6" aria-hidden="true" />
            افزودن قلم
          </PrimaryButton>
        </div>
      </div>

      <ItemEditor open={editorOpen} onClose={() => setEditorOpen(false)} listId={list.id} editing={editing} />

      {/* Rename sheet */}
      <Sheet open={renameOpen} onClose={() => setRenameOpen(false)} title="تغییر نام لیست">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const t = renameValue.trim();
            if (!t) return;
            void renameList(list.id, t);
            setRenameOpen(false);
          }}
        >
          <label htmlFor="detail-rename" className="mb-2 block text-[1.05rem] font-bold">
            نام لیست
          </label>
          <input
            id="detail-rename"
            autoFocus
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            className="min-h-[56px] w-full rounded-xl border border-line bg-surface px-4 text-[1.1rem] text-ink"
          />
          <div className="mt-5 flex flex-col gap-3">
            <PrimaryButton type="submit">ذخیره</PrimaryButton>
            <SecondaryButton onClick={() => setRenameOpen(false)}>انصراف</SecondaryButton>
          </div>
        </form>
      </Sheet>

      <ConfirmDialog
        open={confirmClear}
        title="حذف خریدشده‌ها"
        message={`${toFa(purchasedCount)} قلم خریدشده از این لیست حذف می‌شود.`}
        confirmLabel="حذف خریدشده‌ها"
        onConfirm={() => {
          void clearPurchased(list.id);
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
      <ConfirmDialog
        open={confirmDeleteList}
        title="حذف لیست"
        message={`«${list.title}» و همه قلم‌های آن حذف می‌شود. این کار قابل بازگشت نیست.`}
        confirmLabel="حذف لیست"
        onConfirm={() => {
          void deleteList(list.id);
          setConfirmDeleteList(false);
        }}
        onCancel={() => setConfirmDeleteList(false)}
      />
    </div>
  );
}
