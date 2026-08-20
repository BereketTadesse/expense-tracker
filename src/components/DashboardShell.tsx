"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import BrandMark from "@/components/BrandMark";

export type NavItemKey =
  | "overview"
  | "transactions"
  | "categories"
  | "budgets"
  | "wallets"
  | "analytics"
  | "settings";

export type Lang = "en" | "am";

interface DashboardShellProps {
  activeNav: NavItemKey;
  onNavigateNav?: (key: NavItemKey) => void;
  lang?: Lang;
  onChangeLang?: (lang: Lang) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  searchPlaceholder?: string;
  actionButton?: React.ReactNode;
  children: React.ReactNode;
}

const navConfig = [
  { id: "overview" as const, href: "/dashboard#overview", labelEn: "Dashboard", labelAm: "ዳሽቦርድ", icon: "grid_view" },
  { id: "transactions" as const, href: "/transactions", labelEn: "Transactions", labelAm: "ግብይቶች", icon: "receipt_long" },
  { id: "categories" as const, href: "/categories", labelEn: "Categories", labelAm: "ምድቦች", icon: "category" },
  { id: "budgets" as const, href: "/dashboard#budgets", labelEn: "Budgets", labelAm: "በጀት", icon: "flag" },
  { id: "wallets" as const, href: "/dashboard#wallets", labelEn: "Wallets", labelAm: "የባንክ አካውንቶች", icon: "account_balance_wallet" },
  { id: "analytics" as const, href: "/dashboard#analytics", labelEn: "Analytics", labelAm: "ትንታኔ", icon: "insights" },
  { id: "settings" as const, href: "/dashboard#settings", labelEn: "Settings", labelAm: "ቅንብሮች", icon: "settings" },
];

// Bottom nav shows first 4 + "More" to access the rest
const bottomNavItems = navConfig.slice(0, 4);
const moreNavItems = navConfig.slice(4);

