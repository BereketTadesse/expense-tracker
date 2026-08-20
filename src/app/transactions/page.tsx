"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import DashboardShell from "@/components/DashboardShell";
import { BankAccountLogo } from "@/components/BankLogos";
import { useAuth } from "@/context/AuthContext";
import { accountsService, AccountItem } from "@/lib/accounts-service";
import { categoriesService, CategoryItem } from "@/lib/categories-service";
import {
  transactionsService,
  TransactionItem,
  TransactionsCursorMeta,
} from "@/lib/transactions-service";

type Lang = "en" | "am";
type Bank = "CBE" | "Telebirr" | "BOA" | "Awash" | "Cash" | "Other";

function formatEtb(value: number) {
  const abs = Math.abs(Number(value) || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${abs} ETB`;
}

function formatDate(iso: string, lang: Lang) {
  if (!iso) return "";
  try {
    const date = new Date(iso);
    return date.toLocaleDateString(lang === "am" ? "am-ET" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function formatTime(iso: string) {
  if (!iso) return "";
  try {
    const date = new Date(iso);
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function inferBankFromAccount(accName: string = ""): Bank {
  const lower = accName.toLowerCase();
  if (lower.includes("cbe") || lower.includes("commercial")) return "CBE";
  if (lower.includes("telebirr") || lower.includes("tele")) return "Telebirr";
  if (lower.includes("abyssinia") || lower.includes("boa")) return "BOA";
  if (lower.includes("awash")) return "Awash";
  if (lower.includes("cash")) return "Cash";
  return "Other";
}

export default function TransactionsLedgerPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [lang, setLang] = useState<Lang>("en");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Live Data State
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [cursorMeta, setCursorMeta] = useState<TransactionsCursorMeta>({
    limit: 10,
    hasMore: false,
  });
  const [accounts, setAccounts] = useState<AccountItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);

  // Search and Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedAccount, setSelectedAccount] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<"all" | "INCOME" | "EXPENSE">("all");
  const [pageSize, setPageSize] = useState<number>(10);

  // Modals state
  const [txToDelete, setTxToDelete] = useState<TransactionItem | null>(null);
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Form State for new transaction
  const [newTx, setNewTx] = useState<{
    amount: string;
    type: "EXPENSE" | "INCOME";
    accountId: string;
    categoryId: string;
    note: string;
  }>({
    amount: "",
    type: "EXPENSE",
    accountId: "",
    categoryId: "",
    note: "",
  });

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  // Redirect if not logged in
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthLoading, isAuthenticated, router]);

  // Fetch Accounts and Categories
  const fetchAuxiliaryData = async () => {
    try {
      const [accs, cats] = await Promise.all([
        accountsService.getAll().catch(() => []),
        categoriesService.getAll().catch(() => []),
      ]);
      setAccounts(accs || []);
      setCategories(cats || []);

      if (accs && accs.length > 0 && !newTx.accountId) {
        setNewTx((prev) => ({ ...prev, accountId: accs[0].id }));
      }
      if (cats && cats.length > 0 && !newTx.categoryId) {
        setNewTx((prev) => ({ ...prev, categoryId: cats[0].id }));
      }
    } catch (err) {
      console.warn("Failed to load accounts/categories:", err);
    }
  };

  // Fetch Transactions List
  const fetchTransactions = async (cursor?: { beforeCursor?: string; afterCursor?: string }) => {
    setIsLoadingList(true);
    try {
      const res = await transactionsService.getAll({
        limit: pageSize,
        search: searchQuery || undefined,
        type: selectedType,
        accountId: selectedAccount !== "all" ? selectedAccount : undefined,
        categoryId: selectedCategory !== "all" ? selectedCategory : undefined,
        ...cursor,
      });

      setTransactions(res?.data || []);
      if (res?.meta) {
        setCursorMeta(res.meta);
      }
    } catch (err: any) {
      console.warn("Could not fetch transactions:", err);
    } finally {
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchAuxiliaryData();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      const debounce = setTimeout(() => {
        fetchTransactions();
      }, 250);
      return () => clearTimeout(debounce);
    }
  }, [searchQuery, selectedCategory, selectedAccount, selectedType, pageSize, isAuthenticated]);

  // Handle Delete & Atomic Balance Reversal
  const confirmDeleteAndReverse = async () => {
    if (!txToDelete) return;
    setIsDeleting(true);

    try {
      const res = await transactionsService.delete(txToDelete.id);
      showToast(
        res.message ||
          `Transaction deleted. Reversed ${formatEtb(res.data?.reversedAmount || txToDelete.amount)} on '${res.data?.accountName || "Account"}'`
      );
      setTxToDelete(null);
      // Refresh list & accounts
      await Promise.all([fetchTransactions(), fetchAuxiliaryData()]);
    } catch (err: any) {
      showToast(err.message || "Failed to delete transaction.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle Create Transaction
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(newTx.amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      showToast("Please enter a valid positive amount.");
      return;
    }
    if (!newTx.accountId) {
      showToast("Please select an account.");
      return;
    }

    setIsCreating(true);
    try {
      await transactionsService.create({
        amount: amountNum,
        type: newTx.type,
        accountId: newTx.accountId,
        categoryId: newTx.categoryId || undefined,
        note: newTx.note.trim() || undefined,
      });

      showToast(
        lang === "am"
          ? "አዲስ ግብይት በተሳካ ሁኔታ ተመዝግቧል!"
          : "Transaction created and account balance updated!"
      );
      setOpenCreateModal(false);
      setNewTx((prev) => ({ ...prev, amount: "", note: "" }));
      await Promise.all([fetchTransactions(), fetchAuxiliaryData()]);
    } catch (err: any) {
      showToast(err.message || "Failed to create transaction.");
    } finally {
      setIsCreating(false);
    }
  };

  const copyRef = (ref: string) => {
    if (!ref) return;
    navigator.clipboard.writeText(ref);
    showToast(lang === "am" ? `የማጣቀሻ ቁጥር ተቀድቷል: ${ref}` : `Copied ID: ${ref}`);
  };

  const actionButton = (
    <button
      type="button"
      onClick={() => setOpenCreateModal(true)}
      className="auth-submit flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer shadow-md"
    >
      <span className="material-symbols-outlined text-[15px]">add</span>
      <span className="hidden sm:inline">{lang === "am" ? "አዲስ ግብይት" : "New Transaction"}</span>
    </button>
  );

  return (
    <DashboardShell
      activeNav="transactions"
      lang={lang}
      onChangeLang={setLang}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder={lang === "am" ? "ግብይቶችን በስም፣ መለያ ይፈልጉ..." : "Search transactions by merchant, note, ref..."}
      actionButton={actionButton}
    >
      {/* Toast Alert */}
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

      {/* Ledger Canvas */}
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 animate-in fade-in duration-150">
        {/* Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
                {lang === "am" ? "የሂሳብ መዝገብ" : "Audited Financial Ledger"}
              </span>
              <span className="text-xs text-slate-400">• {lang === "am" ? "የቀጥታ ግብይቶች ዝርዝር" : "Real-time Balance Synchronization"}</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight mt-1.5">
              {lang === "am" ? "የግብይቶች መዝገብ" : "Transactions Ledger"}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {lang === "am"
                ? "የተጠናቀቁ ግብይቶችን ዝርዝር ይመልከቱ፣ ያጣሩ እና የሂሳብ ተመላሽ ያድርጉ"
                : "Cursor-paginated financial ledger with real-time balance reversal"}
            </p>
          </div>
        </div>
            {/* Connected Account Balance Badges */}
            {accounts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {accounts.map((acc) => {
                  const bank = inferBankFromAccount(acc.name || acc.senderHeader);
                  return (
                    <div
                      key={acc.id}
                      className="rounded-2xl border border-white/6 bg-[#0b1326]/70 p-3.5 backdrop-blur-md flex items-center gap-3"
                    >
                      <BankAccountLogo bank={bank} size={36} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-medium text-[#908fa0] truncate">{acc.name}</p>
                        <p className="mt-0.5 text-base font-bold text-white tabular-nums tracking-tight">
                          {formatEtb(Number(acc.balance) || 0)}
                        </p>
                        <p className="text-[10px] font-mono text-[#717082]">
                          {acc.accountMask || acc.type}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Header Filter & Search Bar */}
            <section className="dash-card p-3 sm:p-5 space-y-3 sm:space-y-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                {/* Search Bar Input */}
                <div className="relative flex-1 max-w-lg">
                  <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-[#908fa0]">
                    search
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      lang === "am"
                        ? "በነጋዴ ወይም በማስታወሻ ፈልግ..."
                        : "Search by merchant or note..."
                    }
                    className="input-field w-full rounded-xl py-2 pl-9 pr-8 text-xs placeholder:text-[#656475]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-2.5 text-xs text-[#908fa0] hover:text-white"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Filter Controls Row */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Category Dropdown */}
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="input-field rounded-xl px-3 py-2 text-xs"
                  >
                    <option value="all">{lang === "am" ? "ሁሉም ምድቦች" : "All Categories"}</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  {/* Account Dropdown */}
                  <select
                    value={selectedAccount}
                    onChange={(e) => setSelectedAccount(e.target.value)}
                    className="input-field rounded-xl px-3 py-2 text-xs"
                  >
                    <option value="all">{lang === "am" ? "ሁሉም ባንኮች" : "All Accounts"}</option>
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({formatEtb(Number(a.balance) || 0)})
                      </option>
                    ))}
                  </select>

                  {/* Transaction Type Toggle */}
                  <div className="flex rounded-xl border border-[#2d3449] bg-[#0b1326] p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setSelectedType("all")}
                      className={`rounded-lg px-2.5 py-1.5 transition ${
                        selectedType === "all" ? "bg-[#222a3d] text-[#c0c1ff]" : "text-[#908fa0] hover:text-white"
                      }`}
                    >
                      {lang === "am" ? "ሁሉም" : "All"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedType("INCOME")}
                      className={`rounded-lg px-2.5 py-1.5 transition ${
                        selectedType === "INCOME" ? "bg-[#4edea3]/20 text-[#4edea3]" : "text-[#908fa0] hover:text-white"
                      }`}
                    >
                      {lang === "am" ? "+ ገቢ" : "+ Income"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedType("EXPENSE")}
                      className={`rounded-lg px-2.5 py-1.5 transition ${
                        selectedType === "EXPENSE" ? "bg-[#ff6b7a]/20 text-[#ff6b7a]" : "text-[#908fa0] hover:text-white"
                      }`}
                    >
                      {lang === "am" ? "− ወጪ" : "− Expense"}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Interactive Data Table (Desktop) + Mobile Cards */}
            <section className="dash-card overflow-hidden">

              {/* ═══ Mobile Card View (< sm) ═══ */}
              <div className="sm:hidden divide-y divide-white/5">
                {isLoadingList ? (
                  <div className="py-12 text-center text-[#908fa0]">
                    <div className="inline-flex items-center gap-2">
                      <span className="h-5 w-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs">Loading transactions...</span>
                    </div>
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="py-12 text-center text-[#908fa0]">
                    <span className="material-symbols-outlined text-[32px] text-[#908fa0]/60">search_off</span>
                    <p className="mt-2 text-sm font-medium">
                      {lang === "am" ? "ምንም ግብይት አልተገኘም" : "No transactions found."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setOpenCreateModal(true)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20 transition"
                    >
                      <span className="material-symbols-outlined text-[14px]">add</span>
                      <span>{lang === "am" ? "ግብይት ጨምር" : "Log first transaction"}</span>
                    </button>
                  </div>
                ) : (
                  transactions.map((tx) => {
                    const bank = inferBankFromAccount(tx.account?.name);
                    const isIncome = tx.type === "INCOME" || Number(tx.amount) > 0;
                    const dateStr = tx.date || tx.createdAt || "";
                    return (
                      <div key={tx.id} className="px-3.5 py-3 flex items-start gap-3">
                        <BankAccountLogo bank={bank} size={32} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-white truncate">
                                {tx.description || tx.note || "Transaction"}
                              </p>
                              <p className="text-[10px] text-[#908fa0]">
                                {tx.account?.name || "Account"} • {formatDate(dateStr, lang)}
                              </p>
                            </div>
                            <p className={`text-sm font-bold tabular-nums whitespace-nowrap shrink-0 ${isIncome ? "text-[#4edea3]" : "text-[#ff6b7a]"}`}>
                              {isIncome ? "+" : "−"}{formatEtb(Math.abs(Number(tx.amount)))}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium bg-indigo-500/10 text-indigo-300">
                              <span className="material-symbols-outlined text-[12px]">label</span>
                              {tx.category?.name || "General"}
                            </span>
                            <button
                              type="button"
                              onClick={() => setTxToDelete(tx)}
                              className="ml-auto grid h-6 w-6 place-items-center rounded-lg text-[#908fa0] hover:bg-[#ff6b7a]/15 hover:text-[#ff6b7a] transition cursor-pointer"
                              title={lang === "am" ? "ሰርዝ" : "Delete"}
                            >
                              <span className="material-symbols-outlined text-[16px]">delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* ═══ Desktop Table View (sm+) ═══ */}
              <div className="hidden sm:block overflow-x-auto custom-scrollbar">
                <table className="w-full min-w-[900px] text-left text-xs">
                  <thead className="border-b border-white/6 bg-white/[0.02] text-[11px] uppercase tracking-[0.12em] text-[#908fa0]">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">{lang === "am" ? "ቀንና ሰዓት" : "Date & Time"}</th>
                      <th className="px-5 py-3.5 font-semibold">{lang === "am" ? "ባንክና ሂሳብ" : "Account"}</th>
                      <th className="px-5 py-3.5 font-semibold">{lang === "am" ? "ነጋዴ / ዝርዝር" : "Merchant / Note"}</th>
                      <th className="px-5 py-3.5 font-semibold">{lang === "am" ? "ማጣቀሻ ቁጥር" : "Transaction ID"}</th>
                      <th className="px-5 py-3.5 font-semibold">{lang === "am" ? "ምድብ" : "Category"}</th>
                      <th className="px-5 py-3.5 text-right font-semibold">{lang === "am" ? "መጠን" : "Amount (ETB)"}</th>
                      <th className="px-5 py-3.5 text-center font-semibold">{lang === "am" ? "ድርጊት" : "Action"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {isLoadingList ? (
                      <tr>
                        <td colSpan={7} className="py-16 text-center text-[#908fa0]">
                          <div className="inline-flex items-center gap-2">
                            <span className="h-5 w-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                            <span>Loading transactions from live API...</span>
                          </div>
                        </td>
                      </tr>
                    ) : transactions.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-16 text-center text-[#908fa0]">
                          <span className="material-symbols-outlined text-[36px] text-[#908fa0]/60">search_off</span>
                          <p className="mt-2 text-sm font-medium">
                            {lang === "am" ? "ምንም ግብይት አልተገኘም" : "No transactions found."}
                          </p>
                          <button
                            type="button"
                            onClick={() => setOpenCreateModal(true)}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20 transition"
                          >
                            <span className="material-symbols-outlined text-[14px]">add</span>
                            <span>{lang === "am" ? "ግብይት ጨምር" : "Log first transaction"}</span>
                          </button>
                        </td>
                      </tr>
                    ) : (
                      transactions.map((tx) => {
                        const bank = inferBankFromAccount(tx.account?.name);
                        const isIncome = tx.type === "INCOME" || Number(tx.amount) > 0;
                        const dateStr = tx.date || tx.createdAt || "";

                        return (
                          <tr key={tx.id} className="transition hover:bg-white/[0.03]">
                            {/* Date & Time */}
                            <td className="px-5 py-4 whitespace-nowrap">
                              <p className="font-medium text-[#f2f3ff]">{formatDate(dateStr, lang)}</p>
                              <p className="text-[10px] text-[#717082]">{formatTime(dateStr)}</p>
                            </td>

                            {/* Bank & Account */}
                            <td className="px-5 py-4 whitespace-nowrap">
                              <span className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 bg-white/[0.05]">
                                <BankAccountLogo bank={bank} size={20} />
                                <span className="font-semibold text-white truncate max-w-[130px]">
                                  {tx.account?.name || "Account"}
                                </span>
                              </span>
                            </td>

                            {/* Description / Note */}
                            <td className="px-5 py-4 max-w-xs">
                              <p className="font-semibold text-white truncate">
                                {tx.description || tx.note || "Transaction"}
                              </p>
                            </td>

                            {/* Transaction ID */}
                            <td className="px-5 py-4 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => copyRef(tx.id)}
                                className="group flex items-center gap-1.5 rounded-lg bg-black/40 px-2 py-1 font-mono text-[11px] text-[#c0c1ff] hover:bg-black/70 hover:text-white transition"
                                title="Click to copy Transaction ID"
                              >
                                <span>{tx.id.slice(0, 8)}...</span>
                                <span className="material-symbols-outlined text-[13px] opacity-60 group-hover:opacity-100">
                                  content_copy
                                </span>
                              </button>
                            </td>

                            {/* Category Tag */}
                            <td className="px-5 py-4 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium bg-indigo-500/10 text-indigo-300">
                                <span className="material-symbols-outlined text-[14px]">label</span>
                                {tx.category?.name || "General"}
                              </span>
                            </td>

                            {/* Amount (ETB) */}
                            <td
                              className={`px-5 py-4 text-right font-bold tabular-nums text-sm whitespace-nowrap ${
                                isIncome ? "text-[#4edea3]" : "text-[#ff6b7a]"
                              }`}
                            >
                              {isIncome ? "+" : "−"}
                              {formatEtb(Math.abs(Number(tx.amount)))}
                            </td>

                            {/* Action: Trash Button */}
                            <td className="px-5 py-4 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setTxToDelete(tx)}
                                className="grid h-8 w-8 place-items-center rounded-xl text-[#908fa0] hover:bg-[#ff6b7a]/15 hover:text-[#ff6b7a] transition cursor-pointer"
                                title={lang === "am" ? "ይህን ግብይት ሰርዝ እና ቀሪ ሂሳብ መልስ" : "Delete & reverse balance"}
                              >
                                <span className="material-symbols-outlined text-[18px]">delete</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Bottom Pagination Controls */}
              <div className="flex flex-col gap-3 border-t border-white/6 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 text-xs text-[#908fa0]">
                  <span>
                    {transactions.length} {lang === "am" ? "ግብይቶች ታይተዋል" : "items loaded"}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px]">{lang === "am" ? "በገጽ:" : "Per page:"}</span>
                    <select
                      value={pageSize}
                      onChange={(e) => setPageSize(Number(e.target.value))}
                      className="input-field rounded-lg px-2 py-1 text-xs"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                    </select>
                  </div>
                </div>

                {/* Cursor Pagination Navigation Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!cursorMeta.prevCursor || isLoadingList}
                    onClick={() => fetchTransactions({ beforeCursor: cursorMeta.prevCursor })}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#2d3449] bg-[#131b2e] px-3.5 py-1.5 text-xs font-semibold text-[#e8e8ff] hover:border-[#c0c1ff]/40 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">chevron_left</span>
                    {lang === "am" ? "አዳዲስ ግብይቶች" : "Previous / Newer"}
                  </button>

                  <button
                    type="button"
                    disabled={!cursorMeta.hasMore || !cursorMeta.nextCursor || isLoadingList}
                    onClick={() => fetchTransactions({ afterCursor: cursorMeta.nextCursor })}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#2d3449] bg-[#131b2e] px-3.5 py-1.5 text-xs font-semibold text-[#e8e8ff] hover:border-[#c0c1ff]/40 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                  >
                    {lang === "am" ? "የበፊቱ ግብይቶች" : "Next / Older"}
                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                  </button>
                </div>
              </div>
            </section>
          </main>

      {/* CREATE TRANSACTION MODAL */}
      {openCreateModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4 backdrop-blur-md animate-in fade-in duration-200">
          <div className="dash-card w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95 duration-200 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                  <span className="material-symbols-outlined text-[22px]">add_circle</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {lang === "am" ? "አዲስ ግብይት መዝግብ" : "Create Transaction"}
                  </h3>
                  <p className="text-[11px] text-[#908fa0]">
                    {lang === "am"
                      ? "ወጪ ወይም ገቢ ሲመዘግቡ የባንክ ሂሳብዎ ወዲያውኑ ይስተካከላል"
                      : "Account balance updates automatically on creation"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenCreateModal(false)}
                className="text-[#908fa0] hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {/* Type Switcher */}
              <div className="grid grid-cols-2 rounded-xl bg-[#0b1326] p-1 border border-[#2d3449]">
                <button
                  type="button"
                  onClick={() => setNewTx({ ...newTx, type: "EXPENSE" })}
                  className={`rounded-lg py-2 text-xs font-semibold transition ${
                    newTx.type === "EXPENSE"
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                      : "text-[#908fa0]"
                  }`}
                >
                  − Expense
                </button>
                <button
                  type="button"
                  onClick={() => setNewTx({ ...newTx, type: "INCOME" })}
                  className={`rounded-lg py-2 text-xs font-semibold transition ${
                    newTx.type === "INCOME"
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      : "text-[#908fa0]"
                  }`}
                >
                  + Income
                </button>
              </div>

              {/* Amount */}
              <div className="space-y-1.5">
                <label className="text-[12px] font-medium text-[#c7c4d7]">Amount (ETB)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="e.g. 250.50"
                  value={newTx.amount}
                  onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })}
                  className="input-field w-full rounded-xl py-2.5 px-3.5 text-sm font-semibold text-white placeholder:text-[#656475]"
                />
              </div>

              {/* Account selection */}
              <div className="space-y-1.5">
                <label className="text-[12px] font-medium text-[#c7c4d7]">Account</label>
                <select
                  required
                  value={newTx.accountId}
                  onChange={(e) => setNewTx({ ...newTx, accountId: e.target.value })}
                  className="input-field w-full rounded-xl py-2.5 px-3 text-xs"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({formatEtb(Number(a.balance) || 0)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Category selection */}
              <div className="space-y-1.5">
                <label className="text-[12px] font-medium text-[#c7c4d7]">Category (Optional)</label>
                <select
                  value={newTx.categoryId}
                  onChange={(e) => setNewTx({ ...newTx, categoryId: e.target.value })}
                  className="input-field w-full rounded-xl py-2.5 px-3 text-xs"
                >
                  <option value="">None / Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Note */}
              <div className="space-y-1.5">
                <label className="text-[12px] font-medium text-[#c7c4d7]">Description / Note</label>
                <input
                  type="text"
                  placeholder="e.g. Lunch at Kaldi's"
                  value={newTx.note}
                  onChange={(e) => setNewTx({ ...newTx, note: e.target.value })}
                  className="input-field w-full rounded-xl py-2.5 px-3.5 text-xs placeholder:text-[#656475]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenCreateModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-[#908fa0] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="auth-submit flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  {isCreating ? (
                    <>
                      <span className="h-3.5 w-3.5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Transaction</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Warning & Balance Reversal Modal */}
      {txToDelete && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4 backdrop-blur-md animate-in fade-in duration-200">
          <div className="dash-card w-full max-w-md p-6 shadow-2xl border-red-500/20 animate-in zoom-in-95 duration-200 space-y-4">
            <div className="flex items-start gap-3.5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#ff6b7a]/15 text-[#ff6b7a] ring-1 ring-[#ff6b7a]/30">
                <span className="material-symbols-outlined text-[26px]">warning</span>
              </span>
              <div>
                <h3 className="text-base font-bold text-white">
                  {lang === "am" ? "ግብይቱን ሰርዘህ ሂሳብ መመለስ ትፈልጋለህ?" : "Delete Transaction & Reverse Balance?"}
                </h3>
                <p className="mt-1 text-xs text-[#908fa0]">
                  {lang === "am"
                    ? "ይህ ድርጊት ግብይቱን ከመዝገብ ያስወግዳል እና የተያያዘውን የባንክ ሂሳብ ወዲያውኑ ያስተካክላል።"
                    : "This action will permanently delete the transaction and atomically restore the funds to your account."}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-red-500/20 bg-red-950/20 p-4 text-xs leading-relaxed text-[#ffb4ab]">
              <p>
                Deleting this <strong>{formatEtb(Math.abs(Number(txToDelete.amount)))}</strong> transaction will
                atomically reverse the balance on <strong>&apos;{txToDelete.account?.name || "Account"}&apos;</strong>.
              </p>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setTxToDelete(null)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-[#c7c4d7] hover:bg-white/[0.05] hover:text-white transition"
              >
                {lang === "am" ? "ተመለስ" : "Cancel"}
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeleteAndReverse}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff6b7a] px-4 py-2.5 text-xs font-bold text-[#380004] hover:bg-[#ff8996] active:scale-[0.98] transition shadow-lg shadow-red-950/50 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <span className="h-3.5 w-3.5 border-2 border-red-950 border-t-transparent rounded-full animate-spin" />
                    <span>Reversing...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                    <span>{lang === "am" ? "ስረዛውን አረጋግጥ" : "Confirm Deletion"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
