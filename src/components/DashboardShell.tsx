"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  const { user, logout } = useAuth();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [internalLang, setInternalLang] = useState<Lang>("en");
  const [internalSearch, setInternalSearch] = useState("");

  const currentLang = propLang || internalLang;
  const currentSearch = searchQuery !== undefined ? searchQuery : internalSearch;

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
  };

  return (
    <div
      className={`dash-shell min-h-screen bg-[#07090e] text-slate-200 antialiased selection:bg-indigo-500/30 selection:text-indigo-200 flex flex-col font-sans ${
        currentLang === "am" ? "font-[family-name:var(--font-ethiopic)]" : ""
      }`}
    >
      <div className="flex min-h-screen">
        {/* Constant Left Sidebar */}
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

        {/* Content Area with Top Header */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090a0f]/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6">
              {/* Left: Mobile Brand & Search */}
              <div className="flex items-center gap-3 flex-1 max-w-md">
                <div className="lg:hidden">
                  <BrandMark size={26} />
                </div>
                <div className="relative w-full">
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
              <div className="flex items-center gap-2 sm:gap-2.5">
                <div className="flex rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => handleLanguageChange("en")}
                    className={`rounded px-2 py-1 transition cursor-pointer ${
                      currentLang === "en" ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLanguageChange("am")}
                    className={`rounded px-2 py-1 transition cursor-pointer ${
                      currentLang === "am" ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    አማ
                  </button>
                </div>

                {actionButton}

                <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 pl-1 pr-2.5 py-1">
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

          {children}
        </div>
      </div>
    </div>
  );
}
