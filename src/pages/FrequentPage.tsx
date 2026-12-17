import { useMemo, useState } from "react";
import { ClipboardList, Plus, Search, Trash2 } from "lucide-react";
import { useAppStore } from "../store/appStore";
import { formatQuantity, parseQuantity, toFa } from "../lib/format";
import { UNITS, type FrequentItem, type Unit } from "../types";
import {
  CategoryIcon,
  EmptyState,
  IconButton,
  PrimaryButton,
  SecondaryButton,
  Sheet,
} from "../components/ui";
import { cn } from "../utils/cn";

/* ---------- Add frequent item ---------- */

function AddFrequentSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const categories = useAppStore((s) => s.categories);
  const addFrequent = useAppStore((s) => s.addFrequent);
  const showToast = useAppStore((s) => s.showToast);

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState<Unit>("عدد");
  const [categoryId, setCategoryId] = useState("");
  const [error, setError] = useState("");

  const [session, setSession] = useState(false);
  if (open && !session) {
    setSession(true);
    setName("");
    setQuantity("1");
    setUnit("عدد");
    setCategoryId(categories[0]?.id ?? "");
    setError("");
  }
  if (!open && session) setSession(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) {
      setError("نام قلم را بنویسید");
      return;
    }
    const q = parseQuantity(quantity);
    if (q === null) {
      setError("مقدار را درست وارد کنید");
      return;
    }
    await addFrequent({ name: n, quantity: q, unit, categoryId });
    showToast(`«${n}» به پرتکرارها اضافه شد`);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="قلم پرتکرار جدید">
      <form onSubmit={submit} noValidate>
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="freq-name" className="mb-2 block text-[1.05rem] font-bold">
              نام قلم
            </label>
            <input
              id="freq-name"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="مثلاً: شیر"
              className="min-h-[56px] w-full rounded-xl border border-line bg-surface px-4 text-[1.1rem] text-ink placeholder:text-muted"
              aria-invalid={!!error}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="freq-qty" className="mb-2 block text-[1.05rem] font-bold">
                مقدار
              </label>
              <input
                id="freq-qty"
                inputMode="decimal"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="min-h-[56px] w-full rounded-xl border border-line bg-surface px-4 text-[1.1rem] text-ink"
              />
            </div>
            <div>
              <label htmlFor="freq-unit" className="mb-2 block text-[1.05rem] font-bold">
                واحد
              </label>
              <select
                id="freq-unit"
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
            <label htmlFor="freq-cat" className="mb-2 block text-[1.05rem] font-bold">
              دسته‌بندی
            </label>
            <select
              id="freq-cat"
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
          {error && (
            <p role="alert" className="text-[1rem] font-bold text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-col gap-3">
            <PrimaryButton type="submit">
              <Plus className="h-5 w-5" aria-hidden="true" />
              افزودن
            </PrimaryButton>
            <SecondaryButton onClick={onClose}>انصراف</SecondaryButton>
          </div>
        </div>
      </form>
    </Sheet>
  );
}

/* ---------- Pick a list to add to ---------- */

