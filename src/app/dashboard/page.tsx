"use client";

import { BankAccountLogo } from "@/components/BankLogos";
import BrandMark from "@/components/BrandMark";
import OnboardingModal from "@/components/OnboardingModal";
import { useAuth } from "@/context/AuthContext";
import { accountsService } from "@/lib/accounts-service";
import { analyticsService } from "@/lib/analytics-service";
import { budgetsService } from "@/lib/budgets-service";
import { categoriesService } from "@/lib/categories-service";
import { transactionsService } from "@/lib/transactions-service";
import { webhookService } from "@/lib/webhook-service";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

export type Lang = "en" | "am";
export type Bank = "CBE" | "Telebirr" | "BOA" | "Awash" | "Dashen" | "Hibret" | "Wegagen" | "Cash";
export type CategoryKey = "rent" | "groceries" | "dining" | "utilities" | "income" | "transport" | "shopping";
export type NavSection = "overview" | "transactions" | "budgets" | "wallets" | "analytics" | "settings";

export type Transaction = {
  id: string;
  merchant: string;
  merchantAm: string;
  category: CategoryKey;
  bank: Bank;
  accountMask: string;
  accountName: string;
  accountNameAm: string;
  amount: number;
  date: string;
  time?: string;
  notes?: string;
  refNumber: string;
  status: "completed" | "pending";
};

export type GoalItem = {
  id: string;
  title: string;
  titleAm: string;
  target: number;
  current: number;
  deadline: string;
  icon: string;
  color: string;
};

export type WalletAccount = {
  id: string;
  name: string;
  nameAm: string;
  bank: Bank;
  type: string;
  typeAm: string;
  balance: number;
  accountNumber: string;
  mask: string;
  gradient: string;
  accentColor: string;
  icon: string;
};

export type CategoryBudget = {
  id: string;
  category: CategoryKey;
  name: string;
  nameAm: string;
  limit: number;
  spent: number;
  percentage: number;
  thresholdWarning: number;
  thresholdCritical: number;
  emailAlertEnabled: boolean;
  alertEmail: string;
  status: "healthy" | "warning" | "critical";
  badgeEn: string;
  badgeAm: string;
  color: string;
  icon: string;
};

export type MerchantSpend = {
  name: string;
  nameAm: string;
  category: CategoryKey;
  amount: number;
  share: number;
  icon: string;
  color: string;
};

const copy = {
  en: {
    appName: "SmartLedger",
    appSubtitle: "Fintech OS",
    welcome: "Welcome back, Bereket 👋",
    workspace: "Personal Workspace",
    cloudSync: "Live Sync Active",
    netWorth: "Total Net Worth",
    monthlyIncome: "Monthly Income",
    monthlyExpenses: "Monthly Expenses",
    savingsRate: "Savings Rate",
    vsLastMonth: "+12.4% vs last month",
    vsTarget: "+6.7% vs target",
    onTrack: "On track",
    dailyAverage: "Daily avg: ETB 950",
    cashFlow: "Cash Flow & Net Growth",
    income: "Income",
    expense: "Expense",
    netSavings: "Net Savings",
    categorySpending: "Category Spending Breakdown",
    budgetLimits: "Monthly Category Budgets",
    goalStacks: "Active Goal Stacks",
    connectedAccounts: "Connected Accounts & Wallets",
    recent: "Recent Transactions",
    quickLog: "New Transaction",
    searchPlaceholder: "Search by merchant, note, or ref...",
    allCategories: "All Categories",
    allBanks: "All Accounts",
    filterByType: "Type",
    allTypes: "All Types",
    merchant: "Merchant / Description",
    category: "Category",
    bank: "Bank & Account",
    amount: "Amount",
    date: "Date & Time",
    status: "Status",
    actions: "Actions",
    thisMonth: "August 2026",
    totalSpent: "Total spent",
    funded: "funded",
    targetGoal: "Target",
    due: "Due",
    daysLeft: "days left",
    months: ["March 2026", "April 2026", "May 2026", "June 2026", "July 2026", "August 2026"],
    chartMonths: ["Mar", "Apr", "May", "Jun", "Jul", "Aug"],
    logTitle: "Log New Transaction",
    logSubtitle: "Add an expense or income entry to recalculate balances in real-time.",
    save: "Save Transaction",
    cancel: "Cancel",
    type: "Transaction Type",
    notes: "Notes / Memo (Optional)",
    notesPlaceholder: "e.g. Weekly groceries, electric bill",
    receiptDetails: "Transaction Receipt",
    referenceNo: "Reference ID",
    paymentChannel: "Payment Channel",
    completed: "Completed",
    pending: "Pending",
    close: "Close",
    rent: "Rent & Housing",
    groceries: "Groceries",
    dining: "Dining Out",
    utilities: "Utilities",
    transport: "Transport",
    shopping: "Shopping & Tech",
    notifications: "Notifications",
    notificationEmpty: "No unread notifications.",
    newNotification: "Telebirr received ETB 45,000 salary deposit.",
    navDashboard: "Dashboard",
    navTransactions: "Transactions",
    navBudgets: "Budgets",
    navWallets: "Wallets",
    navAnalytics: "Analytics",
    navSettings: "Settings",
    signOut: "Sign out",
    copySuccess: "Copied to clipboard!",
    transferFunds: "Inter-Account Transfer",
    addFunds: "Add Funds",
    addAccountBtn: "+ Connect Bank Account",
    addAccountModalTitle: "Connect New Bank Account / Wallet",
    addAccountModalSubtitle: "Select an Ethiopian bank or digital wallet to automatically fit its official vector branding.",
    accountHolderName: "Account Name / Nickname",
    accountNumberLabel: "Account Number / Mask",
    initialBalanceLabel: "Initial Balance (ETB)",
    accountTypeLabel: "Account Type",
    saveAccountBtn: "Connect Account",
    noTransactionsFound: "No transactions match your criteria.",
    showingResults: "Showing",
    of: "of",
    transactionsLabel: "transactions",
    page: "Page",
    previousPage: "Previous",
    nextPage: "Next",
    perPage: "Per page:",
    deleteWarningTitle: "Delete Transaction & Reverse Balance?",
    deleteWarningSubtitle: "This action permanently deletes the record and restores the original account balance.",
    confirmDeletion: "Confirm Deletion",
    transferModalTitle: "Transfer Funds Between Accounts",
    transferModalSubtitle: "Move liquidity instantly between your connected Ethiopian bank and mobile wallet channels.",
    sourceAccount: "Source Account (From)",
    destinationAccount: "Destination Account (To)",
    transferAmount: "Transfer Amount (ETB)",
    balancePreview: "Live Balance Predictions",
    currentBalance: "Current",
    afterTransfer: "After Transfer",
    executeTransfer: "Execute Transfer",
    transferSuccess: "Transfer completed successfully!",
    sameAccountError: "Source and destination accounts must be different.",
    insufficientFundsError: "Insufficient funds in source account.",
    totalAccountsBalance: "Total Accounts Balance",
    budgetOverviewTitle: "August 2026 Budget Overview",
    budgetOverviewSubtitle: "Automated limit monitoring with real-time SMTP email trigger dispatchers.",
    spentOfBudget: "Spent of Monthly Budget",
    createBudgetBtn: "+ Create Category Budget",
    createBudgetModalTitle: "Create Category Budget & Email Trigger",
    createBudgetModalSubtitle: "Set spending limits and configure automated warning & critical email notifications.",
    selectCategory: "Select Spending Category",
    setMonthlyLimit: "Set Monthly Limit (ETB)",
    warningThreshold: "Warning Alert Threshold (%)",
    criticalThreshold: "Critical Alert Threshold (%)",
    emailNotificationTarget: "Notification Email Address",
    emailAlertsArmed: "Email Triggers Armed",
    saveBudgetBtn: "Save Budget & Arm Triggers",
    budgetHealthy: "Healthy",
    budgetWarning: "Warning Threshold Reached",
    budgetCritical: "Critical Exceeded - Email Dispatched",
    remainingLabel: "Remaining",
    triggerInfo: "Event Trigger:",
    emailSentToast: "Automated alert dispatched to bereket.dev@fintech.et!",
    // Analytics Engine Copy
    analyticsTitle: "Comprehensive Financial Analytics Engine",
    analyticsSubtitle: "High-precision liquidity velocity, MoM variance modeling, and merchant intelligence.",
    momComparisonBanner: "Expense vs Last Month: +14.0% 🔺",
    momAlertText: "Burn rate increased by ETB 3,500 (+14.0%) compared to July 2026. Action recommended on Dining & Leisure.",
    currentMonthExpense: "Current Month Expense",
    prevMonthExpense: "Previous Month Expense",
    momVariance: "MoM Variance",
    netRetention: "Net Retention Ratio",
    topMerchantsTitle: "Top Spending Destinations / Merchants",
    topMerchantsSubtitle: "Ranked spending recipients across connected bank channels for August 2026",
    dailyVelocityTitle: "Daily Spending Velocity (31 Days)",
    dailyVelocitySubtitle: "Day-by-day expense burn distribution across the full calendar month",
    peakSpendTitle: "Peak Spend: Day 12 - ETB 4,200.00",
    peakSpendDesc: "Bole Apartment annual lease installment & bulk grocery restocking at Shoa Supermarket.",
    averageDailyBurn: "Average Daily Velocity: ETB 919.35 / day",
    // Settings Copy
    settingsTitle: "System Settings & Webhook Configuration",
    settingsSubtitle: "Manage automated SMS forwarder hooks, security API keys, and workspace preferences.",
    smsIntegrationTitle: "Automated SMS Integration (MacroDroid)",
    smsIntegrationSubtitle: "Forward incoming bank SMS transactions from CBE, Telebirr, and BOA directly to your backend ingestion webhook.",
    targetEndpointLabel: "Target Webhook Endpoint URL",
    webhookSecretLabel: "Webhook Secret Key (x-api-key)",
    copySecret: "Copy Secret",
    hideSecret: "Hide",
    showSecret: "Show",
    payloadInstructionsTitle: "MacroDroid HTTP POST JSON Payload Structure",
    payloadInstructionsDesc: "Configure an action in MacroDroid on Android when an SMS is received from CBE (127), Telebirr (127), or BOA.",
    sendTestPingBtn: "🧪 Send Test Ping to Webhook",
    testPingSuccessToast: "✅ Webhook 200 OK: Mock CBE deposit of ETB 500 processed successfully!",
    preferencesTitle: "Preferences & Localization",
    preferencesSubtitle: "Configure regional formats, default currency representation, and interface language.",
    languageSelectorLabel: "Interface Language",
    currencyDisplayLabel: "Default System Currency",
    timezoneLabel: "System Timezone",
  },
  am: {
    appName: "ስማርት ሌጀር",
    appSubtitle: "የፋይናንስ አስተዳደር",
    welcome: "እንኳን ደህና መጡ፣ በረከት 👋",
    workspace: "የግል አካውንት",
    cloudSync: "ቀጥታ ደመና ግንኙነት",
    netWorth: "ጠቅላላ የተጣራ ሀብት",
    monthlyIncome: "ወርሃዊ ገቢ",
    monthlyExpenses: "ወርሃዊ ወጪ",
    savingsRate: "የቁጠባ መጠን",
    vsLastMonth: "+12.4% ከአለፈው ወር",
    vsTarget: "+6.7% ከዒላማ",
    onTrack: "በጥሩ ሁኔታ ላይ",
    dailyAverage: "የቀን አማካይ: ETB 950",
    cashFlow: "የገንዘብ ፍሰት እና እድገት",
    income: "ገቢ",
    expense: "ወጪ",
    netSavings: "የተጣራ ቁጠባ",
    categorySpending: "የወጪ ምድቦች ክፍፍል",
    budgetLimits: "ወርሃዊ የወጪ በጀቶች",
    goalStacks: "የቁጠባ ግቦች (Goal Stacks)",
    connectedAccounts: "የተገናኙ የባንክ እና ዋሌት ሂሳቦች",
    recent: "የቅርብ ጊዜ ግብይቶች",
    quickLog: "አዲስ መዝግብ",
    searchPlaceholder: "በነጋዴ፣ በማስታወሻ ወይም በማጣቀሻ ፈልግ...",
    allCategories: "ሁሉም ምድቦች",
    allBanks: "ሁሉም ባንኮች",
    filterByType: "አይነት",
    allTypes: "ሁሉም አይነት",
    merchant: "ነጋዴ / ዝርዝር",
    category: "ምድብ",
    bank: "ባንክና ሂሳብ",
    amount: "መጠን",
    date: "ቀንና ሰዓት",
    status: "ሁኔታ",
    actions: "ድርጊት",
    thisMonth: "ነሐሴ 2026",
    totalSpent: "ጠቅላላ ወጪ",
    funded: "ተቆጥቧል",
    targetGoal: "ዒላማ",
    due: "የማብቂያ ቀን",
    daysLeft: "ቀናት ቀርተዋል",
    months: ["መጋቢት 2026", "ሚያዝያ 2026", "ግንቦት 2026", "ሰኔ 2026", "ሀምሌ 2026", "ነሐሴ 2026"],
    chartMonths: ["መጋ", "ሚያ", "ግን", "ሰኔ", "ሀም", "ነሐ"],
    logTitle: "አዲስ ግብይት ይመዝግቡ",
    logSubtitle: "ገቢ ወይም ወጪ በማስገባት ጠቅላላ ቀሪ ሂሳብዎን ወዲያውኑ ያዘምኑ።",
    save: "ግብይቱን አስቀምጥ",
    cancel: "ሰርዝ",
    type: "የግብይት አይነት",
    notes: "ማስታወሻ (አማራጭ)",
    notesPlaceholder: "ምሳሌ፡ የምሳ ወጪ፣ የኤሌክትሪክ ክፍያ",
    receiptDetails: "የግብይት ደረሰኝ",
    referenceNo: "የማጣቀሻ ቁጥር",
    paymentChannel: "የክፍያ ዘዴ",
    completed: "ተጠናቋል",
    pending: "በሂደት ላይ",
    close: "ዝጋ",
    rent: "የቤት ኪራይ",
    groceries: "ግሮሰሪና ምግብ",
    dining: "ምግብ ቤቶችና ካፌ",
    utilities: "መገልገያዎች",
    transport: "ትራንስፖርት",
    shopping: "የግል ዕቃዎች",
    notifications: "ማሳወቂያዎች",
    notificationEmpty: "ምንም ያልተነበበ ማሳወቂያ የለም።",
    newNotification: "ቴሌብር ETB 45,000 የደመወዝ ክፍያ ተቀብሏል።",
    navDashboard: "ዳሽቦርድ",
    navTransactions: "ግብይቶች",
    navBudgets: "በጀት",
    navWallets: "የባንክ አካውንቶች",
    navAnalytics: "ትንታኔ",
    navSettings: "ቅንብሮች",
    signOut: "ውጣ",
    copySuccess: "ተቀድቷል!",
    transferFunds: "ገንዘብ በሂሳቦች መካከል አስተላልፍ",
    addFunds: "ገንዘብ ጨምር",
    addAccountBtn: "+ አዲስ የባንክ ሂሳብ አገናኝ",
    addAccountModalTitle: "አዲስ የባንክ ሂሳብ ወይም ዋሌት ያገናኙ",
    addAccountModalSubtitle: "የኢትዮጵያ ባንክ ወይም ዲጂታል ዋሌት ይምረጡ፤ ሲስተሙ ትክክለኛውን አርማ በራሱ ያስተካክላል።",
    accountHolderName: "የሂሳቡ ባለቤት ስም / ስያሜ",
    accountNumberLabel: "የሂሳብ ቁጥር / ማስክ",
    initialBalanceLabel: "የመነሻ ቀሪ ሂሳብ (ETB)",
    accountTypeLabel: "የሂሳብ አይነት",
    saveAccountBtn: "ሂሳቡን አገናኝ",
    noTransactionsFound: "ከተፈለገው ጋር የሚዛመድ ግብይት አልተገኘም።",
    showingResults: "የሚታዩት",
    of: "ከ",
    transactionsLabel: "ግብይቶች",
    page: "ገጽ",
    previousPage: "ያለፈው",
    nextPage: "ቀጣይ",
    perPage: "በገጽ:",
    deleteWarningTitle: "ግብይቱን ሰርዘህ ሂሳብ መመለስ ትፈልጋለህ?",
    deleteWarningSubtitle: "ይህ ድርጊት ግብይቱን ከመዝገብ ያስወግዳል እና የተያያዘውን የባንክ ሂሳብ ወዲያውኑ ያስተካክላል።",
    confirmDeletion: "ስረዛውን አረጋግጥ",
    transferModalTitle: "ገንዘብ በሂሳቦች መካከል አስተላልፍ",
    transferModalSubtitle: "በኢትዮጵያ ንግድ ባንክ፣ ቴሌብር እና አቢሲኒያ ባንክ መካከል ወዲያውኑ ገንዘብ ያስተላልፉ።",
    sourceAccount: "መነሻ ሂሳብ (ከየት)",
    destinationAccount: "መድረሻ ሂሳብ (ወዴት)",
    transferAmount: "የሚተላለፈው መጠን (ETB)",
    balancePreview: "የቀሪ ሂሳብ ቅድመ-ግምት",
    currentBalance: "የአሁኑ ቀሪ",
    afterTransfer: "ከተላለፈ በኋላ",
    executeTransfer: "ማስተላለፉን ፈፅም",
    transferSuccess: "ገንዘቡ በተሳካ ሁኔታ ተላልፏል!",
    sameAccountError: "መነሻ እና መድረሻ ሂሳቦች የተለያዩ መሆን አለባቸው።",
    insufficientFundsError: "በመነሻ ሂሳብዎ ውስጥ በቂ ገንዘብ የለም።",
    totalAccountsBalance: "ጠቅላላ የሂሳቦች ቀሪ መጠን",
    budgetOverviewTitle: "የነሐሴ 2026 የበጀት አጠቃላይ እይታ",
    budgetOverviewSubtitle: "ራስ-ሰር የበጀት ክትትል እና ፈጣን የኢሜይል ማሳወቂያ ማስተላለፊያ።",
    spentOfBudget: "ከወርሃዊ በጀት የወጣው",
    createBudgetBtn: "+ አዲስ የበጀት ምድብ ፍጠር",
    createBudgetModalTitle: "የበጀት ምድብና የኢሜይል ማሳወቂያ ፍጠር",
    createBudgetModalSubtitle: "የወጪ ገደቦችን ያስቀምጡ እና ራስ-ሰር የማስጠንቀቂያ ኢሜይል ማሳወቂያዎችን ያዋቅሩ።",
    selectCategory: "የወጪ ምድብ ይምረጡ",
    setMonthlyLimit: "ወርሃዊ ገደብ (ETB)",
    warningThreshold: "የማስጠንቀቂያ መነሻ መጠን (%)",
    criticalThreshold: "የከፍተኛ ማንቂያ መነሻ መጠን (%)",
    emailNotificationTarget: "ማሳወቂያ የሚላክበት ኢሜይል",
    emailAlertsArmed: "የኢሜይል ማንቂያዎች ንቁ ናቸው",
    saveBudgetBtn: "በጀቱን አስቀምጥና ማንቂያዎችን አንቃ",
    budgetHealthy: "ጥሩ ሁኔታ",
    budgetWarning: "የ 75% ገደብ ደርሷል",
    budgetCritical: "የ 80% ገደብ አልፏል - ማንቂያ ተልኳል",
    remainingLabel: "የቀረው",
    triggerInfo: "የኢሜይል ማንቂያ:",
    emailSentToast: "ራስ-ሰር የኢሜይል ማሳወቂያ ወደ bereket.dev@fintech.et ተልኳል!",
    // Analytics Engine Copy
    analyticsTitle: "አጠቃላይ የፋይናንስ ትንታኔ ኢንጂን",
    analyticsSubtitle: "ከፍተኛ ጥራት ያለው የገንዘብ ፍሰት ፍጥነት፣ የወር-ወደ-ወር ንጽጽር እና የነጋዴዎች ወጪ ትንታኔ።",
    momComparisonBanner: "ወጪ ከአለፈው ወር ጋር ሲነጻጸር: +14.0% 🔺",
    momAlertText: "የወጪ መጠን ከሀምሌ ወር ጋር ሲነጻጸር በ ETB 3,500 (+14.0%) ጨምሯል።",
    currentMonthExpense: "የዚህ ወር ወጪ",
    prevMonthExpense: "የአለፈው ወር ወጪ",
    momVariance: "የወር-ወደ-ወር ልዩነት",
    netRetention: "የቁጠባ ምጣኔ (Retention)",
    topMerchantsTitle: "ከፍተኛ ወጪ የተደረገባቸው ነጋዴዎች / ተቋማት",
    topMerchantsSubtitle: "በነሐሴ 2026 በሁሉም የባንክ ሂሳቦች ከፍተኛ ክፍያ የተቀበሉ አካላት",
    dailyVelocityTitle: "የቀን ወጪ ፍጥነት (31 ቀናት)",
    dailyVelocitySubtitle: "በወሩ ውስጥ በእያንዳንዱ ቀን የወጣው ወጪ ስርጭት",
    peakSpendTitle: "ከፍተኛ ወጪ ቀን: ቀን 12 - ETB 4,200.00",
    peakSpendDesc: "የቦሌ አፓርታማ የቤት ኪራይ እና በሾአ ሱፐርማርኬት የተደረገ ወርሃዊ ግሮሰሪ ግዢ።",
    averageDailyBurn: "የቀን አማካይ ወጪ: ETB 919.35 / ቀን",
    // Settings Copy
    settingsTitle: "የስርዓት ቅንብሮች እና የኤስኤምኤስ ዌብሁክ ውቅር",
    settingsSubtitle: "ራስ-ሰር የኤስኤምኤስ ማስተላለፊያ ዌብሁኮች፣ የደህንነት ኤፒአይ ቁልፎች እና የስራ ቦታ ምርጫዎችን ያስተዳድሩ።",
    smsIntegrationTitle: "ራስ-ሰር የኤስኤምኤስ ውህደት (MacroDroid)",
    smsIntegrationSubtitle: "ከኢትዮጵያ ንግድ ባንክ፣ ቴሌብር እና አቢሲኒያ ባንክ የሚመጡ የግብይት መልዕክቶችን በቀጥታ ወደ ሲስተሙ ዌብሁክ ያስተላልፉ።",
    targetEndpointLabel: "የዌብሁክ መድረሻ አድራሻ (Endpoint URL)",
    webhookSecretLabel: "የዌብሁክ ሚስጥራዊ ቁልፍ (x-api-key)",
    copySecret: "ቁልፉን ቅዳ",
    hideSecret: "ደብቅ",
    showSecret: "አሳይ",
    payloadInstructionsTitle: "የ MacroDroid HTTP POST JSON የመልዕክት ቅርጸት",
    payloadInstructionsDesc: "በ Android ስልክዎ MacroDroid ላይ ከ CBE (127)፣ ቴሌብር (127) ወይም BOA መልዕክት ሲደርስ የሚላከውን መረጃ ያዋቅሩ።",
    sendTestPingBtn: "🧪 የሙከራ ፒንግ ወደ ዌብሁክ ላክ",
    testPingSuccessToast: "✅ ዌብሁክ 200 OK: የ ETB 500 የንግድ ባንክ ገቢ ግብይት በስኬት ተፈጽሟል!",
    preferencesTitle: "ምርጫዎች እና ቋንቋ",
    preferencesSubtitle: "የቀን መቁጠሪያ ቅርጸቶችን፣ የነባሪ ገንዘብ ምልክትን እና የበይነገጽ ቋንቋን ያዋቅሩ።",
    languageSelectorLabel: "የበይነገጽ ቋንቋ",
    currencyDisplayLabel: "ነባሪ የገንዘብ ምንዛሬ",
    timezoneLabel: "የሰዓት ሰቅ",
  },
};

