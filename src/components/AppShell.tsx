import { NavLink, Outlet, useLocation } from "react-router-dom";
import { ClipboardList, Home, Settings, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { Toast } from "./ui";
import { useAppStore } from "../store/appStore";

function useOnline(): boolean {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}

const NAV = [
  { to: "/", label: "خانه", icon: Home, end: true },
  { to: "/frequent", label: "پرتکرارها", icon: ClipboardList, end: false },
  { to: "/settings", label: "تنظیمات", icon: Settings, end: false },
];

export default function AppShell() {
  const location = useLocation();
  const online = useOnline();
  const loading = useAppStore((s) => s.loading);

  const isDetail = location.pathname.startsWith("/list/");

  return (
    <div className="min-h-dvh bg-bg text-ink">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
          <NavLink to="/" className="flex items-center gap-2.5" aria-label="ایزی‌لیست — صفحه اصلی">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white dark:text-[#161714]">
              <ClipboardList className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight">ایزی‌لیست</span>
          </NavLink>
          {!online && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface2 px-3 py-1.5 text-sm font-bold text-muted">
              <WifiOff className="h-4 w-4" aria-hidden="true" />
              آفلاین
            </span>
          )}
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto w-full max-w-2xl px-4 pt-5 pb-32">
        {loading ? (
          <div className="flex flex-col items-center gap-4 py-24" role="status" aria-label="در حال بارگذاری">
            <span className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-accent" />
            <p className="text-lg text-muted">در حال بارگذاری…</p>
          </div>
        ) : (
          <Outlet />
        )}
      </main>

      {/* Bottom navigation */}
      <nav
        aria-label="ناوبری اصلی"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-3">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex min-h-[64px] flex-col items-center justify-center gap-1 text-[0.95rem] font-bold transition-colors",
                  isActive ? "text-accent" : "text-muted hover:text-ink"
                )
              }
            >
              <item.icon className="h-6 w-6" aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Detail pages get their own action bar above the nav */}
      {isDetail && <div aria-hidden="true" className="h-0" />}

      <Toast />
    </div>
  );
}
