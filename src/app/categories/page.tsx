"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import DashboardShell from "@/components/DashboardShell";
import {
  categoriesService,
  CategoryItem,
  CategoryType,
  CreateCategoryDto,
  UpdateCategoryDto,
} from "@/lib/categories-service";

type FilterType = "ALL" | "EXPENSE" | "INCOME" | "DEFAULT" | "CUSTOM";
type Lang = "en" | "am";

const categoryIconMap: Record<string, { icon: string; color: string; bg: string }> = {
  groceries: { icon: "shopping_cart", color: "#34d399", bg: "bg-emerald-500/10 border-emerald-500/20" },
  "dining out": { icon: "restaurant", color: "#fb7185", bg: "bg-rose-500/10 border-rose-500/20" },
  dining: { icon: "restaurant", color: "#fb7185", bg: "bg-rose-500/10 border-rose-500/20" },
  "rent & housing": { icon: "apartment", color: "#818cf8", bg: "bg-indigo-500/10 border-indigo-500/20" },
  rent: { icon: "apartment", color: "#818cf8", bg: "bg-indigo-500/10 border-indigo-500/20" },
  "utilities & bills": { icon: "bolt", color: "#38bdf8", bg: "bg-sky-500/10 border-sky-500/20" },
  utilities: { icon: "bolt", color: "#38bdf8", bg: "bg-sky-500/10 border-sky-500/20" },
  entertainment: { icon: "sports_esports", color: "#c084fc", bg: "bg-purple-500/10 border-purple-500/20" },
  transportation: { icon: "directions_car", color: "#fbbf24", bg: "bg-amber-500/10 border-amber-500/20" },
  transport: { icon: "directions_car", color: "#fbbf24", bg: "bg-amber-500/10 border-amber-500/20" },
  shopping: { icon: "shopping_bag", color: "#ec4899", bg: "bg-pink-500/10 border-pink-500/20" },
  salary: { icon: "payments", color: "#10b981", bg: "bg-emerald-500/10 border-emerald-500/20" },
  "side income": { icon: "account_balance_wallet", color: "#2dd4bf", bg: "bg-teal-500/10 border-teal-500/20" },
  investment: { icon: "trending_up", color: "#6366f1", bg: "bg-indigo-500/10 border-indigo-500/20" },
  health: { icon: "fitness_center", color: "#f43f5e", bg: "bg-rose-500/10 border-rose-500/20" },
  fitness: { icon: "fitness_center", color: "#f43f5e", bg: "bg-rose-500/10 border-rose-500/20" },
  education: { icon: "school", color: "#a855f7", bg: "bg-purple-500/10 border-purple-500/20" },
};

function getCategoryMeta(name: string, type: CategoryType) {
  const lower = name.toLowerCase().trim();
  for (const key in categoryIconMap) {
    if (lower.includes(key)) {
      return categoryIconMap[key];
    }
  }
  if (type === "INCOME") {
    return { icon: "savings", color: "#10b981", bg: "bg-emerald-500/10 border-emerald-500/20" };
  }
  return { icon: "category", color: "#818cf8", bg: "bg-indigo-500/10 border-indigo-500/20" };
}