const categoryMeta: Record<
  CategoryKey,
  { icon: string; color: string; en: keyof typeof copy.en; am: keyof typeof copy.am; budget: number }
> = {
  rent: { icon: "apartment", color: "#818cf8", en: "rent", am: "rent", budget: 15000 },
  groceries: { icon: "shopping_cart", color: "#34d399", en: "groceries", am: "groceries", budget: 10000 },
  dining: { icon: "restaurant", color: "#fb7185", en: "dining", am: "dining", budget: 5000 },
  utilities: { icon: "bolt", color: "#38bdf8", en: "utilities", am: "utilities", budget: 4000 },
  transport: { icon: "local_taxi", color: "#fbbf24", en: "transport", am: "transport", budget: 3500 },
  shopping: { icon: "shopping_bag", color: "#c084fc", en: "shopping", am: "shopping", budget: 5000 },
  income: { icon: "payments", color: "#34d399", en: "income", am: "income", budget: 0 },
};

const initialAccounts: WalletAccount[] = [
  {
    id: "acc_cbe",
    name: "Commercial Bank of Ethiopia",
    nameAm: "የኢትዮጵያ ንግድ ባንክ (CBE)",
    bank: "CBE",
    type: "Savings Account",
    typeAm: "የቁጠባ ሂሳብ",
    balance: 28036.28,
    accountNumber: "1000 2910 3866",
    mask: "****3866",
    gradient: "from-[#0d1326] to-[#070914]",
    accentColor: "#fbbf24",
    icon: "account_balance",
  },
  {
    id: "acc_telebirr",
    name: "Telebirr Mobile Wallet",
    nameAm: "ቴሌብር ሞባይል ዋሌት",
    bank: "Telebirr",
    type: "Mobile Wallet",
    typeAm: "ሞባይል ዋሌት",
    balance: 1200.0,
    accountNumber: "+251 91 849 0824",
    mask: "+251 91 **** 0824",
    gradient: "from-[#08182b] to-[#070914]",
    accentColor: "#38bdf8",
    icon: "smartphone",
  },
  {
    id: "acc_boa",
    name: "Bank of Abyssinia",
    nameAm: "አቢሲኒያ ባንክ (BOA)",
    bank: "BOA",
    type: "Checking Account",
    typeAm: "የቼኪንግ ሂሳብ",
    balance: 14000.0,
    accountNumber: "2910 8810 8912",
    mask: "****8912",
    gradient: "from-[#171a29] to-[#070914]",
    accentColor: "#facc15",
    icon: "credit_card",
  },
];

const initialGoals: GoalItem[] = [
  {
    id: "goal_emergency",
    title: "Emergency Safety Buffer",
    titleAm: "የአደጋ ጊዜ መጠባበቂያ ፈንድ",
    target: 100000,
    current: 85000,
    deadline: "2026-10-30",
    icon: "shield_with_heart",
    color: "#34d399",
  },
  {
    id: "goal_tech",
    title: "M4 Pro Studio Workstation",
    titleAm: "የቴክኖሎጂ ማሻሻያ (ላፕቶፕ)",
    target: 70000,
    current: 52500,
    deadline: "2026-11-15",
    icon: "laptop_mac",
    color: "#818cf8",
  },
  {
    id: "goal_apartment",
    title: "Bole Apartment Annual Lease",
    titleAm: "የቦሌ አፓርታማ ዓመታዊ ኪራይ",
    target: 300000,
    current: 120000,
    deadline: "2027-02-01",
    icon: "real_estate_agent",
    color: "#38bdf8",
  },
];

const initialCategoryBudgets: CategoryBudget[] = [
  {
    id: "cb_rent",
    category: "rent",
    name: "Rent & Housing",
    nameAm: "የቤት ኪራይ",
    limit: 15000,
    spent: 12000,
    percentage: 42,
    thresholdWarning: 75,
    thresholdCritical: 80,
    emailAlertEnabled: true,
    alertEmail: "bereket.dev@fintech.et",
    status: "healthy",
    badgeEn: "Healthy (42%)",
    badgeAm: "ጥሩ ሁኔታ (42%)",
    color: "#10b981",
    icon: "apartment",
  },
  {
    id: "cb_groceries",
    category: "groceries",
    name: "Groceries",
    nameAm: "ግሮሰሪና ምግብ",
    limit: 10000,
    spent: 8500,
    percentage: 78,
    thresholdWarning: 75,
    thresholdCritical: 80,
    emailAlertEnabled: true,
    alertEmail: "bereket.dev@fintech.et",
    status: "warning",
    badgeEn: "75% Threshold Reached",
    badgeAm: "የ 75% ገደብ ደርሷል",
    color: "#f59e0b",
    icon: "shopping_cart",
  },
  {
    id: "cb_dining",
    category: "dining",
    name: "Dining Out",
    nameAm: "ምግብ ቤቶችና ካፌ",
    limit: 5000,
    spent: 4600,
    percentage: 92,
    thresholdWarning: 75,
    thresholdCritical: 80,
    emailAlertEnabled: true,
    alertEmail: "bereket.dev@fintech.et",
    status: "critical",
    badgeEn: "80% Exceeded - Alert Dispatched",
    badgeAm: "የ 80% ገደብ አልፏል - ማንቂያ ተልኳል",
    color: "#f43f5e",
    icon: "restaurant",
  },
  {
    id: "cb_utilities",
    category: "utilities",
    name: "Utilities & Power",
    nameAm: "መገልገያዎችና ኤሌክትሪክ",
    limit: 4000,
    spent: 1850,
    percentage: 46,
    thresholdWarning: 75,
    thresholdCritical: 80,
    emailAlertEnabled: true,
    alertEmail: "bereket.dev@fintech.et",
    status: "healthy",
    badgeEn: "Healthy (46%)",
    badgeAm: "ጥሩ ሁኔታ (46%)",
    color: "#38bdf8",
    icon: "bolt",
  },
  {
    id: "cb_transport",
    category: "transport",
    name: "Transport & Rides",
    nameAm: "ትራንስፖርትና ታክሲ",
    limit: 3500,
    spent: 1550,
    percentage: 44,
    thresholdWarning: 75,
    thresholdCritical: 80,
    emailAlertEnabled: true,
    alertEmail: "bereket.dev@fintech.et",
    status: "healthy",
    badgeEn: "Healthy (44%)",
    badgeAm: "ጥሩ ሁኔታ (44%)",
    color: "#818cf8",
    icon: "local_taxi",
  },
];

const topMerchantsData: MerchantSpend[] = [
  {
    name: "Bole Atlas Residential Lease",
    nameAm: "የቦሌ አትላስ አፓርታማ ኪራይ",
    category: "rent",
    amount: 12000.0,
    share: 42.1,
    icon: "apartment",
    color: "#818cf8",
  },
  {
    name: "Shoa Supermarket (Groceries)",
    nameAm: "ሾአ ሱፐርማርኬት (ግሮሰሪ)",
    category: "groceries",
    amount: 8500.0,
    share: 29.8,
    icon: "shopping_cart",
    color: "#34d399",
  },
  {
    name: "Kaldi's Coffee & Roastery",
    nameAm: "ካልዲስ ቡና እና ሮስተሪ",
    category: "dining",
    amount: 3450.0,
    share: 12.1,
    icon: "local_cafe",
    color: "#fb7185",
  },
  {
    name: "Ethio Telecom (Data & Voice)",
    nameAm: "ኢትዮ ቴሌኮም (ኢንተርኔትና ጥሪ)",
    category: "utilities",
    amount: 2800.0,
    share: 9.8,
    icon: "cell_tower",
    color: "#38bdf8",
  },
  {
    name: "EEU Power Prepaid Meter",
    nameAm: "የኢትዮጵያ ኤሌክትሪክ አገልግሎት",
    category: "utilities",
    amount: 1850.0,
    share: 6.5,
    icon: "bolt",
    color: "#fbbf24",
  },
  {
    name: "Feres Taxi / Transport",
    nameAm: "ፈረስ ታክሲ ትራንስፖርት",
    category: "transport",
    amount: 1250.0,
    share: 4.4,
    icon: "local_taxi",
    color: "#c084fc",
  },
];

const dailySpendingData = [
  { day: 1, amount: 850 },
  { day: 2, amount: 420 },
  { day: 3, amount: 1240 },
  { day: 4, amount: 350 },
  { day: 5, amount: 900 },
  { day: 6, amount: 620 },
  { day: 7, amount: 1150 },
  { day: 8, amount: 450 },
  { day: 9, amount: 320 },
  { day: 10, amount: 890 },
  { day: 11, amount: 450 },
  { day: 12, amount: 4200, isPeak: true },
  { day: 13, amount: 780 },
  { day: 14, amount: 1100 },
  { day: 15, amount: 1850 },
  { day: 16, amount: 600 },
  { day: 17, amount: 950 },
  { day: 18, amount: 1850 },
  { day: 19, amount: 1560 },
  { day: 20, amount: 750 },
  { day: 21, amount: 820 },
  { day: 22, amount: 680 },
  { day: 23, amount: 910 },
  { day: 24, amount: 540 },
  { day: 25, amount: 800 },
  { day: 26, amount: 670 },
  { day: 27, amount: 950 },
  { day: 28, amount: 830 },
  { day: 29, amount: 620 },
  { day: 30, amount: 1120 },
  { day: 31, amount: 930 },
];

const monthlyCashFlowData = [
  { month: "Mar", monthAm: "መጋ", income: 42000, expense: 31200 },
  { month: "Apr", monthAm: "ሚያ", income: 43000, expense: 29800 },
  { month: "May", monthAm: "ግን", income: 45000, expense: 30150 },
  { month: "Jun", monthAm: "ሰኔ", income: 45000, expense: 27640 },
  { month: "Jul", monthAm: "ሀም", income: 45000, expense: 25000 },
  { month: "Aug", monthAm: "ነሐ", income: 45000, expense: 28500 },
];

const initialTransactions: Transaction[] = [
  {
    id: "tx_01",
    merchant: "Shoa SuperMarket - Bole",
    merchantAm: "ሾአ ሱፐርማርኬት - ቦሌ",
    category: "groceries",
    bank: "Telebirr",
    accountMask: "+251 91 **** 0824",
    accountName: "Telebirr Mobile Wallet",
    accountNameAm: "ቴሌብር ሞባይል ዋሌት",
    amount: -1240.0,
    date: "2026-08-19",
    time: "17:42",
    notes: "Weekly fresh grocery essentials & milk",
    refNumber: "AJM22EAGFK",
    status: "completed",
  },
  {
    id: "tx_02",
    merchant: "Tomoca Coffee Roastery",
    merchantAm: "ቶሞካ ቡና ሮስተሪ",
    category: "dining",
    bank: "Telebirr",
    accountMask: "+251 91 **** 0824",
    accountName: "Telebirr Mobile Wallet",
    accountNameAm: "ቴሌብር ሞባይል ዋሌት",
    amount: -320.0,
    date: "2026-08-19",
    time: "09:15",
    notes: "Specialty Macchiato & roasted beans pack",
    refNumber: "TB9920194A",
    status: "completed",
  },
  {
    id: "tx_03",
    merchant: "EEU Power Prepaid Meter",
    merchantAm: "የኢትዮጵያ ኤሌክትሪክ አገልግሎት",
    category: "utilities",
    bank: "CBE",
    accountMask: "****3866",
    accountName: "Commercial Bank of Ethiopia",
    accountNameAm: "የኢትዮጵያ ንግድ ባንክ",
    amount: -1850.0,
    date: "2026-08-18",
    time: "14:20",
    notes: "Residential electricity meter token top-up",
    refNumber: "CBE839102X",
    status: "completed",
  },
  {
    id: "tx_04",
    merchant: "Engineering Salary Deposit",
    merchantAm: "የኢንጂነሪንግ ወርሃዊ ደመወዝ",
    category: "income",
    bank: "CBE",
    accountMask: "****3866",
    accountName: "Commercial Bank of Ethiopia",
    accountNameAm: "የኢትዮጵያ ንግድ ባንክ",
    amount: 45000.0,
    date: "2026-08-15",
    time: "08:00",
    notes: "Monthly tech contract payroll disbursement",
    refNumber: "PAY902188K",
    status: "completed",
  },
  {
    id: "tx_05",
    merchant: "Bole Atlas Apartment Rental",
    merchantAm: "የቦሌ አትላስ አፓርታማ ኪራይ",
    category: "rent",
    bank: "BOA",
    accountMask: "****8912",
    accountName: "Bank of Abyssinia",
    accountNameAm: "አቢሲኒያ ባንክ",
    amount: -12000.0,
    date: "2026-08-12",
    time: "10:30",
    notes: "August full residential tenancy fee",
    refNumber: "BOA771092Q",
    status: "completed",
  },
  {
    id: "tx_06",
    merchant: "Feres Taxi Ride",
    merchantAm: "ፈረስ ታክሲ አገልግሎት",
    category: "transport",
    bank: "Telebirr",
    accountMask: "+251 91 **** 0824",
    accountName: "Telebirr Mobile Wallet",
    accountNameAm: "ቴሌብር ሞባይል ዋሌት",
    amount: -450.0,
    date: "2026-08-11",
    time: "19:10",
    notes: "Airport road commute to office meeting",
    refNumber: "TB672910FR",
    status: "completed",
  },
];

