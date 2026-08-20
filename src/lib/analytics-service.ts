import { apiRequest } from "./api";

export interface CashFlowOverview {
  month: number;
  year: number;
  currency: string;
  totalIncome: number;
  totalExpense: number;
  netSavings: number;
  savingsRatePercentage: number;
}

export interface CategoryBreakdownItem {
  categoryName: string;
  totalSpent: number;
  percentage: number;
}

export interface AnnualTrendMonth {
  month: number;
  totalIncome: number;
  totalExpense: number;
  netSavings: number;
}

export interface MoMComparison {
  currentPeriod: { month: number; year: number };
  previousPeriod: { month: number; year: number };
  currentExpense: number;
  previousExpense: number;
  expenseChangePercentage: number;
  currentIncome: number;
  previousIncome: number;
  incomeChangePercentage: number;
  status: "SPENDING_DECREASED" | "SPENDING_INCREASED";
}

export interface TopMerchantItem {
  merchant: string;
  totalSpent: number;
  transactionCount: number;
}

export interface DailySpendItem {
  day: number;
  dailySpent: number;
}

export interface DailyStats {
  month: number;
  year: number;
  daysInMonth: number;
  totalExpense: number;
  averageDailySpend: number;
  maxDailySpend: number;
  peakDay: number;
  dailyBreakdown: DailySpendItem[];
}

export const analyticsService = {
  async getOverview(month: number, year: number): Promise<CashFlowOverview> {
    return apiRequest<CashFlowOverview>(
      `/api/transactions/analytics/overview?month=${month}&year=${year}`,
      { method: "GET" }
    );
  },

  async getCategoryBreakdown(month: number, year: number): Promise<CategoryBreakdownItem[]> {
    return apiRequest<CategoryBreakdownItem[]>(
      `/api/transactions/analytics/category-breakdown?month=${month}&year=${year}`,
      { method: "GET" }
    );
  },

  async getTrends(year: number): Promise<AnnualTrendMonth[]> {
    return apiRequest<AnnualTrendMonth[]>(
      `/api/transactions/analytics/trends?year=${year}`,
      { method: "GET" }
    );
  },

  async getMoM(month: number, year: number): Promise<MoMComparison> {
    return apiRequest<MoMComparison>(
      `/api/transactions/analytics/mom?month=${month}&year=${year}`,
      { method: "GET" }
    );
  },

  async getTopMerchants(month: number, year: number, limit: number = 5): Promise<TopMerchantItem[]> {
    return apiRequest<TopMerchantItem[]>(
      `/api/transactions/analytics/top-merchants?month=${month}&year=${year}&limit=${limit}`,
      { method: "GET" }
    );
  },

  async getDailyStats(month: number, year: number): Promise<DailyStats> {
    return apiRequest<DailyStats>(
      `/api/transactions/analytics/daily-stats?month=${month}&year=${year}`,
      { method: "GET" }
    );
  },
};