function PickListSheet({
  freq,
  onClose,
}: {
  freq: FrequentItem | null;
  onClose: () => void;
}) {
  const lists = useAppStore((s) => s.lists);
  const addFrequentToList = useAppStore((s) => s.addFrequentToList);

  return (
    <Sheet open={freq !== null} onClose={onClose} title={freq ? `افزودن «${freq.name}» به…` : ""}>
      {lists.length === 0 ? (
        <p className="py-4 text-[1.05rem] leading-8 text-muted">
          هنوز لیستی ندارید. ابتدا از صفحه خانه یک لیست بسازید.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {lists.map((list) => (
            <li key={list.id}>
              <button
                type="button"
                onClick={() => {
                  if (freq) void addFrequentToList(list.id, freq);
                  onClose();
                }}
                className="flex min-h-[60px] w-full items-center gap-3 rounded-2xl border border-line bg-surface px-4 text-right transition-colors hover:bg-surface2"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <ClipboardList className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 truncate text-[1.1rem] font-bold">{list.title}</span>
                <Plus className="h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}

/* ---------- Page ---------- */

export default function FrequentPage() {
  const frequentItems = useAppStore((s) => s.frequentItems);
  const categories = useAppStore((s) => s.categories);
  const deleteFrequent = useAppStore((s) => s.deleteFrequent);

  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [pickFor, setPickFor] = useState<FrequentItem | null>(null);

  const visible = useMemo(() => {
    const q = search.trim();
    if (!q) return frequentItems;
    return frequentItems.filter((f) => f.name.includes(q));
  }, [frequentItems, search]);

  const grouped = useMemo(() => {
    const groups = new Map<string, FrequentItem[]>();
    for (const cat of categories) {
      const inCat = visible.filter((f) => f.categoryId === cat.id);
      if (inCat.length > 0) groups.set(cat.id, inCat);
    }
    const known = new Set(categories.map((c) => c.id));
    const orphan = visible.filter((f) => !known.has(f.categoryId));
    if (orphan.length > 0) groups.set("__orphan", orphan);
    return [...groups.entries()];
  }, [visible, categories]);

  return (
    <div>
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold leading-snug">قلم‌های پرتکرار</h1>
          <p className="mt-1 text-[0.95rem] text-muted">
            {toFa(frequentItems.length)} قلم · با یک ضربه به لیست اضافه کنید
          </p>
        </div>
        <PrimaryButton onClick={() => setAddOpen(true)} className="shrink-0" ariaLabel="افزودن قلم پرتکرار">
          <Plus className="h-5 w-5" aria-hidden="true" />
          جدید
        </PrimaryButton>
      </div>

      <div className="relative mb-5">
        <Search className="pointer-events-none absolute top-1/2 right-4 h-6 w-6 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجوی قلم‌های پرتکرار…"
          aria-label="جستجوی قلم‌های پرتکرار"
          className="min-h-[56px] w-full rounded-2xl border border-line bg-surface pr-12 pl-4 text-[1.1rem] text-ink placeholder:text-muted"
        />
      </div>

      {frequentItems.length === 0 ? (
        <div className="rounded-3xl border border-line bg-surface">
          <EmptyState
            icon={<ClipboardList className="h-10 w-10" aria-hidden="true" />}
            title="هنوز قلمی ندارید"
            description="قلم‌هایی که زیاد می‌خرید را اینجا ذخیره کنید تا سریع به لیست اضافه شوند."
            action={
              <PrimaryButton onClick={() => setAddOpen(true)}>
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
            description="جستجو را تغییر دهید یا قلم جدیدی اضافه کنید."
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {grouped.map(([catId, group]) => {
            const cat = categories.find((c) => c.id === catId);
            return (
              <section key={catId} aria-label={cat?.name ?? "سایر"}>
                <h2 className="mb-2 flex items-center gap-2 px-1 text-[1.05rem] font-bold text-muted">
                  {cat && <CategoryIcon icon={cat.icon} className="h-5 w-5" />}
                  {cat?.name ?? "سایر"}
                  <span className="text-[0.9rem] font-normal">({toFa(group.length)})</span>
                </h2>
                <ul className="overflow-hidden rounded-3xl border border-line bg-surface divide-y divide-line">
                  {group.map((f) => (
                    <li key={f.id} className="flex items-center gap-2 px-3 py-2">
                      <div className="min-w-0 flex-1 py-1">
                        <p className="truncate text-[1.15rem] font-bold leading-8">{f.name}</p>
                        <p className="text-[0.95rem] leading-6 text-muted">
                          {formatQuantity(f.quantity)} {f.unit}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPickFor(f)}
                        aria-label={`افزودن ${f.name} به لیست خرید`}
                        className={cn(
                          "inline-flex min-h-[52px] items-center gap-1.5 rounded-xl bg-accent px-4 text-[1rem] font-bold text-white transition-colors hover:bg-accent-strong dark:text-[#161714]"
                        )}
                      >
                        <Plus className="h-5 w-5" aria-hidden="true" />
                        افزودن
                      </button>
                      <IconButton onClick={() => void deleteFrequent(f.id)} label={`حذف ${f.name}`} className="hover:text-danger">
                        <Trash2 className="h-5 w-5" />
                      </IconButton>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <AddFrequentSheet open={addOpen} onClose={() => setAddOpen(false)} />
      <PickListSheet freq={pickFor} onClose={() => setPickFor(null)} />
    </div>
  );
}