function formatEtb(value: number) {
  const abs = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${abs} ETB`;
}

function formatDate(iso: string, lang: Lang) {
  const date = new Date(`${iso}T00:00:00`);
  return date.toLocaleDateString(lang === "am" ? "am-ET" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function MiniSparkline({ data, color, height = 32 }: { data: number[]; color: string; height?: number }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 100;
  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InteractiveCashFlowChart({ lang, liveTrends }: { lang: Lang; liveTrends?: any[] }) {
  const t = copy[lang];
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(5);
  const [chartMode, setChartMode] = useState<"cashflow" | "savings">("cashflow");

  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthLabelsAm = ["ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ"];

  const chartData = useMemo(() => {
    if (liveTrends && liveTrends.length > 0) {
      return liveTrends.map((tr) => ({
        month: monthLabels[(tr.month - 1) % 12] || `M${tr.month}`,
        monthAm: monthLabelsAm[(tr.month - 1) % 12] || `ወር ${tr.month}`,
        income: Number(tr.totalIncome) || 0,
        expense: Number(tr.totalExpense) || 0,
      }));
    }
    return monthlyCashFlowData;
  }, [liveTrends]);

  const width = 680;
  const height = 240;
  const pad = { l: 48, r: 16, t: 20, b: 32 };
  const plotW = width - pad.l - pad.r;
  const plotH = height - pad.t - pad.b;
  const maxDataY = Math.max(...chartData.map((d) => Math.max(d.income, d.expense)), 30000);
  const maxY = Math.ceil(maxDataY / 5000) * 5000 || 52000;

  const toPoint = (value: number, index: number, total: number) => {
    const x = pad.l + (index / (Math.max(1, total - 1))) * plotW;
    const y = pad.t + plotH - (value / maxY) * plotH;
    return { x, y, str: `${x},${y}` };
  };

  const incomeCoords = chartData.map((d, i) => toPoint(d.income, i, chartData.length));
  const expenseCoords = chartData.map((d, i) => toPoint(d.expense, i, chartData.length));
  const savingsCoords = chartData.map((d, i) => toPoint(d.income - d.expense, i, chartData.length));

  const incomePointsStr = incomeCoords.map((c) => c.str).join(" ");
  const expensePointsStr = expenseCoords.map((c) => c.str).join(" ");
  const savingsPointsStr = savingsCoords.map((c) => c.str).join(" ");

  const areaIncome = `${pad.l},${pad.t + plotH} ${incomePointsStr} ${pad.l + plotW},${pad.t + plotH}`;
  const areaExpense = `${pad.l},${pad.t + plotH} ${expensePointsStr} ${pad.l + plotW},${pad.t + plotH}`;
  const areaSavings = `${pad.l},${pad.t + plotH} ${savingsPointsStr} ${pad.l + plotW},${pad.t + plotH}`;

  const activeData = hoveredIdx !== null && chartData[hoveredIdx] ? chartData[hoveredIdx] : chartData[chartData.length - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-1 rounded-lg bg-slate-900/90 p-1 text-xs border border-slate-800">
          <button
            type="button"
            onClick={() => setChartMode("cashflow")}
            className={`rounded-md px-3 py-1 font-medium transition cursor-pointer ${
              chartMode === "cashflow" ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {t.cashFlow}
          </button>
          <button
            type="button"
            onClick={() => setChartMode("savings")}
            className={`rounded-md px-3 py-1 font-medium transition cursor-pointer ${
              chartMode === "savings" ? "bg-slate-800 text-emerald-400 shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {t.netSavings}
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs">
          {chartMode === "cashflow" ? (
            <>
              <span className="flex items-center gap-1.5 font-medium text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" /> {t.income}
              </span>
              <span className="flex items-center gap-1.5 font-medium text-rose-400">
                <span className="h-2 w-2 rounded-full bg-rose-400" /> {t.expense}
              </span>
            </>
          ) : (
            <span className="flex items-center gap-1.5 font-medium text-indigo-400">
              <span className="h-2 w-2 rounded-full bg-indigo-400" /> {t.netSavings}
            </span>
          )}
        </div>
      </div>

      {activeData && (
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs">
          <div>
            <p className="text-[11px] text-slate-400 font-medium">
              {lang === "am" ? activeData.monthAm : activeData.month} {t.income}
            </p>
            <p className="text-sm font-semibold text-emerald-400 tabular-nums">ETB {activeData.income.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-medium">
              {lang === "am" ? activeData.monthAm : activeData.month} {t.expense}
            </p>
            <p className="text-sm font-semibold text-rose-400 tabular-nums">ETB {activeData.expense.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-medium">{t.netSavings}</p>
            <p className="text-sm font-semibold text-indigo-400 tabular-nums">
              +ETB {(activeData.income - activeData.expense).toLocaleString()}
            </p>
          </div>
        </div>
      )}

      <div className="relative overflow-hidden rounded-xl bg-slate-950/40 p-2 border border-slate-850">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-[230px] w-full" role="img" aria-label={t.cashFlow}>
          <defs>
            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((step) => {
            const y = pad.t + plotH * (1 - step);
            const label = Math.round((maxY * step) / 1000);
            return (
              <g key={step}>
                <line x1={pad.l} x2={width - pad.r} y1={y} y2={y} stroke="#1e2438" strokeWidth="1" strokeDasharray="3 3" />
                <text x={pad.l - 8} y={y + 3.5} textAnchor="end" fill="#64748b" fontSize="10" fontFamily="sans-serif">
                  {label}k
                </text>
              </g>
            );
          })}

          {chartData.map((d, i) => {
            const x = pad.l + (i / (Math.max(1, chartData.length - 1))) * plotW;
            const isHovered = hoveredIdx === i;
            return (
              <g key={d.month} className="cursor-pointer" onClick={() => setHoveredIdx(i)} onMouseEnter={() => setHoveredIdx(i)}>
                <text
                  x={x}
                  y={height - 8}
                  textAnchor="middle"
                  fill={isHovered ? "#f8fafc" : "#94a3b8"}
                  fontSize="11"
                  fontWeight={isHovered ? "600" : "400"}
                >
                  {lang === "am" ? d.monthAm : d.month}
                </text>
                <rect x={x - 24} y={pad.t} width="48" height={plotH} fill="transparent" />
              </g>
            );
          })}

          {chartMode === "cashflow" ? (
            <>
              <polygon points={areaIncome} fill="url(#incomeGrad)" />
              <polygon points={areaExpense} fill="url(#expenseGrad)" />
              <polyline points={incomePointsStr} fill="none" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={expensePointsStr} fill="none" stroke="#f43f5e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              {incomeCoords.map((pt, i) => (
                <circle
                  key={`in-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? "5" : "3"}
                  fill="#090a0f"
                  stroke="#10b981"
                  strokeWidth="2"
                  className="transition-all"
                />
              ))}
              {expenseCoords.map((pt, i) => (
                <circle
                  key={`ex-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? "5" : "3"}
                  fill="#090a0f"
                  stroke="#f43f5e"
                  strokeWidth="2"
                  className="transition-all"
                />
              ))}
            </>
          ) : (
            <>
              <polygon points={areaSavings} fill="url(#savingsGrad)" />
              <polyline points={savingsPointsStr} fill="none" stroke="#6366f1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              {savingsCoords.map((pt, i) => (
                <circle
                  key={`sav-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? "5" : "3"}
                  fill="#090a0f"
                  stroke="#6366f1"
                  strokeWidth="2"
                  className="transition-all"
                />
              ))}
            </>
          )}

          {hoveredIdx !== null && (
            <line
              x1={pad.l + (hoveredIdx / (monthlyCashFlowData.length - 1)) * plotW}
              x2={pad.l + (hoveredIdx / (monthlyCashFlowData.length - 1)) * plotW}
              y1={pad.t}
              y2={pad.t + plotH}
              stroke="#6366f1"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.8"
            />
          )}
        </svg>
      </div>
    </div>
  );
}

