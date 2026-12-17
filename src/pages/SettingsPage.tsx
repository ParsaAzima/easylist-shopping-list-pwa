import { useRef, useState } from "react";
import { Download, FileUp, Info, Smartphone, Trash2 } from "lucide-react";
import { useAppStore } from "../store/appStore";
import type { BackupData, FontSizeMode, ThemeMode } from "../types";
import { ConfirmDialog, SecondaryButton, Segmented, Toggle } from "../components/ui";

function isValidBackup(data: unknown): data is BackupData {
  if (typeof data !== "object" || data === null) return false;
  const d = data as Record<string, unknown>;
  return (
    d.version === 1 &&
    Array.isArray(d.lists) &&
    Array.isArray(d.items) &&
    Array.isArray(d.frequentItems)
  );
}

export default function SettingsPage() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const doExport = useAppStore((s) => s.doExport);
  const doImport = useAppStore((s) => s.doImport);
  const doClearAll = useAppStore((s) => s.doClearAll);
  const installPrompt = useAppStore((s) => s.installPrompt);
  const setInstallPrompt = useAppStore((s) => s.setInstallPrompt);

  const [confirmClear, setConfirmClear] = useState(false);
  const [importError, setImportError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const onImportFile = async (file: File) => {
    setImportError("");
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!isValidBackup(parsed)) {
        setImportError("این فایل پشتیبان معتبر نیست.");
        return;
      }
      await doImport(parsed);
    } catch {
      setImportError("خواندن فایل ممکن نشد. دوباره تلاش کنید.");
    }
  };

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
      <h1 className="mb-5 text-2xl font-bold leading-snug">تنظیمات</h1>

      <div className="flex flex-col gap-4">
        {/* Appearance */}
        <section aria-label="ظاهر" className="rounded-3xl border border-line bg-surface p-4">
          <h2 className="mb-4 text-[1.1rem] font-bold">ظاهر</h2>

          <div className="mb-5">
            <p id="theme-label" className="mb-2 text-[1rem] font-bold text-muted">
              حالت نمایش
            </p>
            <Segmented<ThemeMode>
              ariaLabel="حالت نمایش"
              value={settings.theme}
              onChange={(v) => void updateSettings({ theme: v })}
              options={[
                { value: "light", label: "روشن" },
                { value: "dark", label: "تیره" },
                { value: "system", label: "خودکار" },
              ]}
            />
          </div>

          <div>
            <p id="font-label" className="mb-2 text-[1rem] font-bold text-muted">
              اندازه متن
            </p>
            <Segmented<FontSizeMode>
              ariaLabel="اندازه متن"
              value={settings.fontSize}
              onChange={(v) => void updateSettings({ fontSize: v })}
              options={[
                { value: "normal", label: "معمولی" },
                { value: "large", label: "بزرگ" },
                { value: "xl", label: "خیلی بزرگ" },
              ]}
            />
          </div>
        </section>

        {/* Feedback */}
        <section aria-label="بازخورد" className="rounded-3xl border border-line bg-surface p-4">
          <h2 className="mb-2 text-[1.1rem] font-bold">بازخورد لمسی</h2>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[1.05rem] font-bold">لرزش هنگام ضربه زدن</p>
              <p className="text-[0.95rem] leading-6 text-muted">در گوشی‌هایی که پشتیبانی می‌کنند</p>
            </div>
            <Toggle
              checked={settings.haptics}
              onChange={(v) => void updateSettings({ haptics: v })}
              label="لرزش هنگام ضربه زدن"
            />
          </div>
        </section>

        {/* Install */}
        {installPrompt && (
          <section aria-label="نصب برنامه" className="rounded-3xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Smartphone className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-bold">نصب ایزی‌لیست</p>
                  <p className="text-[0.95rem] text-muted">دسترسی سریع و کار آفلاین</p>
                </div>
              </div>
              <SecondaryButton onClick={install} className="min-h-[48px] shrink-0 px-4">
                نصب
              </SecondaryButton>
            </div>
          </section>
        )}

        {/* Backup */}
        <section aria-label="پشتیبان‌گیری" className="rounded-3xl border border-line bg-surface p-4">
          <h2 className="mb-1 text-[1.1rem] font-bold">پشتیبان‌گیری</h2>
          <p className="mb-4 text-[0.95rem] leading-6 text-muted">
            داده‌ها فقط روی همین دستگاه ذخیره می‌شوند. برای انتقال به دستگاه دیگر، فایل پشتیبان بگیرید.
          </p>
          <div className="flex flex-col gap-3">
            <SecondaryButton onClick={() => void doExport()}>
              <Download className="h-5 w-5" aria-hidden="true" />
              خروجی گرفتن (JSON)
            </SecondaryButton>
            <SecondaryButton onClick={() => fileRef.current?.click()}>
              <FileUp className="h-5 w-5" aria-hidden="true" />
              وارد کردن پشتیبان
            </SecondaryButton>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              aria-label="انتخاب فایل پشتیبان"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onImportFile(f);
                e.target.value = "";
              }}
            />
            {importError && (
              <p role="alert" className="text-[1rem] font-bold text-danger">
                {importError}
              </p>
            )}
          </div>
        </section>

        {/* Danger zone */}
        <section aria-label="منطقه خطر" className="rounded-3xl border border-line bg-surface p-4">
          <h2 className="mb-1 text-[1.1rem] font-bold text-danger">حذف داده‌ها</h2>
          <p className="mb-4 text-[0.95rem] leading-6 text-muted">
            همه لیست‌ها، قلم‌ها و تنظیمات پاک می‌شوند و برنامه به حالت اولیه برمی‌گردد.
          </p>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-danger/40 px-5 text-[1.05rem] font-bold text-danger transition-colors hover:bg-danger-soft"
          >
            <Trash2 className="h-5 w-5" aria-hidden="true" />
            پاک کردن همه داده‌ها
          </button>
        </section>

        {/* About */}
        <section aria-label="درباره" className="rounded-3xl border border-line bg-surface p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Info className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-bold">ایزی‌لیست</p>
              <p className="text-[0.95rem] leading-6 text-muted">
                نسخه ۱٫۰ — کاملاً آفلاین، بدون نیاز به حساب کاربری. داده‌های شما فقط روی دستگاه خودتان می‌ماند.
              </p>
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="پاک کردن همه داده‌ها"
        message="همه لیست‌ها، قلم‌ها و تنظیمات برای همیشه پاک می‌شوند. مطمئن هستید؟"
        confirmLabel="بله، پاک شود"
        onConfirm={() => {
          void doClearAll();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