export default function CategoriesPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [lang, setLang] = useState<Lang>("en");

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("ALL");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Add / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState<CategoryType>("EXPENSE");
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete Modal State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<CategoryItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const data = await categoriesService.getAll();
      setCategories(data || []);
    } catch (err: any) {
      console.error("Failed to load categories:", err);
      showToast(err.message || "Failed to load categories.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("goalstack_lang") as Lang;
      if (savedLang && (savedLang === "en" || savedLang === "am")) {
        setLang(savedLang);
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push("/");
      return;
    }
    if (isAuthenticated) {
      fetchCategories();
    }
  }, [isAuthenticated, isAuthLoading, router]);

  // Filtered & Searched Categories
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      const matchesSearch = cat.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
      if (!matchesSearch) return false;

      if (filterType === "ALL") return true;
      if (filterType === "EXPENSE") return cat.type === "EXPENSE";
      if (filterType === "INCOME") return cat.type === "INCOME";
      if (filterType === "DEFAULT") return !!cat.isDefault;
      if (filterType === "CUSTOM") return !cat.isDefault;
      return true;
    });
  }, [categories, searchQuery, filterType]);

  // Counts for KPI
  const stats = useMemo(() => {
    const total = categories.length;
    const expenseCount = categories.filter((c) => c.type === "EXPENSE").length;
    const incomeCount = categories.filter((c) => c.type === "INCOME").length;
    const defaultCount = categories.filter((c) => c.isDefault).length;
    const customCount = categories.filter((c) => !c.isDefault).length;
    return { total, expenseCount, incomeCount, defaultCount, customCount };
  }, [categories]);

  const handleOpenAddModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormName("");
    setFormType("EXPENSE");
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cat: CategoryItem) => {
    if (cat.isDefault) {
      showToast(lang === "am" ? "የስርዓቱ ነባሪ ምድቦች ሊስተካከሉ አይችሉም።" : "System default categories cannot be modified.");
      return;
    }
    setIsEditing(true);
    setEditingId(cat.id);
    setFormName(cat.name);
    setFormType(cat.type);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formName.trim();
    if (!cleanName) {
      setFormError(lang === "am" ? "እባክዎ የምድብ ስም ያስገቡ።" : "Category name is required.");
      return;
    }

    // Duplicate check
    const isDuplicate = categories.some(
      (c) => c.name.toLowerCase() === cleanName.toLowerCase() && (!isEditing || c.id !== editingId)
    );
    if (isDuplicate) {
      setFormError(`A category named "${cleanName}" already exists.`);
      return;
    }

    setIsSaving(true);
    setFormError(null);

    try {
      if (isEditing && editingId) {
        const updateData: UpdateCategoryDto = { name: cleanName, type: formType };
        await categoriesService.update(editingId, updateData);
        showToast(`Category "${cleanName}" updated successfully.`);
      } else {
        const createData: CreateCategoryDto = { name: cleanName, type: formType };
        await categoriesService.create(createData);
        showToast(`Category "${cleanName}" created successfully.`);
      }
      setIsModalOpen(false);
      await fetchCategories();
    } catch (err: any) {
      setFormError(err.message || "Failed to save category.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenDelete = (cat: CategoryItem) => {
    if (cat.isDefault) {
      showToast(lang === "am" ? "የስርዓቱ ነባሪ ምድቦች ሊሰረዙ አይችሉም።" : "System default categories cannot be deleted.");
      return;
    }
    setCategoryToDelete(cat);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;
    setIsDeleting(true);
    try {
      await categoriesService.delete(categoryToDelete.id);
      showToast(`Category "${categoryToDelete.name}" deleted successfully.`);
      setIsDeleteOpen(false);
      setCategoryToDelete(null);
      await fetchCategories();
    } catch (err: any) {
      showToast(err.message || "Failed to delete category.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#07090e] text-slate-400">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined animate-spin text-[28px] text-indigo-500">sync</span>
          <span className="text-sm font-medium">Loading Categories...</span>
        </div>
      </div>
    );
  }

  const actionButton = (
    <button
      type="button"
      onClick={handleOpenAddModal}
      className="auth-submit flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer shadow-md"
    >
      <span className="material-symbols-outlined text-[15px]">add</span>
      <span className="hidden sm:inline">{lang === "am" ? "አዲስ ምድብ" : "New Category"}</span>
    </button>
  );

  return (
    <DashboardShell
      activeNav="categories"
      lang={lang}
      onChangeLang={setLang}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder={lang === "am" ? "ምድቦችን በስም ይፈልጉ..." : "Search categories by name..."}
      actionButton={actionButton}
    >
      {/* Toast Notification */}
      {toastMsg && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-slate-900/95 px-4 py-3 text-xs font-semibold text-indigo-300 shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-3 duration-200"
        >
          <span className="material-symbols-outlined text-[18px] text-indigo-400">info</span>
          <span>{toastMsg}</span>
        </aside>
      )}

      <main className="mx-auto w-full max-w-[1360px] flex-1 px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 animate-in fade-in duration-150">
        {/* Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
                {lang === "am" ? "የፋይናንስ መዋቅር" : "Core Taxonomies"}
              </span>
              <span className="text-xs text-slate-400">• {lang === "am" ? "ተለዋዋጭ የምድቦች ዝርዝር" : "Dynamic Financial Hierarchy"}</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight mt-1.5">
              {lang === "am" ? "የግብይት ምድቦች አስተዳደር" : "Category Classification Engine"}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {lang === "am"
                ? "ለራስ-ሰር በጀት ቁጥጥር፣ የኤስኤምኤስ ግብይት መለያ እና ትንታኔ የሚውሉ ምድቦችን ያስተዳድሩ።"
                : "Organize income and expense flows to power automated budget alerts, SMS parsing, and analytics modeling."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchCategories}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 transition cursor-pointer"
            >
              <span className={`material-symbols-outlined text-[15px] text-indigo-400 ${isLoading ? "animate-spin" : ""}`}>
                sync
              </span>
              <span>{lang === "am" ? "አድስ" : "Refresh"}</span>
            </button>
          </div>
        </div>

        {/* Metric KPI Cards */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="dash-card p-3 sm:p-5 space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {lang === "am" ? "ጠቅላላ ምድቦች" : "Total Categories"}
              </p>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <span className="material-symbols-outlined text-[16px]">folder_open</span>
              </span>
            </div>
            <p className="text-2xl font-bold text-white tabular-nums tracking-tight">{stats.total}</p>
            <p className="text-[11px] text-slate-400">{stats.customCount} Custom • {stats.defaultCount} Seeded</p>
          </div>

          <div className="dash-card p-5 space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {lang === "am" ? "የወጪ ምድቦች" : "Expense Types"}
              </p>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <span className="material-symbols-outlined text-[16px]">trending_down</span>
              </span>
            </div>
            <p className="text-2xl font-bold text-rose-400 tabular-nums tracking-tight">{stats.expenseCount}</p>
            <p className="text-[11px] text-slate-400">{lang === "am" ? "የወጪ መዳረሻዎች" : "Spending destinations & bills"}</p>
          </div>

          <div className="dash-card p-5 space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {lang === "am" ? "የገቢ ምድቦች" : "Income Streams"}
              </p>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="material-symbols-outlined text-[16px]">trending_up</span>
              </span>
            </div>
            <p className="text-2xl font-bold text-emerald-400 tabular-nums tracking-tight">{stats.incomeCount}</p>
            <p className="text-[11px] text-slate-400">{lang === "am" ? "ደመወዝ እና ገቢዎች" : "Salary & revenue sources"}</p>
          </div>

          <div className="dash-card p-5 space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {lang === "am" ? "ነባሪ ምድቦች" : "System Defaults"}
              </p>
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <span className="material-symbols-outlined text-[16px]">lock</span>
              </span>
            </div>
            <p className="text-2xl font-bold text-sky-400 tabular-nums tracking-tight">{stats.defaultCount}</p>
            <p className="text-[11px] text-slate-400">{lang === "am" ? "በሲስተሙ የተጠበቁ" : "Auto-seeded & protected"}</p>
          </div>
        </section>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
          <div className="relative flex-1 max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-slate-400">search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === "am" ? "በስም ፈልግ (ለምሳሌ ግሮሰሪ፣ ጂም)..." : "Search category by name (e.g. Groceries, Gym)..."}
              className="input-field w-full rounded-lg py-2 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["ALL", "EXPENSE", "INCOME", "DEFAULT", "CUSTOM"] as FilterType[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilterType(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  filterType === f
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-750 hover:text-slate-200"
                }`}
              >
                {f === "ALL" && (lang === "am" ? "ሁሉም" : "All Categories")}
                {f === "EXPENSE" && (lang === "am" ? "ወጪ" : "Expense")}
                {f === "INCOME" && (lang === "am" ? "ገቢ" : "Income")}
                {f === "DEFAULT" && (lang === "am" ? "ነባሪዎች" : "System Default")}
                {f === "CUSTOM" && (lang === "am" ? "የተጠቃሚ" : "Custom User")}
              </button>
            ))}
          </div>
        </div>

        {/* Categories Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-indigo-400">grid_view</span>
              {lang === "am" ? "ዝርዝር ምድቦች" : "Available Taxonomies"} ({filteredCategories.length})
            </h2>
            <span className="text-xs text-slate-400 font-mono">Sorted Alphabetically</span>
          </div>

          {isLoading ? (
            <div className="dash-card p-12 text-center text-slate-400 space-y-3">
              <span className="material-symbols-outlined animate-spin text-[32px] text-indigo-400">sync</span>
              <p className="text-xs">{lang === "am" ? "ምድቦች በመጫን ላይ ናቸው..." : "Fetching categories from backend..."}</p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="dash-card p-12 text-center text-slate-400 space-y-3">
              <span className="material-symbols-outlined text-[36px] text-slate-600">category</span>
              <p className="text-sm font-semibold text-slate-300">{lang === "am" ? "ምንም ምድብ አልተገኘም" : "No categories found"}</p>
              <p className="text-xs max-w-sm mx-auto">
                {lang === "am"
                  ? "ለዚህ ፍለጋ የተገኘ ምድብ የለም። አዲስ ለመፍጠር ከላይ ያለውን \"አዲስ ምድብ\" ይጫኑ።"
                  : `No matching categories found for "${searchQuery}". Click "New Category" above to create a custom one.`}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredCategories.map((cat) => {
                const meta = getCategoryMeta(cat.name, cat.type);
                const isExp = cat.type === "EXPENSE";

                return (
                  <div
                    key={cat.id}
                    className="dash-card p-5 space-y-4 hover:border-slate-700 transition relative group overflow-hidden"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`grid h-10 w-10 place-items-center rounded-xl border ${meta.bg}`}
                          style={{ color: meta.color }}
                        >
                          <span className="material-symbols-outlined text-[20px]">{meta.icon}</span>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition">
                            {cat.name}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span
                              className={`rounded px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider ${
                                isExp
                                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                  : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              }`}
                            >
                              {cat.type}
                            </span>
                            {cat.isDefault ? (
                              <span className="rounded bg-sky-500/10 px-1.5 py-0.2 text-[9px] font-semibold text-sky-400 border border-sky-500/20 flex items-center gap-0.5">
                                <span className="material-symbols-outlined text-[10px]">lock</span>
                                Default
                              </span>
                            ) : (
                              <span className="rounded bg-indigo-500/10 px-1.5 py-0.2 text-[9px] font-semibold text-indigo-300 border border-indigo-500/20">
                                Custom
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1 text-xs">
                      <p className="text-[10px] text-slate-500 uppercase font-mono">Category ID</p>
                      <p className="font-mono text-[11px] text-slate-400 truncate bg-slate-950/70 p-1.5 rounded border border-slate-850 select-all">
                        {cat.id}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                      {cat.isDefault ? (
                        <span className="text-[11px] text-slate-500 italic">{lang === "am" ? "የተጠበቀ ነባሪ" : "System Protected"}</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(cat)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-indigo-300 transition cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[14px]">edit</span>
                            <span>{lang === "am" ? "አስተካክል" : "Edit"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenDelete(cat)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-400 hover:text-rose-300 transition cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[14px]">delete</span>
                            <span>{lang === "am" ? "ሰርዝ" : "Delete"}</span>
                          </button>
                        </div>
                      )}

                      <Link
                        href={`/transactions?category=${encodeURIComponent(cat.id)}`}
                        className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition"
                      >
                        {lang === "am" ? "ግብይቶች →" : "View Txns →"}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* LAST SECTION: Comprehensive Category Relations & Ecosystem Architecture */}
        <section className="dash-card p-3 sm:p-6 space-y-4 sm:space-y-6 border-indigo-500/25 bg-gradient-to-b from-indigo-950/15 via-[#11131c] to-[#0c0e17]">
          <div className="border-b border-indigo-500/20 pb-4">
            <div className="flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-indigo-500/20 text-indigo-400 text-xs font-bold">
                🔗
              </span>
              <h2 className="text-base font-bold text-white tracking-tight">
                {lang === "am" ? "የምድቦች ከሌሎች ክፍሎች ጋር ያለው ትስስር" : "Category Relations & Ecosystem Links"}
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {lang === "am"
                ? "ምድቦች ከግብይቶች መዝገብ፣ ከወርሃዊ በጀት ገደብ እና ከትንታኔ ሞዴሊንግ ጋር ያላቸው ቀጥተኛ ትስስር።"
                : "How category entities connect to Transactions, Budget Limiting, SMS Parsers, and Financial Intelligence."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Relation 1 */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                </span>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    {lang === "am" ? "1. የግብይቶች መዝገብ" : "1. Transactions Ledger"}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono">POST /api/transactions</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {lang === "am"
                  ? "ግብይቶች ሲመዘገቡ ወይም ከባንክ ኤስኤምኤስ (ንግድ ባንክ፣ ቴሌብር) ሲመጡ ከምድብ መለያ (categoryId) ጋር ይያያዛሉ።"
                  : "Transactions specify an optional categoryId. The SMS Parser maps incoming CBE and Telebirr text to these categories for automated transaction tagging."}
              </p>
              <div className="rounded-lg bg-slate-900/90 p-2 text-[11px] font-mono text-slate-300 border border-slate-800">
                {`{ "categoryId": "UUID", "type": "EXPENSE" }`}
              </div>
            </div>

            {/* Relation 2 */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <span className="material-symbols-outlined text-[18px]">savings</span>
                </span>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    {lang === "am" ? "2. የወርሃዊ በጀት ገደብ" : "2. Category Budgets"}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono">POST /api/budgets</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {lang === "am"
                  ? "በጀቶች ለተወሰኑ ምድቦች የገንዘብ ገደብ ያስቀምጣሉ። ወጪው 80% እና 95% ሲደርስ የኢሜይል ማስጠንቀቂያ ይላካል።"
                  : "Budgets target specific categories to enforce monthly spending limits. As transactions occur, actual spending is calculated against limits, triggering 80% warning and 95% critical SMTP emails."}
              </p>
              <div className="rounded-lg bg-slate-900/90 p-2 text-[11px] font-mono text-slate-300 border border-slate-800">
                {`{ "categoryId": "UUID", "budgetLimit": 5000 }`}
              </div>
            </div>

            {/* Relation 3 */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <span className="material-symbols-outlined text-[18px]">donut_large</span>
                </span>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    {lang === "am" ? "3. የፋይናንስ ትንታኔ ቻርት" : "3. Analytics & Donut"}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono">/analytics/category-breakdown</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {lang === "am"
                  ? "በየምድቡ የተደረጉ ወጪዎች ተደምረው በዶናት ቻርት፣ በወር-ከወር ንጽጽር እና በነጋዴዎች ደረጃ ይቀርባሉ።"
                  : "Aggregates total spending and percentage shares by category for monthly donut charts, MoM variance, and liquidity velocity distribution across connected bank accounts."}
              </p>
              <div className="rounded-lg bg-slate-900/90 p-2 text-[11px] font-mono text-slate-300 border border-slate-800">
                {`[ { "categoryName": "Groceries", "percentage": 36.0 } ]`}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-slate-400 border-t border-slate-800">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Full bidirectional synchronization with NestJS backend</span>
            </span>
            <div className="flex items-center gap-4">
              <Link href="/transactions" className="text-indigo-400 hover:text-indigo-300 font-medium">
                {lang === "am" ? "ወደ ግብይቶች መዝገብ ሂድ →" : "View Ledger Transactions →"}
              </Link>
              <Link href="/dashboard#budgets" className="text-indigo-400 hover:text-indigo-300 font-medium">
                {lang === "am" ? "የምድብ በጀቶችን አዋቅር →" : "Configure Category Budgets →"}
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Add / Edit Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="dash-card w-full max-w-md p-6 space-y-5 border-slate-700 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-indigo-400">
                  {isEditing ? "edit" : "add_circle"}
                </span>
                <h3 className="text-sm font-bold text-white">
                  {isEditing
                    ? (lang === "am" ? "የተጠቃሚ ምድብ አስተካክል" : "Edit Custom Category")
                    : (lang === "am" ? "አዲስ የምድብ አይነት ፍጠር" : "Create New Custom Category")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {formError && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-950/40 p-3 text-xs text-rose-300 flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-rose-400">error</span>
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {lang === "am" ? "የምድብ ስም" : "Category Name"} <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder={lang === "am" ? "ለምሳሌ ጂም፣ ፍሪላንስ፣ መፅሔት..." : "e.g. Gym & Fitness, Freelance, Subscriptions..."}
                  className="input-field w-full rounded-lg py-2 pl-3 pr-3 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {lang === "am" ? "የምድብ አይነት" : "Category Flow Type"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormType("EXPENSE")}
                    className={`flex items-center justify-center gap-2 rounded-lg border p-2.5 text-xs font-semibold transition cursor-pointer ${
                      formType === "EXPENSE"
                        ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                        : "border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-850"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px] text-rose-400">trending_down</span>
                    <span>EXPENSE</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormType("INCOME")}
                    className={`flex items-center justify-center gap-2 rounded-lg border p-2.5 text-xs font-semibold transition cursor-pointer ${
                      formType === "INCOME"
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-850"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px] text-emerald-400">trending_up</span>
                    <span>INCOME</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 transition cursor-pointer"
                >
                  {lang === "am" ? "ሰርዝ" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="auth-submit rounded-lg px-5 py-2 text-xs font-semibold cursor-pointer flex items-center gap-1.5"
                >
                  {isSaving && <span className="material-symbols-outlined text-[14px] animate-spin">sync</span>}
                  <span>{isEditing ? (lang === "am" ? "ለውጦችን መዝግብ" : "Save Changes") : (lang === "am" ? "ምድብ ፍጠር" : "Create Category")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Category Confirmation Modal */}
      {isDeleteOpen && categoryToDelete && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="dash-card w-full max-w-sm p-6 space-y-4 border-rose-500/30 shadow-2xl">
            <div className="flex items-center gap-2 text-rose-400">
              <span className="material-symbols-outlined text-[24px]">warning</span>
              <h3 className="text-sm font-bold text-white">{lang === "am" ? "ምድብ መሰረዝ" : "Delete Category"}</h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {lang === "am" ? (
                <>የተጠቃሚውን ምድብ <strong className="text-white">&quot;{categoryToDelete.name}&quot;</strong> በእርግጥ መሰረዝ ይፈልጋሉ? ይህ ተግባር ሊቀለበስ አይችልም።</>
              ) : (
                <>Are you sure you want to delete the custom category <strong className="text-white">&quot;{categoryToDelete.name}&quot;</strong>? This action cannot be undone.</>
              )}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteOpen(false);
                  setCategoryToDelete(null);
                }}
                className="rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 transition cursor-pointer"
              >
                {lang === "am" ? "ይቅር" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="rounded-lg bg-rose-600 hover:bg-rose-500 px-4 py-1.5 text-xs font-semibold text-white transition cursor-pointer flex items-center gap-1"
              >
                {isDeleting && <span className="material-symbols-outlined text-[13px] animate-spin">sync</span>}
                <span>{lang === "am" ? "ሰርዝ" : "Delete"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