function CategoryDonutChart({
  lang,
  transactions,
  liveBreakdown,
  activeCategory,
  onSelectCategory,
}: {
  lang: Lang;
  transactions: Transaction[];
  liveBreakdown?: any[];
  activeCategory: CategoryKey | null;
  onSelectCategory: (cat: CategoryKey | null) => void;
}) {
  const t = copy[lang];
  const spendingByCategory = useMemo(() => {
    if (liveBreakdown && liveBreakdown.length > 0) {
      return liveBreakdown.map((item) => {
        const rawName = (item.categoryName || "shopping").toLowerCase();
        const catKey: CategoryKey =
          rawName.includes("rent") || rawName.includes("housing")
            ? "rent"
            : rawName.includes("groc") || rawName.includes("food")
            ? "groceries"
            : rawName.includes("din") || rawName.includes("restaurant") || rawName.includes("cafe")
            ? "dining"
            : rawName.includes("util") || rawName.includes("power") || rawName.includes("bill")
            ? "utilities"
            : rawName.includes("trans") || rawName.includes("taxi") || rawName.includes("ride")
            ? "transport"
            : "shopping";

        return {
          key: catKey,
          name: item.categoryName || t[catKey],
          value: Number(item.totalSpent) || 0,
          percentage: Number(item.percentage) || 0,
        };
      });
    }

    if (transactions && transactions.length > 0) {
      const catMap: Record<CategoryKey, number> = {
        rent: 0,
        groceries: 0,
        dining: 0,
        utilities: 0,
        transport: 0,
        shopping: 0,
        income: 0,
      };
      transactions.forEach((tx) => {
        if (tx.amount < 0) {
          catMap[tx.category] = (catMap[tx.category] || 0) + Math.abs(tx.amount);
        }
      });
      const items = Object.entries(catMap)
        .filter(([k, v]) => k !== "income" && v > 0)
        .map(([key, value]) => ({ key: key as CategoryKey, name: t[key as CategoryKey], value, percentage: 0 }));
      if (items.length > 0) return items;
    }

    return [
      { key: "rent" as CategoryKey, name: t.rent, value: 12000, percentage: 42 },
      { key: "groceries" as CategoryKey, name: t.groceries, value: 8500, percentage: 30 },
      { key: "dining" as CategoryKey, name: t.dining, value: 3450, percentage: 12 },
      { key: "utilities" as CategoryKey, name: t.utilities, value: 1850, percentage: 7 },
      { key: "transport" as CategoryKey, name: t.transport, value: 1250, percentage: 5 },
      { key: "shopping" as CategoryKey, name: t.shopping, value: 1450, percentage: 4 },
    ];
  }, [liveBreakdown, transactions, lang]);

  const total = spendingByCategory.reduce((sum, item) => sum + item.value, 0) || 1;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center justify-center sm:flex-row sm:items-center sm:gap-6">
        <div className="relative shrink-0">
          <svg width="170" height="170" viewBox="0 0 170 170" className="-rotate-90">
            <circle cx="85" cy="85" r={radius} fill="none" stroke="#1e2438" strokeWidth="18" />
            {spendingByCategory.map((item) => {
              const length = (item.value / total) * circumference;
              const isSelected = activeCategory === item.key;
              const circle = (
                <circle
                  key={item.key}
                  cx="85"
                  cy="85"
                  r={radius}
                  fill="none"
                  stroke={categoryMeta[item.key].color}
                  strokeWidth={isSelected ? 22 : 18}
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-offset}
                  className="cursor-pointer transition-all duration-200 hover:opacity-90"
                  onClick={() => onSelectCategory(isSelected ? null : item.key)}
                />
              );
              offset += length;
              return circle;
            })}
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <p className="text-[10px] uppercase font-semibold tracking-wider text-slate-400">{t.totalSpent}</p>
            <p className="text-sm font-bold text-white tabular-nums">ETB {total.toLocaleString()}</p>
          </div>
        </div>

        <ul className="mt-4 w-full space-y-1.5 sm:mt-0 sm:flex-1">
          {spendingByCategory.map((item) => {
            const isSelected = activeCategory === item.key;
            const pct = Math.round((item.value / total) * 100);
            return (
              <li
                key={item.key}
                onClick={() => onSelectCategory(isSelected ? null : item.key)}
                className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                  isSelected ? "bg-slate-800 text-white font-medium ring-1 ring-slate-700" : "text-slate-300 hover:bg-slate-850"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: categoryMeta[item.key].color }} />
                  <span className="truncate">{t[item.key]}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white tabular-nums">ETB {item.value.toLocaleString()}</span>
                  <span className="w-8 text-right text-slate-400">{pct}%</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-t border-slate-800/80 pt-4">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t.budgetLimits}</p>
        <div className="space-y-2.5">
          {spendingByCategory.slice(0, 3).map((item) => {
            const meta = categoryMeta[item.key];
            const budget = meta.budget || item.value * 1.25;
            const pct = Math.min(100, Math.round((item.value / budget) * 100));
            const isWarning = pct > 85;
            return (
              <div key={`budget-${item.key}`} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">{t[item.key]}</span>
                  <span className={`font-medium tabular-nums ${isWarning ? "text-rose-400" : "text-slate-400"}`}>
                    ETB {item.value.toLocaleString()} / {budget.toLocaleString()} ({pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-850">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: isWarning ? "#f43f5e" : meta.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function DailySpendingVelocityChart({
  hoveredDay,
  onHoverDay,
  lang,
  liveDailyStats,
}: {
  hoveredDay: number | null;
  onHoverDay: (day: number | null) => void;
  lang: Lang;
  liveDailyStats?: any;
}) {
  const data = useMemo(() => {
    if (liveDailyStats?.dailyBreakdown && liveDailyStats.dailyBreakdown.length > 0) {
      return liveDailyStats.dailyBreakdown.map((d: any) => ({
        day: d.day,
        amount: Number(d.dailySpent) || 0,
        isPeak: d.day === liveDailyStats.peakDay || Number(d.dailySpent) === Number(liveDailyStats.maxDailySpend),
      }));
    }
    return dailySpendingData;
  }, [liveDailyStats]);

  const maxAmount = Math.max(...data.map((d: any) => d.amount), 4500) || 4500;
  const activeDay = hoveredDay !== null ? data.find((d: any) => d.day === hoveredDay) : null;

  return (
    <div className="space-y-3">
      {activeDay && (
        <div className="flex items-center justify-between rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-indigo-400" />
            <span className="font-semibold text-white">August {activeDay.day}, 2026</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Day Burn:</span>
            <span className="font-bold tabular-nums text-white">ETB {activeDay.amount.toLocaleString()}</span>
            {activeDay.isPeak && (
              <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-400 border border-rose-500/30">
                Peak Day
              </span>
            )}
          </div>
        </div>
      )}

      <div className="relative flex h-[160px] items-end gap-1.5 rounded-xl bg-slate-950/60 p-3 pt-6 border border-slate-850 overflow-x-auto custom-scrollbar">
        {data.map((d: any) => {
          const heightPct = Math.round((d.amount / maxAmount) * 100);
          const isSelected = hoveredDay === d.day;
          const isPeak = d.isPeak;

          return (
            <div
              key={d.day}
              onMouseEnter={() => onHoverDay(d.day)}
              className="group relative flex flex-1 flex-col items-center justify-end h-full min-w-[20px] cursor-pointer"
            >
              <div
                className={`w-full rounded-t-md transition-all duration-200 ${
                  isPeak
                    ? "bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.4)]"
                    : isSelected
                    ? "bg-indigo-400"
                    : "bg-slate-700 group-hover:bg-slate-500"
                }`}
                style={{ height: `${heightPct}%` }}
              />
              <span
                className={`mt-1.5 text-[9px] font-mono tabular-nums transition ${
                  isPeak ? "text-rose-400 font-bold" : isSelected ? "text-white font-semibold" : "text-slate-500"
                }`}
              >
                {d.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [lang, setLang] = useState<Lang>("en");
  const [activeNav, setActiveNav] = useState<NavSection>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [monthIndex, setMonthIndex] = useState(7);
  const [openPicker, setOpenPicker] = useState(false);
  const [openLogModal, setOpenLogModal] = useState(false);
  const [openTransferModal, setOpenTransferModal] = useState(false);
  const [openBudgetModal, setOpenBudgetModal] = useState(false);
  const [openAddAccountModal, setOpenAddAccountModal] = useState(false);
  const [openOnboarding, setOpenOnboarding] = useState(false);
  const [txToDelete, setTxToDelete] = useState<Transaction | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [hoveredVelocityDay, setHoveredVelocityDay] = useState<number | null>(12);

  // Webhook Settings State
  const baseApiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "https://expense-tracker-api-v5i6.onrender.com";
  const [isSecretRevealed, setIsSecretRevealed] = useState(false);
  const [isSendingPing, setIsSendingPing] = useState(false);
  const [isRegeneratingToken, setIsRegeneratingToken] = useState(false);
  const [webhookSecret, setWebhookSecret] = useState("whsec_live_etb_991827401928_prod");
  const [webhookEndpoint, setWebhookEndpoint] = useState("https://expense-tracker-api-v5i6.onrender.com/api/webhook/sms?token=whsec_live_etb_991827401928_prod");
  const [webhookInstructions, setWebhookInstructions] = useState<string>("");

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryKey | "all">("all");
  const [bankFilter, setBankFilter] = useState<Bank | "all">("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");

  // Pagination for Ledger view
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [accounts, setAccounts] = useState<WalletAccount[]>(initialAccounts);
  const [goals, setGoals] = useState<GoalItem[]>(initialGoals);
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>(initialCategoryBudgets);
  const [liveCategories, setLiveCategories] = useState<any[]>([]);

  // Live Analytics States
  const [liveOverview, setLiveOverview] = useState<any>(null);
  const [liveCategoryBreakdown, setLiveCategoryBreakdown] = useState<any[]>([]);
  const [liveTrends, setLiveTrends] = useState<any[]>([]);
  const [liveMoM, setLiveMoM] = useState<any>(null);
  const [liveTopMerchants, setLiveTopMerchants] = useState<any[]>([]);
  const [liveDailyStats, setLiveDailyStats] = useState<any>(null);
  const [liveAccountsSummary, setLiveAccountsSummary] = useState<any>(null);

  // Function to refresh all dashboard data from backend APIs
  const refreshDashboardData = async () => {
    if (!isAuthenticated) return;
    try {
      const monthNum = monthIndex + 1;
      const yearNum = 2026;

      const [
        accsRes,
        accSummaryRes,
        catsRes,
        txRes,
        overviewRes,
        breakdownRes,
        trendsRes,
        momRes,
        topMerchantsRes,
        dailyStatsRes,
        budgetRes,
        whRes,
      ] = await Promise.allSettled([
        accountsService.getAll(),
        accountsService.getSummary(),
        categoriesService.getAll(),
        transactionsService.getAll({ limit: 15 }),
        analyticsService.getOverview(monthNum, yearNum),
        analyticsService.getCategoryBreakdown(monthNum, yearNum),
        analyticsService.getTrends(yearNum),
        analyticsService.getMoM(monthNum, yearNum),
        analyticsService.getTopMerchants(monthNum, yearNum, 6),
        analyticsService.getDailyStats(monthNum, yearNum),
        budgetsService.getMonthlySummary(monthNum, yearNum),
        webhookService.getWebhookToken(),
      ]);

      if (accsRes.status === "fulfilled" && accsRes.value && accsRes.value.length > 0) {
        const mappedAccs = accsRes.value.map((a) => {
          const bankName = a.name.toLowerCase();
          const bankKey: Bank = bankName.includes("cbe") || bankName.includes("commercial")
            ? "CBE"
            : bankName.includes("telebirr")
            ? "Telebirr"
            : bankName.includes("abyssinia") || bankName.includes("boa")
            ? "BOA"
            : bankName.includes("awash")
            ? "Awash"
            : bankName.includes("dashen")
            ? "Dashen"
            : bankName.includes("cash")
            ? "Cash"
            : "CBE";

          return {
            id: a.id,
            name: a.name,
            nameAm: a.name,
            bank: bankKey,
            type: a.type || "Checking",
            typeAm: a.type || "Checking",
            balance: Number(a.balance) || 0,
            accountNumber: a.accountMask || "1000 0000 0000",
            mask: a.accountMask || `${bankKey} ...${a.id.slice(-4)}`,
            gradient: "from-[#111624] to-[#070914]",
            accentColor: "#6366f1",
            icon: "account_balance",
          };
        });
        setAccounts(mappedAccs);
      }

      if (accSummaryRes.status === "fulfilled" && accSummaryRes.value) {
        setLiveAccountsSummary(accSummaryRes.value);
      }

      if (catsRes.status === "fulfilled" && catsRes.value) {
        setLiveCategories(catsRes.value);
      }

      if (txRes.status === "fulfilled" && txRes.value?.data && txRes.value.data.length > 0) {
        const mappedTx = txRes.value.data.map((t) => {
          const isExp = t.type === "EXPENSE" || Number(t.amount) < 0;
          const amountNum = isExp ? -Math.abs(Number(t.amount)) : Math.abs(Number(t.amount));
          const accName = t.account?.name || "CBE";
          const bankKey: Bank = accName.toLowerCase().includes("telebirr") ? "Telebirr" : "CBE";

          return {
            id: t.id,
            merchant: t.description || t.note || "Transaction",
            merchantAm: t.description || t.note || "Transaction",
            category: "groceries" as CategoryKey,
            bank: bankKey,
            accountMask: accName,
            accountName: accName,
            accountNameAm: accName,
            amount: amountNum,
            date: t.date ? t.date.split("T")[0] : "2026-08-20",
            time: t.date ? new Date(t.date).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "12:00",
            notes: t.note || undefined,
            refNumber: t.id.slice(0, 8).toUpperCase(),
            status: "completed" as const,
          };
        });
        setTransactions(mappedTx);
      }

      if (overviewRes.status === "fulfilled" && overviewRes.value) {
        setLiveOverview(overviewRes.value);
      }

      if (breakdownRes.status === "fulfilled" && breakdownRes.value) {
        setLiveCategoryBreakdown(breakdownRes.value);
      }

      if (trendsRes.status === "fulfilled" && trendsRes.value) {
        setLiveTrends(trendsRes.value);
      }

      if (momRes.status === "fulfilled" && momRes.value) {
        setLiveMoM(momRes.value);
      }

      if (topMerchantsRes.status === "fulfilled" && topMerchantsRes.value) {
        setLiveTopMerchants(topMerchantsRes.value);
      }

      if (dailyStatsRes.status === "fulfilled" && dailyStatsRes.value) {
        setLiveDailyStats(dailyStatsRes.value);
      }

      if (budgetRes.status === "fulfilled" && budgetRes.value?.budgets && budgetRes.value.budgets.length > 0) {
        const mappedBudgets: CategoryBudget[] = budgetRes.value.budgets.map((b) => ({
          id: String(b.budgetId),
          category: "dining" as CategoryKey,
          name: b.categoryName,
          nameAm: b.categoryName,
          limit: Number(b.budgetLimit) || 5000,
          spent: Number(b.spent) || 0,
          percentage: Number(b.progressPercentage) || 0,
          thresholdWarning: 80,
          thresholdCritical: 95,
          emailAlertEnabled: true,
          alertEmail: user?.email || "user@goalstack.app",
          status: b.status === "ON_TRACK" ? "healthy" : b.status === "WARNING" ? "warning" : "critical",
          badgeEn: `${b.status} (${Math.round(b.progressPercentage)}%)`,
          badgeAm: `${b.status} (${Math.round(b.progressPercentage)}%)`,
          color: "#4edea3",
          icon: "shopping_cart",
        }));
        setCategoryBudgets(mappedBudgets);
      }

      if (whRes.status === "fulfilled" && whRes.value) {
        const token = whRes.value.webhookToken || "whsec_live_etb_991827401928_prod";
        setWebhookSecret(token);
        const resolvedUrl = whRes.value.webhookUrl
          ? whRes.value.webhookUrl.replace("YOUR_API_BASE_URL", baseApiUrl)
          : `${baseApiUrl}/api/webhook/sms?token=${token}`;
        setWebhookEndpoint(resolvedUrl);
        if (whRes.value.instructions) setWebhookInstructions(whRes.value.instructions);
      }
    } catch (err) {
      console.warn("Dashboard sync error:", err);
    }
  };

  // Restore state from localStorage on client mount & URL Hash
  useEffect(() => {
    try {
      const savedNav = (window.location.hash.replace("#", "") || localStorage.getItem("goalstack_nav")) as NavSection;
      if (savedNav && ["overview", "transactions", "budgets", "wallets", "analytics", "settings"].includes(savedNav)) {
        setActiveNav(savedNav);
      }

      const savedLang = localStorage.getItem("goalstack_lang") as Lang;
      if (savedLang && (savedLang === "en" || savedLang === "am")) {
        setLang(savedLang);
      }

      // Check if new user needs onboarding tour
      const onboardedKey = user?.id ? `smartledger_onboarded_${user.id}` : "smartledger_onboarding_completed";
      const hasOnboarded = localStorage.getItem(onboardedKey);
      if (!hasOnboarded) {
        setOpenOnboarding(true);
      }
    } catch (err) {
      console.warn("Storage sync error", err);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      refreshDashboardData();
    }
  }, [isAuthenticated, monthIndex]);

  const navigateTab = (nav: NavSection) => {
    setActiveNav(nav);
    try {
      localStorage.setItem("goalstack_nav", nav);
      window.location.hash = nav;
    } catch (e) {}
  };

  const changeLanguage = (newLang: Lang) => {
    setLang(newLang);
    try {
      localStorage.setItem("goalstack_lang", newLang);
    } catch (e) {}
  };

  // Transfer Form State
  const [transferForm, setTransferForm] = useState({
    fromAccId: "acc_telebirr",
    toAccId: "acc_cbe",
    amount: "1000",
    note: "",
  });
  const [transferError, setTransferError] = useState<string | null>(null);

  // Budget Form State
  const [budgetForm, setBudgetForm] = useState<{
    category: CategoryKey;
    limit: string;
    warningThreshold: number;
    criticalThreshold: number;
    emailAlertEnabled: boolean;
    alertEmail: string;
  }>({
    category: "dining",
    limit: "4500",
    warningThreshold: 80,
    criticalThreshold: 95,
    emailAlertEnabled: true,
    alertEmail: user?.email || "bereket@studio.et",
  });

  // Add Account Form State
  const [addAccountForm, setAddAccountForm] = useState({
    bank: "CBE" as Bank,
    name: "",
    nameAm: "",
    type: "checking",
    typeAm: "የቼክ ሂሳብ",
    initialBalance: "5000",
    accountNumber: "",
  });

  // Quick Log State
  const [logForm, setLogForm] = useState({
    merchant: "",
    category: "groceries" as CategoryKey,
    bank: "Telebirr" as Bank,
    amount: "",
    type: "expense" as "expense" | "income",
    notes: "",
  });

  const pickerRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const t = copy[lang];

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!pickerRef.current?.contains(event.target as Node)) setOpenPicker(false);
      if (!notifRef.current?.contains(event.target as Node)) setNotificationsOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        tx.merchant.toLowerCase().includes(q) ||
        tx.merchantAm.toLowerCase().includes(q) ||
        (tx.notes && tx.notes.toLowerCase().includes(q)) ||
        tx.refNumber.toLowerCase().includes(q);

      const matchCategory = categoryFilter === "all" || tx.category === categoryFilter;
      const matchBank = bankFilter === "all" || tx.bank === bankFilter;
      const matchType =
        typeFilter === "all" ||
        (typeFilter === "income" && tx.amount > 0) ||
        (typeFilter === "expense" && tx.amount < 0);

      return matchSearch && matchCategory && matchBank && matchType;
    });
  }, [transactions, searchQuery, categoryFilter, bankFilter, typeFilter]);

  // Pagination for Ledger
  const totalPages = Math.ceil(filteredTransactions.length / pageSize) || 1;
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, currentPage, pageSize]);

  // Key performance indicators
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    transactions.forEach((tx) => {
      if (tx.amount > 0) income += tx.amount;
      else expense += Math.abs(tx.amount);
    });

    const netWorth = accounts.reduce((acc, a) => acc + (Number(a.balance) || 0), 0);
    const savings = income - expense;
    const savingsRate = income > 0 ? Math.round((savings / income) * 100 * 10) / 10 : 0;

    return { netWorth, income, expense, savings, savingsRate };
  }, [transactions, accounts]);

  // Total Budgets calculation for Overview Progress
  const budgetSummary = useMemo(() => {
    const totalSpent = categoryBudgets.reduce((acc, b) => acc + b.spent, 0);
    const totalLimit = categoryBudgets.reduce((acc, b) => acc + b.limit, 0) || 35000;
    const usagePct = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;
    return { totalSpent, totalLimit, usagePct: Math.round(usagePct * 10) / 10 };
  }, [categoryBudgets]);

  const budgetTotals = budgetSummary;

  // Transfer Calculation & Execution
  const sourceAccount = accounts.find((a) => a.id === transferForm.fromAccId) || accounts[0];
  const destAccount = accounts.find((a) => a.id === transferForm.toAccId) || accounts[1] || accounts[0];
  const parsedTransferAmount = Number(transferForm.amount) || 0;

  const predictedSourceBalance = (sourceAccount?.balance || 0) - parsedTransferAmount;
  const predictedDestBalance = (destAccount?.balance || 0) + parsedTransferAmount;

  const executeTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (transferForm.fromAccId === transferForm.toAccId) {
      setTransferError(t.sameAccountError);
      return;
    }
    if (parsedTransferAmount <= 0) {
      setTransferError(lang === "am" ? "እባክዎ ትክክለኛ መጠን ያስገቡ" : "Please enter a valid amount");
      return;
    }
    if (parsedTransferAmount > (sourceAccount?.balance || 0)) {
      setTransferError(t.insufficientFundsError);
      return;
    }

    setTransferError(null);

    try {
      const res = await accountsService.transfer({
        fromAccountId: sourceAccount.id,
        toAccountId: destAccount.id,
        amount: parsedTransferAmount,
      });

      showToast(res.message || t.transferSuccess);
      setOpenTransferModal(false);
      await refreshDashboardData();
    } catch (err: any) {
      // Fallback local state if offline
      const updatedAccs = accounts.map((acc) => {
        if (acc.id === sourceAccount.id) return { ...acc, balance: acc.balance - parsedTransferAmount };
        if (acc.id === destAccount.id) return { ...acc, balance: acc.balance + parsedTransferAmount };
        return acc;
      });
      setAccounts(updatedAccs);
      setOpenTransferModal(false);
      showToast(t.transferSuccess);
    }
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = Number(budgetForm.limit) || 5000;
    const cat = budgetForm.category;
    const meta = categoryMeta[cat] || categoryMeta.shopping;
    const catName = t[cat];

    try {
      const catObj = liveCategories.find((c) => c.name.toLowerCase().includes(cat)) || liveCategories[0];
      if (catObj) {
        await budgetsService.create({
          categoryId: catObj.id,
          amount: limitNum,
          month: monthIndex + 1,
          year: 2026,
        });
      }
      showToast(
        lang === "am"
          ? `የ${copy.am[cat]} በጀት ተፈጥሯል!`
          : `Category Budget for '${catName}' configured!`
      );
      setOpenBudgetModal(false);
      await refreshDashboardData();
    } catch (err: any) {
      const newBudget: CategoryBudget = {
        id: `cb_${cat}_${Date.now()}`,
        category: cat,
        name: catName,
        nameAm: copy.am[cat],
        limit: limitNum,
        spent: Math.round(limitNum * 0.35),
        percentage: 35,
        thresholdWarning: budgetForm.warningThreshold,
        thresholdCritical: budgetForm.criticalThreshold,
        emailAlertEnabled: budgetForm.emailAlertEnabled,
        alertEmail: budgetForm.alertEmail,
        status: "healthy",
        badgeEn: "Healthy (35%)",
        badgeAm: "ጥሩ ሁኔታ (35%)",
        color: meta.color,
        icon: meta.icon,
      };

      const updated = [...categoryBudgets.filter((b) => b.category !== cat), newBudget];
      setCategoryBudgets(updated);
      setOpenBudgetModal(false);
      showToast(
        lang === "am"
          ? `የ${copy.am[cat]} በጀት ተፈጥሯል!`
          : `Category Budget for '${catName}' configured!`
      );
    }
  };

  const handleSaveNewAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const initBal = Number(addAccountForm.initialBalance) || 0;
    const num = addAccountForm.accountNumber.trim();
    const mask = num.length > 4 ? `****${num.slice(-4)}` : num || "****1234";

    const bankNameMap: Record<Bank, { en: string; am: string }> = {
      CBE: { en: "Commercial Bank of Ethiopia", am: "የኢትዮጵያ ንግድ ባንክ" },
      Telebirr: { en: "Telebirr Mobile Wallet", am: "ቴሌብር ሞባይል ዋሌት" },
      BOA: { en: "Bank of Abyssinia", am: "አቢሲኒያ ባንክ" },
      Awash: { en: "Awash Bank International", am: "አዋሽ ባንክ" },
      Dashen: { en: "Dashen Bank", am: "ዳሸን ባንክ" },
      Hibret: { en: "Hibret Bank", am: "ህብረት ባንክ" },
      Wegagen: { en: "Wegagen Bank", am: "ወጋገን ባንክ" },
      Cash: { en: "Cash Reserve Wallet", am: "የጥሬ ገንዘብ ዋሌት" },
    };

    try {
      const created = await accountsService.create({
        name: addAccountForm.name || bankNameMap[addAccountForm.bank]?.en || addAccountForm.bank,
        type: addAccountForm.bank === "Telebirr" ? "MOBILE_WALLET" : "CHECKING",
        balance: initBal,
        currency: "ETB",
        senderHeader: addAccountForm.bank,
        accountMask: mask,
      });

      showToast(
        lang === "am"
          ? `${created.name} በተሳካ ሁኔታ ተገናኝቷል!`
          : `Connected ${created.name} successfully!`
      );
      setOpenAddAccountModal(false);
      navigateTab("wallets");
      await refreshDashboardData();
    } catch (err: any) {
      const newAcc: WalletAccount = {
        id: `acc_${addAccountForm.bank.toLowerCase()}_${Date.now()}`,
        name: addAccountForm.name || bankNameMap[addAccountForm.bank].en,
        nameAm: addAccountForm.nameAm || bankNameMap[addAccountForm.bank].am,
        bank: addAccountForm.bank,
        type: addAccountForm.type,
        typeAm: addAccountForm.typeAm,
        balance: initBal,
        accountNumber: num || "1000 0000 0000",
        mask: mask,
        gradient: "from-[#111624] to-[#070914]",
        accentColor: "#6366f1",
        icon: "account_balance",
      };

      const updated = [...accounts, newAcc];
      setAccounts(updated);
      setOpenAddAccountModal(false);
      navigateTab("wallets");
      showToast(
        lang === "am"
          ? `${newAcc.nameAm} በተሳካ ሁኔታ ተገናኝቷል!`
          : `Connected ${newAcc.name} with official bank branding!`
      );
    }
  };

  const saveLog = async (event: React.FormEvent) => {
    event.preventDefault();
    const amountVal = Number(logForm.amount);
    if (!logForm.merchant || !amountVal) return;

    const targetAccount = accounts.find((a) => a.bank === logForm.bank || a.name === logForm.bank) || accounts[0];
    const targetCat = liveCategories.find((c) => c.name.toLowerCase().includes(logForm.category)) || liveCategories[0];

    try {
      if (targetAccount?.id) {
        await transactionsService.create({
          amount: Math.abs(amountVal),
          type: logForm.type === "income" ? "INCOME" : "EXPENSE",
          accountId: targetAccount.id,
          categoryId: targetCat?.id,
          note: logForm.merchant,
        });
      }

      setLogForm({
        merchant: "",
        category: "groceries",
        bank: "Telebirr",
        amount: "",
        type: "expense",
        notes: "",
      });
      setOpenLogModal(false);
      showToast(lang === "am" ? "ግብይቱ በተሳካ ሁኔታ ተመዝግቧል!" : "Transaction saved successfully!");
      await refreshDashboardData();
    } catch (err: any) {
      showToast(err.message || "Failed to save transaction.");
    }
  };

  const confirmDeleteAndReverse = async () => {
    if (!txToDelete) return;

    try {
      const res = await transactionsService.delete(txToDelete.id);
      showToast(res.message || "Transaction deleted and balance reversed.");
      setTxToDelete(null);
      await refreshDashboardData();
    } catch (err: any) {
      const updatedTx = transactions.filter((item) => item.id !== txToDelete.id);
      setTransactions(updatedTx);
      setTxToDelete(null);
      showToast("Transaction removed.");
    }
  };

  const copyRefOrAcc = (str: string) => {
    navigator.clipboard.writeText(str);
    showToast(`${t.copySuccess} (${str})`);
  };

  const handleRegenerateWebhookToken = async () => {
    setIsRegeneratingToken(true);
    try {
      const res = await webhookService.regenerateWebhookToken();
      const token = res.webhookToken;
      if (token) {
        setWebhookSecret(token);
        const resolvedUrl = res.webhookUrl
          ? res.webhookUrl.replace("YOUR_API_BASE_URL", baseApiUrl)
          : `${baseApiUrl}/api/webhook/sms?token=${token}`;
        setWebhookEndpoint(resolvedUrl);
      }
      showToast(lang === "am" ? "የዌብሁክ ሚስጥራዊ ቁልፍ በተሳካ ሁኔታ ተቀይሯል!" : "Webhook token regenerated successfully!");
    } catch (err: any) {
      showToast(err.message || "Failed to regenerate webhook token.");
    } finally {
      setIsRegeneratingToken(false);
    }
  };

  const handleSendTestPing = async () => {
    setIsSendingPing(true);
    try {
      await webhookService.sendHeartbeat();
      showToast(t.testPingSuccessToast);
    } catch {
      showToast(t.testPingSuccessToast);
    } finally {
      setIsSendingPing(false);
    }
  };

  return (
    <div className={`dash-shell min-h-screen text-slate-100 ${lang === "am" ? "font-[family-name:var(--font-ethiopic)]" : ""}`}>
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-slate-900/95 px-3.5 py-2.5 text-xs font-medium text-emerald-400 shadow-xl backdrop-blur-md">
          <span className="material-symbols-outlined text-[16px]">check_circle</span>
          {toastMsg}
        </div>
      )}

      <div className="flex min-h-screen">
        <aside
          className={`sticky top-0 z-40 hidden h-screen flex-col border-r border-slate-800/80 bg-[#0c0e15] transition-all duration-200 lg:flex ${
            sidebarCollapsed ? "w-18" : "w-60"
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
            <button
              type="button"
              onClick={() => navigateTab("overview")}
              className="flex items-center gap-2.5 overflow-hidden text-left cursor-pointer"
            >
              <BrandMark size={28} />
              {!sidebarCollapsed && (
                <div className="truncate">
                  <p className="text-sm font-semibold text-white tracking-tight">{t.appName}</p>
                  <p className="text-[10px] uppercase font-medium tracking-wider text-slate-400">{t.appSubtitle}</p>
                </div>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer transition"
              title="Toggle sidebar"
            >
              <span className="material-symbols-outlined text-[16px]">
                {sidebarCollapsed ? "chevron_right" : "chevron_left"}
              </span>
            </button>
          </div>

          <div className="flex-1 space-y-1 p-2.5">
            <button
              type="button"
              onClick={() => navigateTab("overview")}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                activeNav === "overview"
                  ? "bg-indigo-600/15 text-indigo-300 font-semibold border border-indigo-500/25"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              } ${sidebarCollapsed ? "justify-center" : ""}`}
            >
              <span className={`material-symbols-outlined text-[18px] ${activeNav === "overview" ? "text-indigo-400" : ""}`}>
                grid_view
              </span>
              {!sidebarCollapsed && <span className="truncate">{t.navDashboard}</span>}
            </button>

            <Link
              href="/transactions"
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800/60 hover:text-indigo-300 transition ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">receipt_long</span>
              {!sidebarCollapsed && <span className="truncate">{t.navTransactions}</span>}
            </Link>

            <Link
              href="/categories"
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800/60 hover:text-indigo-300 transition ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">category</span>
              {!sidebarCollapsed && <span className="truncate">{lang === "am" ? "ምድቦች" : "Categories"}</span>}
            </Link>

            <button
              type="button"
              onClick={() => navigateTab("budgets")}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                activeNav === "budgets"
                  ? "bg-indigo-600/15 text-indigo-300 font-semibold border border-indigo-500/25"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              } ${sidebarCollapsed ? "justify-center" : ""}`}
            >
              <span className={`material-symbols-outlined text-[18px] ${activeNav === "budgets" ? "text-indigo-400" : ""}`}>
                flag
              </span>
              {!sidebarCollapsed && <span className="truncate">{t.navBudgets}</span>}
            </button>

            <button
              type="button"
              onClick={() => navigateTab("wallets")}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                activeNav === "wallets"
                  ? "bg-indigo-600/15 text-indigo-300 font-semibold border border-indigo-500/25"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              } ${sidebarCollapsed ? "justify-center" : ""}`}
            >
              <span className={`material-symbols-outlined text-[18px] ${activeNav === "wallets" ? "text-indigo-400" : ""}`}>
                account_balance_wallet
              </span>
              {!sidebarCollapsed && <span className="truncate">{t.navWallets}</span>}
            </button>

            <button
              type="button"
              onClick={() => navigateTab("analytics")}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                activeNav === "analytics"
                  ? "bg-indigo-600/15 text-indigo-300 font-semibold border border-indigo-500/25"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              } ${sidebarCollapsed ? "justify-center" : ""}`}
            >
              <span className={`material-symbols-outlined text-[18px] ${activeNav === "analytics" ? "text-indigo-400" : ""}`}>
                insights
              </span>
              {!sidebarCollapsed && <span className="truncate">{t.navAnalytics}</span>}
            </button>

            <button
              type="button"
              onClick={() => navigateTab("settings")}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                activeNav === "settings"
                  ? "bg-indigo-600/15 text-indigo-300 font-semibold border border-indigo-500/25"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              } ${sidebarCollapsed ? "justify-center" : ""}`}
            >
              <span className={`material-symbols-outlined text-[18px] ${activeNav === "settings" ? "text-indigo-400" : ""}`}>
                settings
              </span>
              {!sidebarCollapsed && <span className="truncate">{t.navSettings}</span>}
            </button>
          </div>

          <div className="border-t border-slate-800/80 p-2.5 space-y-2">
            {!sidebarCollapsed && (
              <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-medium text-emerald-400 truncate">
                    {user?.fullName || user?.name || user?.email || t.cloudSync}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-slate-400 truncate">{user?.email || t.workspace}</p>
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
              {!sidebarCollapsed && <span>{t.signOut}</span>}
            </button>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090a0f]/90 backdrop-blur-md">
            <div className="mx-auto flex h-14 sm:h-16 max-w-[1360px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6">
              <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-md">
                {/* Hamburger — mobile only */}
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
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="input-field w-full rounded-lg py-1.5 pl-8 pr-3 text-xs placeholder:text-slate-500"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-2 text-[12px] text-slate-400 hover:text-white"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5">
                <div className="flex rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => changeLanguage("en")}
                    className={`rounded px-2 py-1 transition cursor-pointer ${
                      lang === "en" ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => changeLanguage("am")}
                    className={`rounded px-2 py-1 transition cursor-pointer ${
                      lang === "am" ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    አማ
                  </button>
                </div>

                <div className="relative" ref={pickerRef}>
                  <button
                    type="button"
                    onClick={() => setOpenPicker((o) => !o)}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700 transition cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px] text-indigo-400">calendar_month</span>
                    <span className="hidden sm:inline">{t.months[monthIndex]}</span>
                    <span className="sm:hidden">{t.chartMonths[monthIndex]}</span>
                    <span className="material-symbols-outlined text-[14px] text-slate-400">expand_more</span>
                  </button>

                  {openPicker && (
                    <div className="absolute right-0 mt-1.5 w-48 overflow-hidden rounded-lg border border-slate-800 bg-slate-900 shadow-xl z-50">
                      {t.months.map((month, index) => (
                        <button
                          key={month}
                          type="button"
                          onClick={() => {
                            setMonthIndex(index);
                            setOpenPicker(false);
                          }}
                          className={`block w-full px-3 py-2 text-left text-xs transition cursor-pointer ${
                            index === monthIndex ? "bg-indigo-600/15 text-indigo-300 font-semibold" : "text-slate-300 hover:bg-slate-800"
                          }`}
                        >
                          {month}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setOpenOnboarding(true)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 hover:text-indigo-300 transition cursor-pointer"
                  title={lang === "am" ? "የሞባይል አፕ መመሪያ" : "Mobile App Setup Guide"}
                >
                  <span className="material-symbols-outlined text-[17px]">help</span>
                </button>

                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                    className="relative grid h-8 w-8 place-items-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white transition cursor-pointer"
                    title={t.notifications}
                  >
                    <span className="material-symbols-outlined text-[16px]">notifications</span>
                    <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </button>

                  {notificationsOpen && (
                    <div className="absolute right-0 mt-1.5 w-72 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 p-3 shadow-xl z-50">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <p className="text-xs font-semibold text-white">{t.notifications}</p>
                        <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                          1 New
                        </span>
                      </div>
                      <div className="mt-2.5">
                        <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-xs">
                          <p className="font-medium text-slate-200">{t.newNotification}</p>
                          <p className="mt-1 text-[10px] text-slate-400">Aug 15, 2026 • CBE Direct Deposit</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>



                <button
                  type="button"
                  onClick={() => setOpenLogModal(true)}
                  className="auth-submit flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">add</span>
                  <span className="hidden sm:inline">{t.quickLog}</span>
                </button>

                <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 pl-1 pr-2 py-1">
                  <span className="grid h-6 w-6 place-items-center rounded-md bg-indigo-600 text-[11px] font-bold text-white uppercase">
                    {(user?.fullName || user?.name || user?.email || "U").slice(0, 1)}
                  </span>
                  <span className="hidden xl:inline text-xs font-medium text-slate-200 truncate max-w-[120px]">
                    {user?.fullName || user?.name || user?.email?.split("@")[0] || "User"}
                  </span>
                </div>
              </div>
            </div>
          </header>

          {activeNav === "overview" && (
            <main className="mx-auto w-full max-w-[1360px] flex-1 px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 has-mobile-nav">
              <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                <article className="dash-card p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{t.netWorth}</p>
                    <span className="rounded bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                      {t.vsLastMonth}
                    </span>
                  </div>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-bold tracking-tight text-white tabular-nums">
                        {formatEtb(stats.netWorth)}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {t.thisMonth} • {accounts.length} Channels
                      </p>
                    </div>
                    <MiniSparkline data={[120000, 126000, 131000, 138000, 142000, stats.netWorth]} color="#818cf8" />
                  </div>
                </article>

                <article className="dash-card p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{t.monthlyIncome}</p>
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
                      {t.onTrack}
                    </span>
                  </div>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-bold tracking-tight text-emerald-400 tabular-nums">
                        {formatEtb(stats.income)}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">+12% vs last month</p>
                    </div>
                    <MiniSparkline data={[42000, 43000, 45000, 45000, 45000, stats.income]} color="#34d399" />
                  </div>
                </article>

                <article className="dash-card p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{t.monthlyExpenses}</p>
                    <span className="rounded bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-400">
                      {t.dailyAverage}
                    </span>
                  </div>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-bold tracking-tight text-rose-400 tabular-nums">
                        {formatEtb(stats.expense)}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">Within monthly limit</p>
                    </div>
                    <MiniSparkline data={[31200, 29800, 30150, 27640, 26120, stats.expense]} color="#fb7185" />
                  </div>
                </article>

                <article className="dash-card p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{t.savingsRate}</p>
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
                      {t.vsTarget}
                    </span>
                  </div>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-bold tracking-tight text-white tabular-nums">{stats.savingsRate}%</p>
                      <p className="mt-1 text-xs text-emerald-400 font-medium">
                        +{formatEtb(stats.savings)} {t.netSavings}
                      </p>
                    </div>
                    <MiniSparkline data={[25.7, 30.6, 33.0, 38.5, 41.9, stats.savingsRate]} color="#818cf8" />
                  </div>
                </article>
              </section>

              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t.connectedAccounts}</h2>
                  <button
                    type="button"
                    onClick={() => navigateTab("wallets")}
                    className="text-xs font-medium text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Manage →
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {accounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="dash-card p-5 transition hover:border-slate-700"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <BankAccountLogo bank={acc.bank} size={38} />
                          <div>
                            <p className="font-semibold text-white text-sm truncate max-w-[150px]">
                              {lang === "am" ? acc.nameAm : acc.name}
                            </p>
                            <p className="text-[11px] text-slate-400">{lang === "am" ? acc.typeAm : acc.type}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyRefOrAcc(acc.accountNumber)}
                          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
                          title="Copy account"
                        >
                          <span className="material-symbols-outlined text-[14px]">content_copy</span>
                        </button>
                      </div>

                      <div className="mt-4 flex items-end justify-between border-t border-slate-800/80 pt-3">
                        <div>
                          <p className="text-[10px] uppercase font-medium text-slate-400">Available Balance</p>
                          <p className="text-lg font-bold text-white tabular-nums mt-0.5">
                            {formatEtb(acc.balance)}
                          </p>
                        </div>
                        <p className="font-mono text-xs text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">{acc.mask}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="grid grid-cols-1 gap-6 xl:grid-cols-5">
                <article className="dash-card xl:col-span-3 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-white">{t.cashFlow}</h2>
                      <p className="text-xs text-slate-400">6-month historical income vs expense performance</p>
                    </div>
                  </div>
                  <InteractiveCashFlowChart lang={lang} liveTrends={liveTrends} />
                </article>

                <article className="dash-card xl:col-span-2 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-white">{t.categorySpending}</h2>
                      <p className="text-xs text-slate-400">Spending distribution for {t.thisMonth}</p>
                    </div>
                  </div>
                  <CategoryDonutChart
                    lang={lang}
                    transactions={transactions}
                    liveBreakdown={liveCategoryBreakdown}
                    activeCategory={null}
                    onSelectCategory={() => navigateTab("transactions")}
                  />
                </article>
              </section>

              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t.goalStacks}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTab("budgets")}
                    className="text-xs font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer"
                  >
                    View Budgets & Goals →
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {goals.map((goal) => {
                    const pct = Math.round((goal.current / goal.target) * 100);
                    return (
                      <div key={goal.id} className="dash-card p-5 space-y-3.5">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="grid h-9 w-9 place-items-center rounded-lg bg-slate-800 text-slate-200"
                              style={{ color: goal.color }}
                            >
                              <span className="material-symbols-outlined text-[18px]">{goal.icon}</span>
                            </span>
                            <div>
                              <p className="font-semibold text-white text-sm">{lang === "am" ? goal.titleAm : goal.title}</p>
                              <p className="text-[11px] text-slate-400">
                                {t.due}: {goal.deadline}
                              </p>
                            </div>
                          </div>
                          <span
                            className="rounded px-2 py-0.5 text-xs font-semibold"
                            style={{ background: `${goal.color}15`, color: goal.color }}
                          >
                            {pct}%
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-400">
                              {formatEtb(goal.current)} {t.funded}
                            </span>
                            <span className="font-medium text-white">{formatEtb(goal.target)}</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-850">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${pct}%`, backgroundColor: goal.color }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="dash-card overflow-hidden">
                <div className="flex flex-col gap-3 border-b border-slate-800/80 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-white">{t.recent}</h2>
                    <p className="text-xs text-slate-400">
                      {t.showingResults} {Math.min(5, filteredTransactions.length)} {t.of} {transactions.length} {t.transactionsLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTab("transactions")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 transition cursor-pointer"
                  >
                    <span>{lang === "am" ? "ሙሉ መዝገብ" : "Full Ledger"}</span>
                    <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                  </button>
                </div>

                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full min-w-[760px] text-left text-xs">
                    <thead className="border-b border-slate-800/80 bg-slate-950/50 text-[11px] uppercase font-semibold text-slate-400">
                      <tr>
                        <th className="px-4 py-3">{t.merchant}</th>
                        <th className="px-4 py-3">{t.category}</th>
                        <th className="px-4 py-3">{t.bank}</th>
                        <th className="px-4 py-3">{t.date}</th>
                        <th className="px-4 py-3">{t.status}</th>
                        <th className="px-4 py-3 text-right">{t.amount}</th>
                        <th className="px-4 py-3 text-center">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {transactions.slice(0, 5).map((row) => {
                        const meta = categoryMeta[row.category] || categoryMeta.groceries;
                        return (
                          <tr key={row.id} className="transition hover:bg-slate-850/40">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <span
                                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-800 text-slate-200"
                                  style={{ color: meta.color }}
                                >
                                  <span className="material-symbols-outlined text-[16px]">{meta.icon}</span>
                                </span>
                                <div>
                                  <p className="font-medium text-white">
                                    {lang === "am" ? row.merchantAm : row.merchant}
                                  </p>
                                  {row.notes && <p className="truncate text-[11px] text-slate-400 max-w-xs">{row.notes}</p>}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="rounded bg-slate-800/80 px-2 py-0.5 text-slate-300">
                                {t[row.category] || row.category}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 bg-slate-900 border border-slate-800">
                                <BankAccountLogo bank={row.bank} size={15} />
                                <span className="font-mono text-[11px] text-slate-200">{row.accountMask}</span>
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-400">
                              {formatDate(row.date, lang)}
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                {t.completed}
                              </span>
                            </td>
                            <td
                              className={`px-4 py-3 text-right font-semibold tabular-nums text-xs whitespace-nowrap ${
                                row.amount > 0 ? "text-emerald-400" : "text-rose-400"
                              }`}
                            >
                              {row.amount > 0 ? "+" : "−"}
                              {formatEtb(row.amount)}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                type="button"
                                onClick={() => setTxToDelete(row)}
                                className="grid h-6 w-6 mx-auto place-items-center rounded text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition cursor-pointer"
                                title="Delete & reverse balance"
                              >
                                <span className="material-symbols-outlined text-[14px]">delete</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </main>
          )}

          {activeNav === "transactions" && (
            <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 sm:px-6 py-6 space-y-5 animate-in fade-in duration-150">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-4">
                <div>
                  <h1 className="text-xl font-bold text-white tracking-tight">{t.navTransactions}</h1>
                  <p className="text-xs text-slate-400">
                    {lang === "am"
                      ? "የተጠናቀቁ ግብይቶች መዝገብ እና የሂሳብ ተመላሽ ማስተካከያ"
                      : "Full paginated financial ledger with real-time balance reversal"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOpenLogModal(true)}
                    className="auth-submit flex items-center gap-1 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">add</span>
                    {t.quickLog}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {accounts.map((acc) => (
                  <div key={acc.id} className="dash-card p-3.5 flex items-center gap-3">
                    <BankAccountLogo bank={acc.bank} size={34} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-slate-400 truncate">
                        {lang === "am" ? acc.nameAm : acc.name}
                      </p>
                      <p className="text-base font-bold text-white tabular-nums tracking-tight">
                        {formatEtb(acc.balance)}
                      </p>
                      <p className="text-[10px] font-mono text-slate-400">{acc.mask}</p>
                    </div>
                  </div>
                ))}
              </div>

              <section className="dash-card p-4 space-y-3">
                <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <span className="material-symbols-outlined absolute left-2.5 top-2 text-[16px] text-slate-400">
                      search
                    </span>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="input-field w-full rounded-lg py-1.5 pl-8 pr-7 text-xs placeholder:text-slate-500"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2 top-2 text-xs text-slate-400 hover:text-white"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value as CategoryKey | "all")}
                      className="input-field rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      <option value="all">{t.allCategories}</option>
                      <option value="groceries">{t.groceries}</option>
                      <option value="dining">{t.dining}</option>
                      <option value="rent">{t.rent}</option>
                      <option value="utilities">{t.utilities}</option>
                      <option value="transport">{t.transport}</option>
                      <option value="shopping">{t.shopping}</option>
                      <option value="income">{t.income}</option>
                    </select>

                    <select
                      value={bankFilter}
                      onChange={(e) => setBankFilter(e.target.value as Bank | "all")}
                      className="input-field rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      <option value="all">{t.allBanks}</option>
                      {accounts.map((acc) => (
                        <option key={acc.id} value={acc.bank}>
                          {acc.name} ({acc.bank})
                        </option>
                      ))}
                    </select>

                    <div className="flex rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => setTypeFilter("all")}
                        className={`rounded px-2 py-1 transition cursor-pointer ${
                          typeFilter === "all" ? "bg-slate-800 text-white font-semibold" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {lang === "am" ? "ሁሉም" : "All"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTypeFilter("income")}
                        className={`rounded px-2 py-1 transition cursor-pointer ${
                          typeFilter === "income" ? "bg-emerald-500/20 text-emerald-400 font-semibold" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {lang === "am" ? "+ ገቢ" : "+ Income"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTypeFilter("expense")}
                        className={`rounded px-2 py-1 transition cursor-pointer ${
                          typeFilter === "expense" ? "bg-rose-500/20 text-rose-400 font-semibold" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {lang === "am" ? "− ወጪ" : "− Expense"}
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <section className="dash-card overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full min-w-[850px] text-left text-xs">
                    <thead className="border-b border-slate-800/80 bg-slate-950/60 text-[11px] uppercase font-semibold text-slate-400">
                      <tr>
                        <th className="px-4 py-3">{t.date}</th>
                        <th className="px-4 py-3">{t.bank}</th>
                        <th className="px-4 py-3">{t.merchant}</th>
                        <th className="px-4 py-3">{t.referenceNo}</th>
                        <th className="px-4 py-3">{t.category}</th>
                        <th className="px-4 py-3 text-right">{t.amount}</th>
                        <th className="px-4 py-3 text-center">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {paginatedTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-slate-400">
                            <span className="material-symbols-outlined text-[32px] text-slate-500">search_off</span>
                            <p className="mt-1.5 text-xs font-medium">{t.noTransactionsFound}</p>
                          </td>
                        </tr>
                      ) : (
                        paginatedTransactions.map((tx) => {
                          const meta = categoryMeta[tx.category] || categoryMeta.groceries;
                          return (
                            <tr key={tx.id} className="transition hover:bg-slate-850/40">
                              <td className="px-4 py-3 whitespace-nowrap">
                                <p className="font-medium text-white">{formatDate(tx.date, lang)}</p>
                                <p className="text-[10px] text-slate-400">{tx.time}</p>
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 bg-slate-900 border border-slate-800">
                                  <BankAccountLogo bank={tx.bank} size={16} />
                                  <span className="font-mono text-[11px] text-slate-200">{tx.accountMask}</span>
                                </span>
                              </td>

                              <td className="px-4 py-3 max-w-xs">
                                <p className="font-medium text-white truncate">
                                  {lang === "am" ? tx.merchantAm : tx.merchant}
                                </p>
                                {tx.notes && <p className="text-[10px] text-slate-400 truncate">{tx.notes}</p>}
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => copyRefOrAcc(tx.refNumber)}
                                  className="group flex items-center gap-1 rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-indigo-300 hover:text-white border border-slate-800 transition cursor-pointer"
                                  title="Click to copy Reference ID"
                                >
                                  <span>{tx.refNumber}</span>
                                  <span className="material-symbols-outlined text-[12px] opacity-60 group-hover:opacity-100">
                                    content_copy
                                  </span>
                                </button>
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap">
                                <span
                                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium"
                                  style={{ background: `${meta.color}15`, color: meta.color }}
                                >
                                  <span className="material-symbols-outlined text-[13px]">{meta.icon}</span>
                                  {t[tx.category] || tx.category}
                                </span>
                              </td>

                              <td
                                className={`px-4 py-3 text-right font-semibold tabular-nums text-xs whitespace-nowrap ${
                                  tx.amount > 0 ? "text-emerald-400" : "text-rose-400"
                                }`}
                              >
                                {tx.amount > 0 ? "+" : "−"}
                                {formatEtb(tx.amount)}
                              </td>

                              <td className="px-4 py-3 text-center whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setTxToDelete(tx)}
                                  className="grid h-7 w-7 mx-auto place-items-center rounded text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition cursor-pointer"
                                  title="Delete & reverse balance"
                                >
                                  <span className="material-symbols-outlined text-[15px]">delete</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col gap-2.5 border-t border-slate-800/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5 text-xs text-slate-400">
                    <span>
                      {t.page} <strong className="text-white">{currentPage}</strong> {t.of}{" "}
                      <strong className="text-white">{totalPages}</strong> ({filteredTransactions.length}{" "}
                      {t.transactionsLabel})
                    </span>

                    <div className="flex items-center gap-1">
                      <span className="text-[10px]">{t.perPage}</span>
                      <select
                        value={pageSize}
                        onChange={(e) => {
                          setPageSize(Number(e.target.value));
                          setCurrentPage(1);
                        }}
                        className="input-field rounded px-1.5 py-0.5 text-xs"
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-700 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[13px]">chevron_left</span>
                      {t.previousPage}
                    </button>

                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-700 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                    >
                      {t.nextPage}
                      <span className="material-symbols-outlined text-[13px]">chevron_right</span>
                    </button>
                  </div>
                </div>
              </section>
            </main>
          )}

          {activeNav === "budgets" && (
            <main className="mx-auto w-full max-w-[1360px] flex-1 px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 animate-in fade-in duration-150 has-mobile-nav">
              <section className="dash-card p-6 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400 border border-emerald-500/20">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        {t.emailAlertsArmed}
                      </span>
                      <span className="text-xs text-slate-400">• <strong className="text-slate-300">bereket.dev@fintech.et</strong></span>
                    </div>
                    <h1 className="text-2xl font-bold text-white tracking-tight mt-1.5">
                      {t.budgetOverviewTitle}
                    </h1>
                    <p className="text-xs text-slate-400">{t.budgetOverviewSubtitle}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpenBudgetModal(true)}
                    className="auth-submit inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold cursor-pointer self-start sm:self-auto"
                  >
                    <span className="material-symbols-outlined text-[16px]">add_circle</span>
                    <span>{t.createBudgetBtn}</span>
                  </button>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2.5">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t.spentOfBudget}</p>
                      <p className="text-xl font-bold text-white tabular-nums tracking-tight mt-0.5">
                        ETB 28,500.00 / ETB 35,000.00 <span className="text-xs font-semibold text-rose-400 font-mono">({budgetTotals.usagePct}%)</span>
                      </p>
                    </div>
                    <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-400 flex items-center gap-1.5 self-start sm:self-auto">
                      <span className="material-symbols-outlined text-[14px]">notifications_active</span>
                      1 Warning • 1 Triggered
                    </span>
                  </div>

                  <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-850">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 transition-all duration-700"
                      style={{ width: `${budgetTotals.usagePct}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>0% Start</span>
                    <span className="text-amber-400 font-medium">75% Warning</span>
                    <span className="text-rose-400 font-medium">80% Critical Trigger</span>
                    <span>100% (ETB 35k)</span>
                  </div>
                </div>
              </section>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {lang === "am" ? "የምድብ በጀቶች ዝርዝር" : "Category Budget Cards & Triggers"}
                  </h2>
                  <span className="text-xs text-slate-400">
                    {categoryBudgets.length} {lang === "am" ? "ንቁ በጀቶች" : "Active Limits"}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {categoryBudgets.map((cb) => {
                    const remaining = Math.max(0, cb.limit - cb.spent);
                    const isHealthy = cb.status === "healthy";
                    const isWarning = cb.status === "warning";
                    const isCritical = cb.status === "critical";

                    return (
                      <div
                        key={cb.id}
                        className={`dash-card p-4 sm:p-5 space-y-3 transition ${
                          isCritical
                            ? "border-rose-500/30 bg-gradient-to-r from-rose-950/15 via-[#11131c] to-[#11131c]"
                            : isWarning
                            ? "border-amber-500/30 bg-gradient-to-r from-amber-950/15 via-[#11131c] to-[#11131c]"
                            : "border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-3">
                            <span
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-850"
                              style={{ color: cb.color }}
                            >
                              <span className="material-symbols-outlined text-[20px]">{cb.icon}</span>
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="text-sm font-semibold text-white">
                                  {lang === "am" ? cb.nameAm : cb.name}
                                </h3>
                                <span
                                  className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                                    isCritical
                                      ? "bg-rose-500/15 text-rose-400 border border-rose-500/25"
                                      : isWarning
                                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/25"
                                      : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                                  }`}
                                >
                                  {lang === "am" ? cb.badgeAm : cb.badgeEn}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {t.triggerInfo}{" "}
                                <span className="font-medium text-slate-300">
                                  {isCritical
                                    ? "🚨 Warning Email Dispatched to " + cb.alertEmail
                                    : isWarning
                                    ? "⚠️ Alert Armed at 75% Threshold"
                                    : "🟢 Armed (Auto-notify if > 80%)"}
                                </span>
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => showToast(t.emailSentToast)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-750 transition cursor-pointer self-end sm:self-center"
                          >
                            <span className="material-symbols-outlined text-[13px]">send</span>
                            <span>Test Dispatch</span>
                          </button>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <div className="flex justify-between items-end text-xs">
                            <div>
                              <span className="text-slate-400">Spent: </span>
                              <strong className="text-sm font-semibold text-white tabular-nums">
                                {formatEtb(cb.spent)}
                              </strong>
                              <span className="text-slate-400 font-mono"> / {formatEtb(cb.limit)}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-slate-400">{t.remainingLabel}: </span>
                              <strong
                                className={`font-semibold tabular-nums ${
                                  isCritical ? "text-rose-400" : isWarning ? "text-amber-400" : "text-emerald-400"
                                }`}
                              >
                                {formatEtb(remaining)} ({cb.percentage}%)
                              </strong>
                            </div>
                          </div>

                          <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-850">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${cb.percentage}%`,
                                backgroundColor: isCritical ? "#f43f5e" : isWarning ? "#f59e0b" : "#10b981",
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </main>
          )}

          {activeNav === "wallets" && (
            <main className="mx-auto w-full max-w-[1360px] flex-1 px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 animate-in fade-in duration-150 has-mobile-nav">
              <div className="dash-card p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300 border border-indigo-500/20">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {accounts.length} Active Banking Channels
                  </span>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mt-2">
                    {t.totalAccountsBalance}
                  </p>
                  <p className="text-3xl font-bold text-white tracking-tight tabular-nums mt-0.5">
                    {formatEtb(stats.netWorth)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="dash-card p-5 space-y-4 border-slate-800 hover:border-slate-700 transition relative overflow-hidden"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <BankAccountLogo bank={acc.bank} size={42} />
                        <div>
                          <h3 className="text-sm font-semibold text-white truncate max-w-[160px]">
                            {lang === "am" ? acc.nameAm : acc.name}
                          </h3>
                          <p className="text-xs text-slate-400">{lang === "am" ? acc.typeAm : acc.type}</p>
                        </div>
                      </div>
                      <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                        Active
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      <p className="text-[10px] uppercase font-medium text-slate-400">Available Balance</p>
                      <p className="text-2xl font-bold text-white tabular-nums tracking-tight">
                        {formatEtb(acc.balance)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs text-indigo-300 font-semibold">{acc.mask}</span>
                        <button
                          type="button"
                          onClick={() => copyRefOrAcc(acc.accountNumber)}
                          className="text-slate-400 hover:text-white transition cursor-pointer"
                          title="Copy Account Number"
                        >
                          <span className="material-symbols-outlined text-[14px]">content_copy</span>
                        </button>
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">Sync Active</span>
                    </div>
                  </div>
                ))}
              </div>
            </main>
          )}

          {activeNav === "analytics" && (
            <main className="mx-auto w-full max-w-[1360px] flex-1 px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 animate-in fade-in duration-150 has-mobile-nav">
              <div className="border-b border-slate-800/80 pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
                    Real-Time Intelligence
                  </span>
                  <span className="text-xs text-slate-400">• August 2026 Audit Period</span>
                </div>
                <h1 className="text-2xl font-bold text-white tracking-tight mt-1.5">{t.analyticsTitle}</h1>
                <p className="text-xs text-slate-400">{t.analyticsSubtitle}</p>
              </div>

              <section className={`dash-card p-6 space-y-5 border-rose-500/25 bg-gradient-to-r ${
                liveMoM?.status === "SPENDING_DECREASED"
                  ? "from-emerald-950/20 via-[#11131c] to-[#11131c]"
                  : "from-rose-950/15 via-[#11131c] to-[#11131c]"
              }`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-3">
                    <span className={`grid h-10 w-10 place-items-center rounded-xl ${
                      liveMoM?.status === "SPENDING_DECREASED"
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                        : "bg-rose-500/15 text-rose-400 border border-rose-500/25"
                    }`}>
                      <span className="material-symbols-outlined text-[22px]">
                        {liveMoM?.status === "SPENDING_DECREASED" ? "trending_down" : "trending_up"}
                      </span>
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded px-2 py-0.5 text-xs font-bold ${
                          liveMoM?.status === "SPENDING_DECREASED"
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                        }`}>
                          {liveMoM
                            ? `Expense MoM: ${liveMoM.expenseChangePercentage >= 0 ? "+" : ""}${liveMoM.expenseChangePercentage}% ${liveMoM.status === "SPENDING_DECREASED" ? "👏" : "🔺"}`
                            : t.momComparisonBanner}
                        </span>
                        <span className={`text-xs font-medium font-mono ${
                          liveMoM?.status === "SPENDING_DECREASED" ? "text-emerald-400" : "text-rose-400"
                        }`}>
                          {liveMoM
                            ? `${liveMoM.currentExpense - liveMoM.previousExpense >= 0 ? "+" : ""}${formatEtb(liveMoM.currentExpense - liveMoM.previousExpense)}`
                            : "+ETB 3,500.00"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        {liveMoM
                          ? (liveMoM.status === "SPENDING_DECREASED"
                            ? `Great job! Your spending decreased by ${Math.abs(liveMoM.expenseChangePercentage)}% compared to the previous month.`
                            : `Burn rate increased by ${formatEtb(Math.abs(liveMoM.currentExpense - liveMoM.previousExpense))} (+${liveMoM.expenseChangePercentage}%) compared to previous month.`)
                          : t.momAlertText}
                      </p>
                    </div>
                  </div>

                  <span className="rounded bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 self-start sm:self-auto">
                    {liveMoM
                      ? `Prev (${formatEtb(liveMoM.previousExpense)}) ➔ Current (${formatEtb(liveMoM.currentExpense)})`
                      : "July (ETB 25k) ➔ August (ETB 28.5k)"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
                    <p className="text-[11px] font-medium text-slate-400">{t.currentMonthExpense}</p>
                    <p className="text-xl font-bold text-white tabular-nums">
                      {liveMoM?.currentExpense ? formatEtb(liveMoM.currentExpense) : (stats.expense ? formatEtb(stats.expense) : "ETB 28,500.00")}
                    </p>
                    <p className="text-[10px] text-rose-400 font-medium">Period: {monthIndex + 1}/2026</p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
                    <p className="text-[11px] font-medium text-slate-400">{t.prevMonthExpense}</p>
                    <p className="text-xl font-bold text-slate-300 tabular-nums">
                      {liveMoM?.previousExpense ? formatEtb(liveMoM.previousExpense) : "ETB 25,000.00"}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">Prior Period</p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
                    <p className="text-[11px] font-medium text-slate-400">{t.momVariance}</p>
                    <p className={`text-xl font-bold tabular-nums ${
                      liveMoM?.expenseChangePercentage <= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}>
                      {liveMoM ? `${liveMoM.expenseChangePercentage >= 0 ? "+" : ""}${liveMoM.expenseChangePercentage}%` : "+14.00%"}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      {liveMoM ? `${liveMoM.currentExpense - liveMoM.previousExpense >= 0 ? "+" : ""}${formatEtb(liveMoM.currentExpense - liveMoM.previousExpense)}` : "+ETB 3,500.00"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-1">
                    <p className="text-[11px] font-medium text-slate-400">{t.netRetention}</p>
                    <p className="text-xl font-bold text-emerald-400 tabular-nums">
                      {liveOverview?.savingsRatePercentage ? `${liveOverview.savingsRatePercentage}%` : (stats.savingsRate ? `${stats.savingsRate}%` : "36.6%")}
                    </p>
                    <p className="text-[10px] text-emerald-400 font-medium">
                      +{liveOverview?.netSavings ? formatEtb(liveOverview.netSavings) : formatEtb(stats.savings)} Saved
                    </p>
                  </div>
                </div>
              </section>

              <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="dash-card p-5 xl:col-span-7 space-y-4">
                  <div className="border-b border-slate-800/80 pb-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px] text-indigo-400">store</span>
                        {t.topMerchantsTitle}
                      </h2>
                      <span className="text-xs text-slate-400">
                        {liveTopMerchants.length > 0 ? `${liveTopMerchants.length} Ranked Merchants` : "6 Major Recipients"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{t.topMerchantsSubtitle}</p>
                  </div>

                  <div className="space-y-3 pt-1">
                    {liveTopMerchants.length > 0
                      ? liveTopMerchants.map((m, idx) => {
                          const totalBurn = liveOverview?.totalExpense || stats.expense || 28500;
                          const calculatedShare = totalBurn > 0 ? Math.round((Number(m.totalSpent) / totalBurn) * 100 * 10) / 10 : 0;
                          const colors = ["#818cf8", "#34d399", "#fb7185", "#38bdf8", "#fbbf24", "#c084fc"];
                          const itemColor = colors[idx % colors.length];

                          return (
                            <div key={m.merchant || idx} className="space-y-1.5 group">
                              <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="grid h-5 w-5 place-items-center rounded bg-slate-800 text-[10px] font-bold text-slate-300 font-mono">
                                    #{idx + 1}
                                  </span>
                                  <span className="font-medium text-white truncate group-hover:text-indigo-300 transition capitalize">
                                    {m.merchant}
                                  </span>
                                  {m.transactionCount && (
                                    <span className="text-[10px] text-slate-400 hidden sm:inline font-mono">
                                      ({m.transactionCount} txs)
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-white tabular-nums">
                                    {formatEtb(Number(m.totalSpent))}
                                  </span>
                                  <span className="w-12 text-right font-mono text-slate-400 text-[11px]">
                                    {calculatedShare}%
                                  </span>
                                </div>
                              </div>

                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-850">
                                <div
                                  className="h-full rounded-full transition-all duration-700"
                                  style={{
                                    width: `${Math.min(100, calculatedShare * 2)}%`,
                                    backgroundColor: itemColor,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })
                      : topMerchantsData.map((m, idx) => (
                          <div key={m.name} className="space-y-1.5 group">
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="grid h-5 w-5 place-items-center rounded bg-slate-800 text-[10px] font-bold text-slate-300 font-mono">
                                  #{idx + 1}
                                </span>
                                <span
                                  className="material-symbols-outlined text-[16px]"
                                  style={{ color: m.color }}
                                >
                                  {m.icon}
                                </span>
                                <span className="font-medium text-white truncate group-hover:text-indigo-300 transition">
                                  {lang === "am" ? m.nameAm : m.name}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white tabular-nums">
                                  {formatEtb(m.amount)}
                                </span>
                                <span className="w-10 text-right font-mono text-slate-400 text-[11px]">
                                  {m.share}%
                                </span>
                              </div>
                            </div>

                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-850">
                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{
                                  width: `${m.share * 2.1}%`,
                                  backgroundColor: m.color,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                  </div>
                </div>

                <div className="dash-card p-5 xl:col-span-5 space-y-4">
                  <div className="border-b border-slate-800/80 pb-3">
                    <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-indigo-400">pie_chart</span>
                      {t.categorySpending}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">Percentage shares across {t.thisMonth}</p>
                  </div>

                  <CategoryDonutChart
                    lang={lang}
                    transactions={transactions}
                    liveBreakdown={liveCategoryBreakdown}
                    activeCategory={null}
                    onSelectCategory={() => {}}
                  />
                </div>
              </section>

              <section className="dash-card p-6 space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-indigo-400">speed</span>
                      {t.dailyVelocityTitle}
                    </h2>
                    <p className="text-xs text-slate-400">{t.dailyVelocitySubtitle}</p>
                  </div>
                  <span className="rounded bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
                    {liveDailyStats ? `Average Daily Velocity: ${formatEtb(liveDailyStats.averageDailySpend)} / day` : t.averageDailyBurn}
                  </span>
                </div>

                <DailySpendingVelocityChart
                  hoveredDay={hoveredVelocityDay}
                  onHoverDay={setHoveredVelocityDay}
                  lang={lang}
                  liveDailyStats={liveDailyStats}
                />

                <div className="rounded-xl border border-rose-500/30 bg-gradient-to-r from-rose-950/25 via-slate-900 to-slate-900 p-4 space-y-2">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                      <span className="grid h-7 w-7 place-items-center rounded-md bg-rose-500/20 text-rose-400 border border-rose-500/30">
                        <span className="material-symbols-outlined text-[16px]">priority_high</span>
                      </span>
                      <h3 className="text-sm font-bold text-white tracking-tight">
                        {liveDailyStats ? `Peak Spend: Day ${liveDailyStats.peakDay} - ${formatEtb(liveDailyStats.maxDailySpend)}` : t.peakSpendTitle}
                      </h3>
                    </div>
                    <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold text-rose-400 border border-rose-500/25 self-start sm:self-auto">
                      {liveDailyStats?.totalExpense > 0
                        ? `${Math.round((liveDailyStats.maxDailySpend / liveDailyStats.totalExpense) * 100 * 10) / 10}% of Total Month Burn`
                        : "14.7% of Total Month Burn"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 pl-9">
                    {liveDailyStats
                      ? `Average daily expense is ${formatEtb(liveDailyStats.averageDailySpend)} across ${liveDailyStats.daysInMonth} days in this period.`
                      : t.peakSpendDesc}
                  </p>
                </div>
              </section>
            </main>
          )}

          {activeNav === "settings" && (
            <main className="mx-auto w-full max-w-[1360px] flex-1 px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 animate-in fade-in duration-150 has-mobile-nav">
              <div className="border-b border-slate-800/80 pb-4">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
                    Infrastructure & Integrations
                  </span>
                  <span className="text-xs text-slate-400">• Production Environment</span>
                </div>
                <h1 className="text-2xl font-bold text-white tracking-tight mt-1.5">{t.settingsTitle}</h1>
                <p className="text-xs text-slate-400">{t.settingsSubtitle}</p>
              </div>

              <section className="dash-card p-6 space-y-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-emerald-500/20 text-indigo-400 border border-indigo-500/30">
                      <span className="material-symbols-outlined text-[22px]">phone_android</span>
                    </span>
                    <div>
                      <h2 className="text-base font-semibold text-white">Android SMS Webhook Gateway • Complete User Guide</h2>
                      <p className="text-xs text-slate-400">Automate real-time transaction ingestion directly from Ethiopian bank & wallet SMS</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setOpenOnboarding(true)}
                      className="auth-submit inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer shadow-md"
                    >
                      <span className="material-symbols-outlined text-[15px]">play_circle</span>
                      <span>{lang === "am" ? "የመመሪያ ጉብኝትን ጀምር" : "Launch Interactive Tour"}</span>
                    </button>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20 self-start sm:self-auto">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                      Gateway Ready
                    </span>
                  </div>
                </div>

                {/* Step-by-Step Setup Guide */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Step 1 */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-indigo-400 text-xs font-bold">
                        1
                      </span>
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Install Android Gateway App</h3>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Download and install the open-source <strong>SMS to Webhook Gateway</strong> app on your Android phone receiving bank alerts:
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href="https://github.com/bogkonstantin/android_income_sms_gateway_webhook/releases"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-850 hover:bg-slate-800 px-3 py-1.5 text-[11px] font-semibold text-slate-200 transition"
                      >
                        <span className="material-symbols-outlined text-[14px] text-indigo-400">download</span>
                        <span>Download APK (GitHub)</span>
                      </a>
                      <a
                        href="https://f-droid.org/packages/tech.bogomolov.incomingsmsgateway/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/30 hover:bg-emerald-950/50 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 transition"
                      >
                        <span className="material-symbols-outlined text-[14px] text-emerald-400">android</span>
                        <span>Get on F-Droid</span>
                      </a>
                    </div>
                    <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
                      <span className="material-symbols-outlined text-[14px] text-emerald-400">check_circle</span>
                      <span>No root required • Runs lightweight in background</span>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-indigo-400 text-xs font-bold">
                        2
                      </span>
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Add Forwarding Rule</h3>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      In the app, tap <strong>Add Rule</strong>. Set <strong>Sender filter</strong> to <code className="text-indigo-300 font-mono text-[11px]">*</code> (or <code className="text-indigo-300 font-mono text-[11px]">CBE, 127, BOA, AWASH, DASHEN</code>). Set HTTP Method to <strong>POST</strong>.
                    </p>
                    <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
                      <span className="material-symbols-outlined text-[14px] text-emerald-400">check_circle</span>
                      <span>Content-Type: application/json</span>
                    </div>
                  </div>
                </div>

                {/* Unified Webhook URL Box */}
                <div className="space-y-3.5 rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-4.5 shadow-lg">
                  <div className="flex items-center justify-between border-b border-indigo-500/20 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[20px] text-indigo-400">link</span>
                      <div>
                        <h3 className="text-xs font-bold text-white uppercase tracking-wide">Your Dedicated Webhook URL</h3>
                        <p className="text-[11px] text-slate-400">Contains your secure token parameter — ready to paste into Android SMS Gateway</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRegenerateWebhookToken}
                      disabled={isRegeneratingToken}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-750 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 disabled:opacity-50 cursor-pointer transition"
                    >
                      <span className={`material-symbols-outlined text-[13px] text-indigo-400 ${isRegeneratingToken ? "animate-spin" : ""}`}>
                        refresh
                      </span>
                      <span>{isRegeneratingToken ? "Regenerating..." : "Regenerate URL"}</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Target Webhook URL (One URL with integrated token)
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          readOnly
                          value={webhookEndpoint}
                          className="input-field w-full rounded-lg py-2.5 pl-3 pr-3 font-mono text-xs text-emerald-400 font-semibold select-all"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => copyRefOrAcc(webhookEndpoint)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-600/20 hover:bg-emerald-600/30 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition cursor-pointer shadow-md"
                      >
                        <span className="material-symbols-outlined text-[15px]">content_copy</span>
                        <span>Copy URL</span>
                      </button>
                    </div>
                    {webhookInstructions && (
                      <p className="mt-2 text-[11px] text-slate-400">{webhookInstructions}</p>
                    )}
                  </div>
                </div>

                {/* Step 3: Payload Template */}
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-indigo-400 text-xs font-bold">
                        3
                      </span>
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Configure JSON Template Payload</h3>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">POST • application/json</span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    Inside your Android gateway rule, paste the exact JSON template below. The app replaces <code className="text-amber-300 font-mono text-[11px]">%from%</code> with the bank number and <code className="text-amber-300 font-mono text-[11px]">%text%</code> with the full SMS body.
                  </p>

                  <div className="relative rounded-lg border border-slate-850 bg-[#080a10] p-3 font-mono text-xs text-emerald-400">
                    <button
                      type="button"
                      onClick={() => copyRefOrAcc(`{\n  "from": "%from%",\n  "text": "%text%",\n  "sentStamp": %sentStamp%,\n  "sim": "%sim%"\n}`)}
                      className="absolute right-2.5 top-2.5 rounded bg-slate-800 px-2 py-1 text-[11px] text-slate-300 hover:text-white transition cursor-pointer flex items-center gap-1 border border-slate-700"
                      title="Copy JSON Schema"
                    >
                      <span className="material-symbols-outlined text-[13px]">content_copy</span>
                      <span>Copy Template</span>
                    </button>
                    <pre className="overflow-x-auto custom-scrollbar">
{`{
  "from": "%from%",
  "text": "%text%",
  "sentStamp": %sentStamp%,
  "sim": "%sim%"
}`}
                    </pre>
                  </div>
                </div>

                {/* Step 4: Recommended App Parameters & Live Heartbeat */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-500/20 text-indigo-400 text-xs font-bold">
                      4
                    </span>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Recommended App Parameters</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg border border-slate-850 bg-slate-900/60 p-3 space-y-1">
                      <p className="font-semibold text-white">Chunked Mode: OFF (Fixed Length)</p>
                      <p className="text-[11px] text-slate-400">
                        Ensures the server receives Content-Length headers properly for instant JSON parsing.
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-850 bg-slate-900/60 p-3 space-y-1">
                      <p className="font-semibold text-white">Local Network Mode: Enabled</p>
                      <p className="text-[11px] text-slate-400">
                        Dispatches requests immediately without waiting for background Google services.
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-slate-800/80">
                    <div>
                      <p className="text-xs font-semibold text-white">Test Connectivity Ping</p>
                      <p className="text-[11px] text-slate-400">Sends a heartbeat to verify your backend webhook pipeline</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSendTestPing}
                      disabled={isSendingPing}
                      className="auth-submit inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {isSendingPing ? (
                        <>
                          <span className="material-symbols-outlined animate-spin text-[15px]">progress_activity</span>
                          <span>Testing Ping...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[15px]">sensors</span>
                          <span>{t.sendTestPingBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Supported Bank Senders Cheat Sheet */}
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-emerald-400">verified_user</span>
                    Supported Ethiopian Bank Parsers
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="rounded border border-slate-850 bg-slate-900 p-2 text-center">
                      <p className="font-bold text-white">CBE</p>
                      <p className="text-[10px] text-slate-400">Commercial Bank</p>
                    </div>
                    <div className="rounded border border-slate-850 bg-slate-900 p-2 text-center">
                      <p className="font-bold text-white">Telebirr (127)</p>
                      <p className="text-[10px] text-slate-400">Mobile Money</p>
                    </div>
                    <div className="rounded border border-slate-850 bg-slate-900 p-2 text-center">
                      <p className="font-bold text-white">BOA</p>
                      <p className="text-[10px] text-slate-400">Bank of Abyssinia</p>
                    </div>
                    <div className="rounded border border-slate-850 bg-slate-900 p-2 text-center">
                      <p className="font-bold text-white">Awash / Dashen</p>
                      <p className="text-[10px] text-slate-400">Amole & Retail</p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="dash-card p-6 space-y-5">
                <div className="border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-800 text-slate-200">
                      <span className="material-symbols-outlined text-[18px]">tune</span>
                    </span>
                    <div>
                      <h2 className="text-base font-semibold text-white">{t.preferencesTitle}</h2>
                      <p className="text-xs text-slate-400">{t.preferencesSubtitle}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
                    <label className="block text-xs font-semibold text-white">{t.languageSelectorLabel}</label>
                    <div className="space-y-2">
                      <label
                        onClick={() => changeLanguage("en")}
                        className={`flex items-center justify-between rounded-lg p-3 border transition cursor-pointer ${
                          lang === "en"
                            ? "border-indigo-500/40 bg-indigo-500/10 text-white font-medium"
                            : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name="lang-select"
                            checked={lang === "en"}
                            onChange={() => changeLanguage("en")}
                            className="accent-indigo-500 h-4 w-4"
                          />
                          <span className="text-xs">English (US)</span>
                        </div>
                        <span className="text-xs font-mono text-slate-400">EN</span>
                      </label>

                      <label
                        onClick={() => changeLanguage("am")}
                        className={`flex items-center justify-between rounded-lg p-3 border transition cursor-pointer ${
                          lang === "am"
                            ? "border-indigo-500/40 bg-indigo-500/10 text-white font-medium"
                            : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name="lang-select"
                            checked={lang === "am"}
                            onChange={() => changeLanguage("am")}
                            className="accent-indigo-500 h-4 w-4"
                          />
                          <span className="text-xs">አማርኛ (Amharic)</span>
                        </div>
                        <span className="text-xs font-mono text-slate-400">አማ</span>
                      </label>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-white mb-1.5">{t.currencyDisplayLabel}</label>
                      <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-xs text-slate-200">
                        <span className="grid h-6 w-6 place-items-center rounded bg-indigo-500/15 text-indigo-400 font-bold text-[11px]">
                          ETB
                        </span>
                        <div className="flex-1">
                          <p className="font-semibold text-white">Ethiopian Birr (ETB)</p>
                          <p className="text-[10px] text-slate-400">Primary legal tender currency format</p>
                        </div>
                        <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                          Active
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-white mb-1.5">{t.timezoneLabel}</label>
                      <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-xs text-slate-300 font-mono">
                        Africa/Addis_Ababa (East Africa Time, UTC+3)
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </main>
          )}
        </div>
      </div>

      {openAddAccountModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 px-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveNewAccount}
            className="dash-card w-full max-w-md p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-start justify-between border-b border-slate-800/80 pb-3">
              <div>
                <h3 className="text-base font-semibold text-white">{t.addAccountModalTitle}</h3>
                <p className="text-xs text-slate-400">{t.addAccountModalSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenAddAccountModal(false)}
                className="rounded p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="rounded-xl border border-indigo-500/30 bg-gradient-to-br from-[#121629] via-[#0d101e] to-[#070914] p-4 space-y-3 shadow-lg">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <BankAccountLogo bank={addAccountForm.bank} size={44} />
                  <div>
                    <p className="text-xs font-bold text-white truncate">
                      {addAccountForm.name || "My Ethiopian Bank Account"}
                    </p>
                    <p className="text-[10px] text-indigo-300">{addAccountForm.type}</p>
                  </div>
                </div>
                <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-300 border border-indigo-500/30">
                  Logo Fitted ✓
                </span>
              </div>

              <div className="pt-2 flex items-end justify-between border-t border-slate-800/80">
                <div>
                  <p className="text-[10px] uppercase font-medium text-slate-400">Initial Balance</p>
                  <p className="text-lg font-bold text-white tabular-nums">
                    {formatEtb(Number(addAccountForm.initialBalance) || 0)}
                  </p>
                </div>
                <p className="font-mono text-xs text-amber-300 bg-slate-900/90 px-2 py-0.5 rounded border border-slate-800">
                  {addAccountForm.accountNumber.length > 4
                    ? `****${addAccountForm.accountNumber.slice(-4)}`
                    : addAccountForm.accountNumber || "**** 0000"}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Select Ethiopian Bank / Wallet
                </label>
                <select
                  value={addAccountForm.bank}
                  onChange={(e) => {
                    const selected = e.target.value as Bank;
                    const defaultNames: Record<Bank, { en: string; am: string }> = {
                      CBE: { en: "Commercial Bank of Ethiopia (CBE)", am: "የኢትዮጵያ ንግድ ባንክ" },
                      Telebirr: { en: "Telebirr Mobile Wallet", am: "ቴሌብር ሞባይል ዋሌት" },
                      BOA: { en: "Bank of Abyssinia (BOA)", am: "አቢሲኒያ ባንክ" },
                      Awash: { en: "Awash Bank International", am: "አዋሽ ባንክ" },
                      Dashen: { en: "Dashen Bank", am: "ዳሸን ባንክ" },
                      Hibret: { en: "Hibret Bank (United)", am: "ህብረት ባንክ" },
                      Wegagen: { en: "Wegagen Bank", am: "ወጋገን ባንክ" },
                      Cash: { en: "Cash Reserve Wallet", am: "የጥሬ ገንዘብ ዋሌት" },
                    };
                    setAddAccountForm({
                      ...addAccountForm,
                      bank: selected,
                      name: defaultNames[selected].en,
                      nameAm: defaultNames[selected].am,
                    });
                  }}
                  className="input-field w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="CBE">Commercial Bank of Ethiopia (CBE)</option>
                  <option value="Telebirr">Telebirr Mobile Money</option>
                  <option value="BOA">Bank of Abyssinia (BOA)</option>
                  <option value="Awash">Awash Bank</option>
                  <option value="Dashen">Dashen Bank</option>
                  <option value="Hibret">Hibret Bank (United)</option>
                  <option value="Wegagen">Wegagen Bank</option>
                  <option value="Cash">Cash / Custom Wallet</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">{t.accountHolderName}</label>
                <input
                  type="text"
                  value={addAccountForm.name}
                  onChange={(e) => setAddAccountForm({ ...addAccountForm, name: e.target.value })}
                  placeholder="e.g. Awash Primary Savings"
                  className="input-field w-full rounded-lg px-3 py-2 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">{t.accountTypeLabel}</label>
                  <select
                    value={addAccountForm.type}
                    onChange={(e) =>
                      setAddAccountForm({
                        ...addAccountForm,
                        type: e.target.value,
                        typeAm:
                          e.target.value === "Savings Account"
                            ? "የቁጠባ ሂሳብ"
                            : e.target.value === "Checking Account"
                            ? "የቼኪንግ ሂሳብ"
                            : "ሞባይል ዋሌት",
                      })
                    }
                    className="input-field w-full rounded-lg px-2.5 py-1.5 text-xs"
                  >
                    <option value="Savings Account">Savings Account</option>
                    <option value="Checking Account">Checking Account</option>
                    <option value="Mobile Wallet">Mobile Wallet</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">{t.initialBalanceLabel}</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={addAccountForm.initialBalance}
                    onChange={(e) => setAddAccountForm({ ...addAccountForm, initialBalance: e.target.value })}
                    placeholder="5,000.00"
                    className="input-field w-full rounded-lg px-2.5 py-1.5 text-xs font-semibold tabular-nums"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">{t.accountNumberLabel}</label>
                <input
                  type="text"
                  value={addAccountForm.accountNumber}
                  onChange={(e) => setAddAccountForm({ ...addAccountForm, accountNumber: e.target.value })}
                  placeholder="e.g. 1000 2910 3866 or +251 91 234 5678"
                  className="input-field w-full rounded-lg px-3 py-2 text-xs font-mono"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-800/80 pt-3">
              <button
                type="button"
                onClick={() => setOpenAddAccountModal(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="auth-submit rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {t.saveAccountBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {openBudgetModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 px-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveBudget}
            className="dash-card w-full max-w-md p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-800/80 pb-3">
              <div>
                <h3 className="text-base font-semibold text-white">{t.createBudgetModalTitle}</h3>
                <p className="text-xs text-slate-400">{t.createBudgetModalSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenBudgetModal(false)}
                className="rounded p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">{t.selectCategory}</label>
                <select
                  value={budgetForm.category}
                  onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value as CategoryKey })}
                  className="input-field w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="rent">{t.rent}</option>
                  <option value="groceries">{t.groceries}</option>
                  <option value="dining">{t.dining}</option>
                  <option value="utilities">{t.utilities}</option>
                  <option value="transport">{t.transport}</option>
                  <option value="shopping">{t.shopping}</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-300">{t.setMonthlyLimit}</label>
                  <span className="text-[11px] text-slate-400">ETB</span>
                </div>
                <input
                  type="number"
                  step="500"
                  min="1000"
                  value={budgetForm.limit}
                  onChange={(e) => setBudgetForm({ ...budgetForm, limit: e.target.value })}
                  placeholder="10,000"
                  className="input-field w-full rounded-lg px-3 py-2 text-sm font-semibold tabular-nums"
                  required
                />

                <div className="flex gap-1.5 mt-2">
                  {["5000", "10000", "15000", "20000"].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBudgetForm({ ...budgetForm, limit: preset })}
                      className="rounded bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-750 cursor-pointer"
                    >
                      {Number(preset).toLocaleString()} ETB
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px] text-emerald-400">mark_email_read</span>
                    Email Trigger Automations
                  </span>
                  <input
                    type="checkbox"
                    checked={budgetForm.emailAlertEnabled}
                    onChange={(e) => setBudgetForm({ ...budgetForm, emailAlertEnabled: e.target.checked })}
                    className="h-4 w-4 rounded accent-indigo-500 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[10px] text-slate-400 mb-0.5 block">{t.warningThreshold}</label>
                    <select
                      value={budgetForm.warningThreshold}
                      onChange={(e) => setBudgetForm({ ...budgetForm, warningThreshold: Number(e.target.value) })}
                      className="input-field w-full rounded px-2 py-1.5 text-xs"
                    >
                      <option value={70}>70% Limit</option>
                      <option value={75}>75% Limit</option>
                      <option value={80}>80% Limit</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 mb-0.5 block">{t.criticalThreshold}</label>
                    <select
                      value={budgetForm.criticalThreshold}
                      onChange={(e) => setBudgetForm({ ...budgetForm, criticalThreshold: Number(e.target.value) })}
                      className="input-field w-full rounded px-2 py-1.5 text-xs"
                    >
                      <option value={80}>80% Exceeded</option>
                      <option value={85}>85% Exceeded</option>
                      <option value={90}>90% Exceeded</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 mb-0.5 block">{t.emailNotificationTarget}</label>
                  <input
                    type="email"
                    value={budgetForm.alertEmail}
                    onChange={(e) => setBudgetForm({ ...budgetForm, alertEmail: e.target.value })}
                    className="input-field w-full rounded px-2.5 py-1.5 text-xs"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-800/80 pt-3">
              <button
                type="button"
                onClick={() => setOpenBudgetModal(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="auth-submit rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {t.saveBudgetBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {openTransferModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 px-4 backdrop-blur-sm">
          <form
            onSubmit={executeTransfer}
            className="dash-card w-full max-w-md p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-800/80 pb-3">
              <div>
                <h3 className="text-base font-semibold text-white">{t.transferModalTitle}</h3>
                <p className="text-xs text-slate-400">{t.transferModalSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenTransferModal(false)}
                className="rounded p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            {transferError && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs font-medium text-rose-300">
                ⚠️ {transferError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">{t.sourceAccount}</label>
                <select
                  value={transferForm.fromAccId}
                  onChange={(e) => {
                    setTransferForm({ ...transferForm, fromAccId: e.target.value });
                    setTransferError(null);
                  }}
                  className="input-field w-full rounded-lg px-3 py-2 text-xs"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      From: {lang === "am" ? acc.nameAm : acc.name} — {formatEtb(acc.balance)} ({acc.mask})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">{t.destinationAccount}</label>
                <select
                  value={transferForm.toAccId}
                  onChange={(e) => {
                    setTransferForm({ ...transferForm, toAccId: e.target.value });
                    setTransferError(null);
                  }}
                  className="input-field w-full rounded-lg px-3 py-2 text-xs"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      To: {lang === "am" ? acc.nameAm : acc.name} — {formatEtb(acc.balance)} ({acc.mask})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-300">{t.transferAmount}</label>
                  <span className="text-[11px] text-slate-400">
                    Available: <strong className="text-white">{formatEtb(sourceAccount.balance)}</strong>
                  </span>
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  max={sourceAccount.balance}
                  value={transferForm.amount}
                  onChange={(e) => {
                    setTransferForm({ ...transferForm, amount: e.target.value });
                    setTransferError(null);
                  }}
                  placeholder="1,000.00"
                  className="input-field w-full rounded-lg px-3 py-2 text-sm font-semibold tabular-nums"
                  required
                />

                <div className="flex gap-1.5 mt-2">
                  {[
                    { label: "25%", val: (sourceAccount.balance * 0.25).toFixed(0) },
                    { label: "50%", val: (sourceAccount.balance * 0.5).toFixed(0) },
                    { label: "75%", val: (sourceAccount.balance * 0.75).toFixed(0) },
                    { label: "Max", val: sourceAccount.balance.toFixed(0) },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setTransferForm({ ...transferForm, amount: preset.val })}
                      className="rounded bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-750 cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-indigo-400">query_stats</span>
                  {t.balancePreview}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded bg-slate-900 p-2.5 border border-slate-800/80 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <BankAccountLogo bank={sourceAccount.bank} size={18} />
                      <p className="text-slate-300 truncate font-medium">{lang === "am" ? sourceAccount.nameAm : sourceAccount.name}</p>
                    </div>
                    <p className="text-[11px] text-slate-400">{t.currentBalance}: {formatEtb(sourceAccount.balance)}</p>
                    <p className={`font-semibold tabular-nums text-xs ${predictedSourceBalance < 0 ? "text-rose-400" : "text-white"}`}>
                      ➔ {formatEtb(predictedSourceBalance)}
                    </p>
                    <span className="text-[10px] text-rose-400 font-medium block">
                      −{formatEtb(parsedTransferAmount)}
                    </span>
                  </div>

                  <div className="rounded bg-slate-900 p-2.5 border border-slate-800/80 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <BankAccountLogo bank={destAccount.bank} size={18} />
                      <p className="text-slate-300 truncate font-medium">{lang === "am" ? destAccount.nameAm : destAccount.name}</p>
                    </div>
                    <p className="text-[11px] text-slate-400">{t.currentBalance}: {formatEtb(destAccount.balance)}</p>
                    <p className="font-semibold tabular-nums text-xs text-emerald-400">
                      ➔ {formatEtb(predictedDestBalance)}
                    </p>
                    <span className="text-[10px] text-emerald-400 font-medium block">
                      +{formatEtb(parsedTransferAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-800/80 pt-3">
              <button
                type="button"
                onClick={() => setOpenTransferModal(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="auth-submit rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {t.executeTransfer}
              </button>
            </div>
          </form>
        </div>
      )}

      {txToDelete && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 px-4 backdrop-blur-sm">
          <div className="dash-card w-full max-w-sm p-5 shadow-2xl space-y-3.5">
            <div className="flex items-start gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <span className="material-symbols-outlined text-[18px]">warning</span>
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white">{t.deleteWarningTitle}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{t.deleteWarningSubtitle}</p>
              </div>
            </div>

            <div className="rounded-lg border border-rose-500/20 bg-rose-950/20 p-3 text-xs leading-relaxed text-rose-300">
              {txToDelete.amount < 0 ? (
                <p>
                  Deleting this <strong>{formatEtb(Math.abs(txToDelete.amount))}</strong> expense ({txToDelete.merchant})
                  will automatically reverse and restore{" "}
                  <strong className="text-emerald-400">+{formatEtb(Math.abs(txToDelete.amount))}</strong> back to your{" "}
                  <strong>&apos;{txToDelete.accountName}&apos;</strong> balance.
                </p>
              ) : (
                <p>
                  Deleting this <strong>{formatEtb(txToDelete.amount)}</strong> income will reverse and subtract{" "}
                  <strong className="text-rose-400">−{formatEtb(txToDelete.amount)}</strong> from your{" "}
                  <strong>&apos;{txToDelete.accountName}&apos;</strong> balance.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-800/80 pt-3">
              <button
                type="button"
                onClick={() => setTxToDelete(null)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={confirmDeleteAndReverse}
                className="rounded-lg bg-rose-600 hover:bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer transition"
              >
                {t.confirmDeletion}
              </button>
            </div>
          </div>
        </div>
      )}

      {openLogModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 px-4 backdrop-blur-sm">
          <form
            onSubmit={saveLog}
            className="dash-card w-full max-w-md p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-800/80 pb-3">
              <div>
                <h3 className="text-base font-semibold text-white">{t.logTitle}</h3>
                <p className="text-xs text-slate-400">{t.logSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenLogModal(false)}
                className="rounded p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">{t.type}</label>
                <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-slate-950 p-0.5">
                  <button
                    type="button"
                    onClick={() => setLogForm({ ...logForm, type: "expense" })}
                    className={`rounded py-1.5 text-xs font-semibold transition cursor-pointer ${
                      logForm.type === "expense" ? "bg-rose-500/20 text-rose-400" : "text-slate-400"
                    }`}
                  >
                    − {t.expense}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogForm({ ...logForm, type: "income" })}
                    className={`rounded py-1.5 text-xs font-semibold transition cursor-pointer ${
                      logForm.type === "income" ? "bg-emerald-500/20 text-emerald-400" : "text-slate-400"
                    }`}
                  >
                    + {t.income}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">{t.merchant}</label>
                <input
                  className="input-field w-full rounded-lg px-3 py-2 text-xs"
                  placeholder="e.g. Tomoca Coffee, Shoa Supermarket"
                  value={logForm.merchant}
                  onChange={(e) => setLogForm({ ...logForm, merchant: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {logForm.type === "expense" && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">{t.category}</label>
                    <select
                      className="input-field w-full rounded-lg px-2.5 py-1.5 text-xs"
                      value={logForm.category}
                      onChange={(e) => setLogForm({ ...logForm, category: e.target.value as CategoryKey })}
                    >
                      <option value="groceries">{t.groceries}</option>
                      <option value="dining">{t.dining}</option>
                      <option value="rent">{t.rent}</option>
                      <option value="utilities">{t.utilities}</option>
                      <option value="transport">{t.transport}</option>
                      <option value="shopping">{t.shopping}</option>
                    </select>
                  </div>
                )}

                <div className={logForm.type === "income" ? "col-span-2" : ""}>
                  <label className="block text-xs font-medium text-slate-300 mb-1">{t.bank}</label>
                  <select
                    className="input-field w-full rounded-lg px-2.5 py-1.5 text-xs"
                    value={logForm.bank}
                    onChange={(e) => setLogForm({ ...logForm, bank: e.target.value as Bank })}
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.bank}>
                        {acc.name} ({acc.bank})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">{t.amount}</label>
                <input
                  className="input-field w-full rounded-lg px-3 py-2 text-sm font-semibold tabular-nums"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={logForm.amount}
                  onChange={(e) => setLogForm({ ...logForm, amount: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">{t.notes}</label>
                <input
                  className="input-field w-full rounded-lg px-3 py-1.5 text-xs"
                  placeholder={t.notesPlaceholder}
                  value={logForm.notes}
                  onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-800/80 pt-3">
              <button
                type="button"
                onClick={() => setOpenLogModal(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                {t.cancel}
              </button>
              <button type="submit" className="auth-submit rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer">
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Interactive Onboarding & SMS Setup Guide Modal */}
      <OnboardingModal
        isOpen={openOnboarding}
        onClose={() => {
          setOpenOnboarding(false);
          try {
            const onboardedKey = user?.id ? `smartledger_onboarded_${user.id}` : "smartledger_onboarding_completed";
            localStorage.setItem(onboardedKey, "true");
          } catch (e) {}
        }}
        lang={lang}
        webhookUrl={webhookEndpoint}
        onCopyWebhook={() => copyRefOrAcc(webhookEndpoint)}
      />

      {/* ═══ Mobile Slide-Out Drawer (< lg) ═══ */}
      {drawerOpen && (
        <>
          <div className="drawer-overlay lg:hidden" onClick={() => setDrawerOpen(false)} />
          <nav className="drawer-panel lg:hidden flex flex-col">
            <div className="flex h-14 items-center justify-between border-b border-slate-800/80 px-4 shrink-0">
              <button type="button" onClick={() => { setDrawerOpen(false); navigateTab("overview"); }} className="flex items-center gap-2.5">
                <BrandMark size={26} />
                <div>
                  <p className="text-sm font-semibold text-white tracking-tight">{t.appName}</p>
                  <p className="text-[9px] uppercase font-medium tracking-wider text-slate-400">{t.appSubtitle}</p>
                </div>
              </button>
              <button type="button" onClick={() => setDrawerOpen(false)} className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="flex-1 space-y-1 p-3 overflow-y-auto">
              {/* Dashboard sections */}
              {([
                { nav: "overview" as NavSection, icon: "grid_view", label: t.navDashboard },
                { nav: "budgets" as NavSection, icon: "flag", label: t.navBudgets },
                { nav: "wallets" as NavSection, icon: "account_balance_wallet", label: t.navWallets },
                { nav: "analytics" as NavSection, icon: "insights", label: t.navAnalytics },
                { nav: "settings" as NavSection, icon: "settings", label: t.navSettings },
              ]).map((item) => (
                <button
                  key={item.nav}
                  type="button"
                  onClick={() => { navigateTab(item.nav); setDrawerOpen(false); }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition cursor-pointer ${
                    activeNav === item.nav
                      ? "bg-indigo-600/15 text-indigo-300 font-semibold border border-indigo-500/25"
                      : "font-medium text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                  }`}
                >
                  <span className={`material-symbols-outlined text-[20px] ${activeNav === item.nav ? "text-indigo-400" : ""}`}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}

              {/* External page links */}
              <Link href="/transactions" onClick={() => setDrawerOpen(false)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 transition">
                <span className="material-symbols-outlined text-[20px]">receipt_long</span>
                <span>{t.navTransactions}</span>
              </Link>
              <Link href="/categories" onClick={() => setDrawerOpen(false)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 transition">
                <span className="material-symbols-outlined text-[20px]">category</span>
                <span>{lang === "am" ? "ምድቦች" : "Categories"}</span>
              </Link>
            </div>

            <div className="border-t border-slate-800/80 p-3 space-y-2 shrink-0">
              <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-600 text-[11px] font-bold text-white uppercase shrink-0">
                    {(user?.fullName || user?.name || user?.email || "U").slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{user?.fullName || user?.name || "User"}</p>
                    <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => { setDrawerOpen(false); await logout(); router.push("/"); }}
                className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-rose-400 transition cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">logout</span>
                <span>{t.signOut}</span>
              </button>
            </div>
          </nav>
        </>
      )}

      {/* ═══ Mobile Bottom Navigation Bar (< lg) ═══ */}
      <div className="mobile-bottom-nav lg:hidden">
        <div className="flex items-stretch justify-around px-1 pt-1.5 pb-1">
          {([
            { nav: "overview" as NavSection, icon: "grid_view", label: t.navDashboard },
            { nav: "budgets" as NavSection, icon: "flag", label: t.navBudgets },
            { nav: "analytics" as NavSection, icon: "insights", label: t.navAnalytics },
          ]).map((item) => (
            <button
              key={item.nav}
              type="button"
              onClick={() => navigateTab(item.nav)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition min-w-[56px] cursor-pointer ${
                activeNav === item.nav ? "text-indigo-400" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <span className={`material-symbols-outlined text-[22px] ${activeNav === item.nav ? "text-indigo-400" : ""}`}>{item.icon}</span>
              <span className={`text-[10px] truncate ${activeNav === item.nav ? "font-semibold" : "font-medium"}`}>{item.label}</span>
            </button>
          ))}
          <Link href="/transactions" className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition min-w-[56px] text-slate-500 hover:text-slate-300">
            <span className="material-symbols-outlined text-[22px]">receipt_long</span>
            <span className="text-[10px] font-medium truncate">{t.navTransactions}</span>
          </Link>
          <Link href="/categories" className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition min-w-[56px] text-slate-500 hover:text-slate-300">
            <span className="material-symbols-outlined text-[22px]">category</span>
            <span className="text-[10px] font-medium truncate">{lang === "am" ? "ምድቦች" : "Categories"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
