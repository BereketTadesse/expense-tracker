import { apiRequest } from "./api";

export type CategoryType = "EXPENSE" | "INCOME";

export interface CategoryItem {
  id: string;
  name: string;
  type: CategoryType;
  isDefault?: boolean;
  createdAt?: string;
  [key: string]: any;
}

export interface CreateCategoryDto {
  name: string;
  type?: CategoryType;
}

export interface UpdateCategoryDto {
  name?: string;
  type?: CategoryType;
}

export const categoriesService = {
  async getAll(): Promise<CategoryItem[]> {
    return apiRequest<CategoryItem[]>("/api/categories", { method: "GET" });
  },

  async getById(id: string): Promise<CategoryItem> {
    return apiRequest<CategoryItem>(`/api/categories/${id}`, { method: "GET" });
  },

  async create(data: CreateCategoryDto): Promise<CategoryItem> {
    return apiRequest<CategoryItem>("/api/categories", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async update(id: string, data: UpdateCategoryDto): Promise<CategoryItem> {
    return apiRequest<CategoryItem>(`/api/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async delete(id: string): Promise<{ success?: boolean; message?: string }> {
    return apiRequest(`/api/categories/${id}`, { method: "DELETE" });
  },
};