export default function DashboardShell({
  activeNav,
  onNavigateNav,
  lang: propLang,
  onChangeLang,
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  actionButton,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [internalLang, setInternalLang] = useState<Lang>("en");
  const [internalSearch, setInternalSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const currentLang = propLang || internalLang;
  const currentSearch = searchQuery !== undefined ? searchQuery : internalSearch;

  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("goalstack_lang") as Lang;
      if (savedLang && (savedLang === "en" || savedLang === "am")) {
        setInternalLang(savedLang);
      }
      const savedCollapsed = localStorage.getItem("goalstack_sidebar_collapsed");
      if (savedCollapsed === "true") {
        setSidebarCollapsed(true);
      }
    } catch (e) {}
  }, []);

  // Close more popover on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  const handleToggleSidebar = () => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    try {
      localStorage.setItem("goalstack_sidebar_collapsed", String(next));
    } catch (e) {}
  };

  const handleLanguageChange = (newLang: Lang) => {
    setInternalLang(newLang);
    if (onChangeLang) onChangeLang(newLang);
    try {
      localStorage.setItem("goalstack_lang", newLang);
    } catch (e) {}
  };

  const handleSearchChange = (val: string) => {
    setInternalSearch(val);
    if (onSearchChange) onSearchChange(val);
  };

  const handleNavClick = (e: React.MouseEvent, item: (typeof navConfig)[0]) => {
    if (onNavigateNav) {
      e.preventDefault();
      onNavigateNav(item.id);
    }
    setDrawerOpen(false);
    setMoreOpen(false);
  };

  return (
    <div
      className={`dash-shell min-h-screen bg-[#07090e] text-slate-200 antialiased selection:bg-indigo-500/30 selection:text-indigo-200 flex flex-col font-sans ${
        currentLang === "am" ? "font-[family-name:var(--font-ethiopic)]" : ""
      }`}
    >
      <div className="flex min-h-screen">
        {/* ═══ Desktop Left Sidebar (lg+) ═══ */}
        <aside
          className={`sticky top-0 z-40 hidden h-screen flex-col border-r border-slate-800/80 bg-[#0c0e15] transition-all duration-200 lg:flex ${
            sidebarCollapsed ? "w-18" : "w-60"
          }`}
        >
          {/* Sidebar Header with Brand */}
          <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
            <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden text-left cursor-pointer">
              <BrandMark size={28} />
              {!sidebarCollapsed && (
                <div className="truncate">
                  <p className="text-sm font-semibold text-white tracking-tight">SmartLedger</p>
                  <p className="text-[10px] uppercase font-medium tracking-wider text-slate-400">FINTECH OS</p>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={handleToggleSidebar}
              className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer transition"
              title="Toggle sidebar"
            >
              <span className="material-symbols-outlined text-[16px]">
                {sidebarCollapsed ? "chevron_right" : "chevron_left"}
              </span>
            </button>
          </div>

          {/* Fixed Ranked Navigation Links */}
          <div className="flex-1 space-y-1 p-2.5">
            {navConfig.map((item) => {
              const isActive = activeNav === item.id;
              const label = currentLang === "am" ? item.labelAm : item.labelEn;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition cursor-pointer ${
                    isActive
                      ? "bg-indigo-600/15 text-indigo-300 font-semibold border border-indigo-500/25 shadow-sm"
                      : "font-medium text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                  } ${sidebarCollapsed ? "justify-center" : ""}`}
                >
                  <span className={`material-symbols-outlined text-[18px] ${isActive ? "text-indigo-400" : ""}`}>
                    {item.icon}
                  </span>
                  {!sidebarCollapsed && <span className="truncate">{label}</span>}
                </Link>
              );
            })}
          </div>

          {/* Bottom User Card & Sign Out */}
          <div className="border-t border-slate-800/80 p-2.5 space-y-2">
            {!sidebarCollapsed && (
              <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-medium text-emerald-400 truncate">
                    {user?.fullName || user?.name || (currentLang === "am" ? "የተገናኘ" : "Live Sync Active")}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-slate-400 truncate">{user?.email || "Personal Workspace"}</p>
              </div>
            )}

            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/");
              }}
              className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-rose-400 transition cursor-pointer ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              {!sidebarCollapsed && <span>{currentLang === "am" ? "ውጣ" : "Sign Out"}</span>}
            </button>
          </div>
        </aside>

        {/* ═══ Content Area with Top Header ═══ */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090a0f]/90 backdrop-blur-md">
            <div className="mx-auto flex h-14 sm:h-16 max-w-[1360px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6">
              {/* Left: Hamburger (mobile) + Brand (mobile) + Search */}
              <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-md">
                {/* Hamburger Toggle — mobile only */}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="lg:hidden grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer shrink-0"
                  title="Open menu"
                >
                  <span className="material-symbols-outlined text-[20px]">menu</span>
                </button>

                <div className="lg:hidden shrink-0">
                  <BrandMark size={24} />
                </div>

                <div className="relative w-full hidden sm:block">
                  <span className="material-symbols-outlined absolute left-2.5 top-2 text-[16px] text-slate-400">
                    search
                  </span>
                  <input
                    type="text"
                    value={currentSearch}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder={
                      searchPlaceholder ||
                      (currentLang === "am" ? "ፈልግ..." : "Search...")
                    }
                    className="input-field w-full rounded-lg py-1.5 pl-8 pr-3 text-xs placeholder:text-slate-500"
                  />
                  {currentSearch && (
                    <button
                      type="button"
                      onClick={() => handleSearchChange("")}
                      className="absolute right-2.5 top-2 text-[12px] text-slate-400 hover:text-white"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Right: Language Pill, Action Button, Avatar */}
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <div className="flex rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => handleLanguageChange("en")}
                    className={`rounded px-1.5 sm:px-2 py-1 transition cursor-pointer ${
                      currentLang === "en" ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLanguageChange("am")}
                    className={`rounded px-1.5 sm:px-2 py-1 transition cursor-pointer ${
                      currentLang === "am" ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    አማ
                  </button>
                </div>

                {actionButton}

                <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 pl-1 pr-1.5 sm:pr-2.5 py-1">
                  <span className="grid h-6 w-6 place-items-center rounded-md bg-indigo-600 text-[11px] font-bold text-white uppercase">
                    {(user?.fullName || user?.name || user?.email || "U").slice(0, 1)}
                  </span>
                  <span className="hidden sm:inline text-xs font-medium text-slate-200 truncate max-w-[120px]">
                    {user?.fullName || user?.name || user?.email?.split("@")[0] || "User"}
                  </span>
                </div>
              </div>
            </div>
          </header>

          {/* Page Content — with bottom padding on mobile for nav bar */}
          <div className="has-mobile-nav lg:pb-0">
            {children}
          </div>
        </div>
      </div>

      {/* ═══ Mobile Slide-Out Drawer (< lg) ═══ */}
      {drawerOpen && (
        <>
          <div className="drawer-overlay lg:hidden" onClick={() => setDrawerOpen(false)} />
          <nav className="drawer-panel lg:hidden flex flex-col">
            {/* Drawer Header */}
            <div className="flex h-14 items-center justify-between border-b border-slate-800/80 px-4 shrink-0">
              <Link href="/dashboard" className="flex items-center gap-2.5" onClick={() => setDrawerOpen(false)}>
                <BrandMark size={26} />
                <div>
                  <p className="text-sm font-semibold text-white tracking-tight">SmartLedger</p>
                  <p className="text-[9px] uppercase font-medium tracking-wider text-slate-400">FINTECH OS</p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Mobile Search */}
            <div className="px-3 py-2.5 border-b border-slate-800/50">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-2.5 top-2 text-[16px] text-slate-400">search</span>
                <input
                  type="text"
                  value={currentSearch}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={currentLang === "am" ? "ፈልግ..." : "Search..."}
                  className="input-field w-full rounded-lg py-1.5 pl-8 pr-3 text-xs placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Drawer Nav Links */}
            <div className="flex-1 space-y-1 p-3 overflow-y-auto">
              {navConfig.map((item) => {
                const isActive = activeNav === item.id;
                const label = currentLang === "am" ? item.labelAm : item.labelEn;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                      isActive
                        ? "bg-indigo-600/15 text-indigo-300 font-semibold border border-indigo-500/25"
                        : "font-medium text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[20px] ${isActive ? "text-indigo-400" : ""}`}>
                      {item.icon}
                    </span>
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Drawer Footer: User & Sign Out */}
            <div className="border-t border-slate-800/80 p-3 space-y-2 shrink-0">
              <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-600 text-[11px] font-bold text-white uppercase shrink-0">
                    {(user?.fullName || user?.name || user?.email || "U").slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">
                      {user?.fullName || user?.name || "User"}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  setDrawerOpen(false);
                  await logout();
                  router.push("/");
                }}
                className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-rose-400 transition cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">logout</span>
                <span>{currentLang === "am" ? "ውጣ" : "Sign Out"}</span>
              </button>
            </div>
          </nav>
        </>
      )}

      {/* ═══ Mobile Bottom Navigation Bar (< lg) ═══ */}
      <div className="mobile-bottom-nav lg:hidden">
        <div className="flex items-stretch justify-around px-1 pt-1.5 pb-1">
          {bottomNavItems.map((item) => {
            const isActive = activeNav === item.id;
            const label = currentLang === "am" ? item.labelAm : item.labelEn;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition min-w-[56px] ${
                  isActive
                    ? "text-indigo-400"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <span className={`material-symbols-outlined text-[22px] ${isActive ? "text-indigo-400" : ""}`}>
                  {item.icon}
                </span>
                <span className={`text-[10px] truncate ${isActive ? "font-semibold" : "font-medium"}`}>
                  {label}
                </span>
              </Link>
            );
          })}

          {/* "More" button */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setMoreOpen(!moreOpen)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition min-w-[56px] cursor-pointer ${
                moreNavItems.some((m) => m.id === activeNav) ? "text-indigo-400" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">more_horiz</span>
              <span className="text-[10px] font-medium">
                {currentLang === "am" ? "ተጨማሪ" : "More"}
              </span>
            </button>

            {/* More Popover */}
            {moreOpen && (
              <div className="absolute bottom-full right-0 mb-2 w-48 rounded-xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
                {moreNavItems.map((item) => {
                  const isActive = activeNav === item.id;
                  const label = currentLang === "am" ? item.labelAm : item.labelEn;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item)}
                      className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs transition ${
                        isActive
                          ? "bg-indigo-600/15 text-indigo-300 font-semibold"
                          : "text-slate-400 hover:bg-slate-800 hover:text-white"
                      }`}
                    >
                      <span className={`material-symbols-outlined text-[18px] ${isActive ? "text-indigo-400" : ""}`}>
                        {item.icon}
                      </span>
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
