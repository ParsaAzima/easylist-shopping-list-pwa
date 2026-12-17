import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronLeft, Download, Pencil, Plus, ShoppingBasket, Trash2 } from "lucide-react";
import { useAppStore } from "../store/appStore";
import { formatRelativeDate, toFa } from "../lib/format";
import { ConfirmDialog, EmptyState, IconButton, PrimaryButton, SecondaryButton, Sheet } from "../components/ui";

function CreateListSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createList = useAppStore((s) => s.createList);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) {
      setError("نام لیست را بنویسید");
      return;
    }
    await createList(t);
    setTitle("");
    setError("");
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="لیست جدید">
      <form onSubmit={submit} noValidate>
        <label htmlFor="new-list-title" className="mb-2 block text-[1.05rem] font-bold">
          نام لیست
        </label>
        <input
          id="new-list-title"
          autoFocus
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError("");
          }}
          placeholder="مثلاً: خرید هفتگی"
          className="min-h-[56px] w-full rounded-xl border border-line bg-surface px-4 text-[1.1rem] text-ink placeholder:text-muted"
          aria-invalid={!!error}
          aria-describedby={error ? "new-list-error" : undefined}
        />
        {error && (
          <p id="new-list-error" role="alert" className="mt-2 text-[1rem] font-bold text-danger">
            {error}
          </p>
        )}
        <div className="mt-5 flex flex-col gap-3">
          <PrimaryButton type="submit">
            <Plus className="h-5 w-5" aria-hidden="true" />
            ساخت لیست
          </PrimaryButton>
          <SecondaryButton onClick={onClose}>انصراف</SecondaryButton>
        </div>
      </form>
    </Sheet>
  );
}

function RenameSheet({ id, open, onClose }: { id: string | null; open: boolean; onClose: () => void }) {
  const lists = useAppStore((s) => s.lists);
  const renameList = useAppStore((s) => s.renameList);
  const list = lists.find((l) => l.id === id);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  // Sync input when sheet opens
  const [lastId, setLastId] = useState<string | null>(null);
  if (open && list && lastId !== list.id) {
    setLastId(list.id);
    setTitle(list.title);
    setError("");
  }
  if (!open && lastId !== null) setLastId(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!list) return;
    const t = title.trim();
    if (!t) {
      setError("نام لیست را بنویسید");
      return;
    }
    await renameList(list.id, t);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="تغییر نام لیست">
      <form onSubmit={submit} noValidate>
        <label htmlFor="rename-list-title" className="mb-2 block text-[1.05rem] font-bold">
          نام لیست
        </label>
        <input
          id="rename-list-title"
          autoFocus
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError("");
          }}
          className="min-h-[56px] w-full rounded-xl border border-line bg-surface px-4 text-[1.1rem] text-ink"
          aria-invalid={!!error}
        />
        {error && (
          <p role="alert" className="mt-2 text-[1rem] font-bold text-danger">
            {error}
          </p>
        )}
        <div className="mt-5 flex flex-col gap-3">
          <PrimaryButton type="submit">ذخیره</PrimaryButton>
          <SecondaryButton onClick={onClose}>انصراف</SecondaryButton>
        </div>
      </form>
    </Sheet>
  );
}

