import { apiRequest } from "./api";

export interface TransactionAccount {
  id: string;
  name: string;
  balance?: number | string;
}

export interface TransactionCategory {
  id: string;
  name: string;
}

export interface TransactionItem {
  id: string;
  amount: number;
  type: "EXPENSE" | "INCOME";
  description?: string;
  note?: string;
  date: string;
  account?: TransactionAccount;
  category?: TransactionCategory;
  createdAt?: string;
  [key: string]: any;
}

export interface TransactionsCursorMeta {
  limit: number;
  hasMore: boolean;
  nextCursor?: string;
  prevCursor?: string;
}

export interface TransactionsListResponse {
  data: TransactionItem[];
  meta: TransactionsCursorMeta;
}

export interface GetTransactionsFilter {
  limit?: number;
  beforeCursor?: string;
  afterCursor?: string;
  type?: "EXPENSE" | "INCOME" | "all";
  accountId?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export interface CreateTransactionDto {
  amount: number;
  type: "EXPENSE" | "INCOME";
  accountId: string;
  categoryId?: string;
  note?: string;
}

export interface DeleteTransactionResponse {
  success: boolean;
  message: string;
  data: {
    deletedTransactionId: string;
    accountName: string;
    reversedAmount: number;
    reversalType: "EXPENSE" | "INCOME";
    newAccountBalance: number;
  };
}

export const transactionsService = {
  async getAll(filter: GetTransactionsFilter = {}): Promise<TransactionsListResponse> {
    const params = new URLSearchParams();
    if (filter.limit) params.set("limit", String(filter.limit));
    if (filter.beforeCursor) params.set("beforeCursor", filter.beforeCursor);
    if (filter.afterCursor) params.set("afterCursor", filter.afterCursor);
    if (filter.type && filter.type !== "all") params.set("type", filter.type);
    if (filter.accountId && filter.accountId !== "all") params.set("accountId", filter.accountId);
    if (filter.categoryId && filter.categoryId !== "all") params.set("categoryId", filter.categoryId);
    if (filter.startDate) params.set("startDate", filter.startDate);
    if (filter.endDate) params.set("endDate", filter.endDate);
    if (filter.search?.trim()) params.set("search", filter.search.trim());

    const qs = params.toString();
    const endpoint = `/api/transactions${qs ? `?${qs}` : ""}`;
    return apiRequest<TransactionsListResponse>(endpoint, { method: "GET" });
  },

  async create(data: CreateTransactionDto): Promise<TransactionItem> {
    return apiRequest<TransactionItem>("/api/transactions", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async delete(id: string): Promise<DeleteTransactionResponse> {
    return apiRequest<DeleteTransactionResponse>(`/api/transactions/${id}`, {
      method: "DELETE",
    });
  },
};
