import { apiRequest } from "./api";

export type AccountType = "CHECKING" | "MOBILE_WALLET" | "CASH" | "SAVINGS" | "CREDIT";

export interface AccountItem {
  id: string;
  name: string;
  type: AccountType;
  balance: number | string;
  currency: string;
  senderHeader?: string;
  accountMask?: string;
  createdAt?: string;
  [key: string]: any;
}

export interface AccountsSummary {
  totalBalance: number;
  currency: string;
  accountCount: number;
}

export interface CreateAccountDto {
  name: string;
  type: AccountType;
  balance?: number;
  currency?: string;
  senderHeader?: string;
  accountMask?: string;
}

export interface UpdateAccountDto {
  name?: string;
  balance?: number;
  senderHeader?: string;
  accountMask?: string;
}

export interface TransferDto {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
}

export interface TransferResponse {
  success: boolean;
  message: string;
  data: {
    fromAccount: { name: string; newBalance: number };
    toAccount: { name: string; newBalance: number };
    amount: number;
  };
}

export const accountsService = {
  async getAll(): Promise<AccountItem[]> {
    return apiRequest<AccountItem[]>("/api/accounts", { method: "GET" });
  },

  async getSummary(): Promise<AccountsSummary> {
    return apiRequest<AccountsSummary>("/api/accounts/summary", { method: "GET" });
  },

  async getById(id: string): Promise<AccountItem> {
    return apiRequest<AccountItem>(`/api/accounts/${id}`, { method: "GET" });
  },

  async create(data: CreateAccountDto): Promise<AccountItem> {
    return apiRequest<AccountItem>("/api/accounts", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async update(id: string, data: UpdateAccountDto): Promise<AccountItem> {
    return apiRequest<AccountItem>(`/api/accounts/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async transfer(data: TransferDto): Promise<TransferResponse> {
    return apiRequest<TransferResponse>("/api/accounts/transfer", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async delete(id: string): Promise<{ success?: boolean; message?: string }> {
    return apiRequest(`/api/accounts/${id}`, { method: "DELETE" });
  },
};