export default function HomePage() {
  const lists = useAppStore((s) => s.lists);
  const items = useAppStore((s) => s.items);
  const deleteList = useAppStore((s) => s.deleteList);
  const installPrompt = useAppStore((s) => s.installPrompt);
  const setInstallPrompt = useAppStore((s) => s.setInstallPrompt);

  const [createOpen, setCreateOpen] = useState(false);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const map = new Map<string, { total: number; purchased: number }>();
    for (const item of items) {
      const cur = map.get(item.listId) ?? { total: 0, purchased: 0 };
      cur.total += 1;
      if (item.isPurchased) cur.purchased += 1;
      map.set(item.listId, cur);
    }
    return map;
  }, [items]);

  const deleteTarget = lists.find((l) => l.id === deleteId);

  const install = async () => {
    const e = installPrompt as unknown as {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: string }>;
    } | null;
    if (!e) return;
    await e.prompt();
    await e.userChoice;
    setInstallPrompt(null);
  };

  return (
    <div>
      <div className="mb-5 flex items-end justify-between gap-3">
        <h1 className="text-2xl font-bold leading-snug">لیست‌های خرید من</h1>
        <PrimaryButton onClick={() => setCreateOpen(true)} className="shrink-0" ariaLabel="ساخت لیست جدید">
          <Plus className="h-5 w-5" aria-hidden="true" />
          لیست جدید
        </PrimaryButton>
      </div>

      {installPrompt && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Download className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-bold">نصب ایزی‌لیست</p>
              <p className="text-[0.95rem] text-muted">برای دسترسی سریع‌تر و کار آفلاین</p>
            </div>
          </div>
          <SecondaryButton onClick={install} className="min-h-[48px] shrink-0 px-4">
            نصب
          </SecondaryButton>
        </div>
      )}

      {lists.length === 0 ? (
        <div className="rounded-3xl border border-line bg-surface">
          <EmptyState
            icon={<ShoppingBasket className="h-10 w-10" aria-hidden="true" />}
            title="هنوز لیستی ندارید"
            description="اولین لیست خریدتان را بسازید و قلم‌های مورد نیاز را به آن اضافه کنید."
            action={
              <PrimaryButton onClick={() => setCreateOpen(true)}>
                <Plus className="h-5 w-5" aria-hidden="true" />
                ساخت اولین لیست
              </PrimaryButton>
            }
          />
        </div>
      ) : (
        <ul className="overflow-hidden rounded-3xl border border-line bg-surface" aria-label="لیست‌های خرید">
          {lists.map((list, idx) => {
            const s = stats.get(list.id) ?? { total: 0, purchased: 0 };
            const done = s.total > 0 && s.purchased === s.total;
            return (
              <li key={list.id} className={idx > 0 ? "border-t border-line" : ""}>
                <div className="flex items-center gap-1 px-3 py-2">
                  <Link
                    to={`/list/${list.id}`}
                    className="flex min-h-[64px] flex-1 items-center gap-3 rounded-xl px-2 py-2 text-right"
                    aria-label={`باز کردن لیست ${list.title}`}
                  >
                    <span
                      className={
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl " +
                        (done ? "bg-success/15 text-success" : "bg-accent-soft text-accent")
                      }
                    >
                      {done ? (
                        <Check className="h-6 w-6" aria-hidden="true" />
                      ) : (
                        <ShoppingBasket className="h-6 w-6" aria-hidden="true" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[1.1rem] font-bold leading-7">{list.title}</span>
                      <span className="block text-[0.95rem] leading-6 text-muted">
                        {toFa(s.total)} قلم · {toFa(s.purchased)} خریدشده · {formatRelativeDate(list.updatedAt)}
                      </span>
                    </span>
                    <ChevronLeft className="h-6 w-6 shrink-0 text-muted" aria-hidden="true" />
                  </Link>
                  <IconButton onClick={() => setRenameId(list.id)} label={`تغییر نام ${list.title}`}>
                    <Pencil className="h-5 w-5" />
                  </IconButton>
                  <IconButton onClick={() => setDeleteId(list.id)} label={`حذف ${list.title}`} className="hover:text-danger">
                    <Trash2 className="h-5 w-5" />
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <CreateListSheet open={createOpen} onClose={() => setCreateOpen(false)} />
      <RenameSheet id={renameId} open={renameId !== null} onClose={() => setRenameId(null)} />
      <ConfirmDialog
        open={deleteId !== null}
        title="حذف لیست"
        message={`«${deleteTarget?.title ?? ""}» و همه قلم‌های آن حذف می‌شود. این کار قابل بازگشت نیست.`}
        confirmLabel="حذف لیست"
        onConfirm={() => {
          if (deleteId) void deleteList(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
