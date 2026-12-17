import { useEffect, type ReactNode } from "react";
import {
  Carrot,
  CupSoda,
  Drumstick,
  LayoutGrid,
  Milk,
  Package,
  Sparkles,
  SprayCan,
  Wheat,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "../utils/cn";
import { runToastAction, useAppStore } from "../store/appStore";

const ICON_MAP: Record<string, LucideIcon> = {
  Milk,
  Carrot,
  Wheat,
  Drumstick,
  CupSoda,
  Package,
  Sparkles,
  SprayCan,
  LayoutGrid,
};

export function CategoryIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = ICON_MAP[icon] ?? LayoutGrid;
  return <Icon className={className} aria-hidden="true" />;
}

/* ---------------- Buttons ---------------- */

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled,
  className,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-accent px-5 text-[1.05rem] font-bold text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#161714]",
        className
      )}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  type = "button",
  disabled,
  className,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 text-[1.05rem] font-bold text-ink transition-colors hover:bg-surface2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
    >
      {children}
    </button>
  );
}

export function DangerButton({
  children,
  onClick,
  className,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-danger px-5 text-[1.05rem] font-bold text-white transition-colors hover:opacity-90",
        className
      )}
    >
      {children}
    </button>
  );
}

export function IconButton({
  children,
  onClick,
  label,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface2 hover:text-ink",
        className
      )}
    >
      {children}
    </button>
  );
}

/* ---------------- Bottom sheet ---------------- */

export function Sheet({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button
        type="button"
        aria-label="بستن"
        onClick={onClose}
        className="fade-enter absolute inset-0 bg-black/45"
      />
      <div
        className={cn(
          "sheet-enter relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-surface px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-3xl",
          wide ? "sm:max-w-lg" : "sm:max-w-md"
        )}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-line sm:hidden" aria-hidden="true" />
        <div className="mb-4 flex min-h-[48px] items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-ink">{title}</h2>
          <IconButton onClick={onClose} label="بستن">
            <X className="h-6 w-6" />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------- Confirm dialog ---------------- */

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Sheet open={open} onClose={onCancel} title={title}>
      <p className="mb-6 text-[1.05rem] leading-8 text-muted">{message}</p>
      <div className="flex flex-col gap-3">
        <DangerButton onClick={onConfirm}>{confirmLabel}</DangerButton>
        <SecondaryButton onClick={onCancel}>انصراف</SecondaryButton>
      </div>
    </Sheet>
  );
}

/* ---------------- Toast ---------------- */

export function Toast() {
  const toast = useAppStore((s) => s.toast);
  const dismiss = useAppStore((s) => s.dismissToast);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fade-enter fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[60] mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-lg dark:bg-surface dark:text-ink dark:ring-1 dark:ring-line sm:bottom-6"
    >
      <p className="text-[1rem] font-medium">{toast.message}</p>
      <div className="flex shrink-0 items-center gap-1">
        {toast.actionLabel && (
          <button
            type="button"
            onClick={() => {
              runToastAction();
              dismiss();
            }}
            className="min-h-[44px] rounded-lg px-3 font-bold text-accent-soft underline underline-offset-4 dark:text-accent"
          >
            {toast.actionLabel}
          </button>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label="بستن اعلان"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg opacity-80 hover:opacity-100"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

/* ---------------- Empty state ---------------- */

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-accent-soft text-accent">
        {icon}
      </div>
      <h3 className="mb-2 text-xl font-bold text-ink">{title}</h3>
      <p className="mb-6 max-w-xs text-[1.05rem] leading-8 text-muted">{description}</p>
      {action}
    </div>
  );
}

/* ---------------- Segmented control ---------------- */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-surface2 p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "min-h-[48px] rounded-xl px-3 text-[1rem] font-bold transition-colors",
              active ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Toggle switch ---------------- */

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-9 w-16 shrink-0 rounded-full transition-colors",
        checked ? "bg-accent" : "bg-line"
      )}
    >
      <span
        className={cn(
          "absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all",
          checked ? "right-8" : "right-1"
        )}
        aria-hidden="true"
      />
    </button>
  );
}
