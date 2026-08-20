import { apiRequest } from "./api";

export type BudgetStatus = "ON_TRACK" | "WARNING" | "EXCEEDED";

export interface BudgetItemSummary {
  budgetId: number | string;
  categoryId: string;
  categoryName: string;
  budgetLimit: number;
  spent: number;
  remaining: number;
  progressPercentage: number;
  status: BudgetStatus;
}

export interface MonthlyBudgetSummary {
  month: number;
  year: number;
  totalBudget: number;
  totalSpent: number;
  totalRemaining: number;
  overallProgress: number;
  budgets: BudgetItemSummary[];
}

export interface CreateBudgetDto {
  categoryId: string;
  amount: number;
  month: number;
  year: number;
  week?: number;
}

export interface UpdateBudgetDto {
  amount: number;
}

export const budgetsService = {
  async getMonthlySummary(month: number, year: number): Promise<MonthlyBudgetSummary> {
    return apiRequest<MonthlyBudgetSummary>(`/api/budgets/summary?month=${month}&year=${year}`, {
      method: "GET",
    });
  },

  async getWeeklySummary(week: number, month: number, year: number): Promise<any> {
    return apiRequest<any>(`/api/budgets/summary/weekly?week=${week}&month=${month}&year=${year}`, {
      method: "GET",
    });
  },

  async create(data: CreateBudgetDto): Promise<any> {
    return apiRequest("/api/budgets", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async update(id: string | number, data: UpdateBudgetDto): Promise<any> {
    return apiRequest(`/api/budgets/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async delete(id: string | number): Promise<{ success?: boolean; message?: string }> {
    return apiRequest(`/api/budgets/${id}`, { method: "DELETE" });
  },
};
