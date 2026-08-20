import { apiRequest } from "./api";

export interface WebhookTokenResponse {
  webhookToken: string;
  webhookUrl: string;
  instructions: string;
}

export interface SmsIngestDto {
  from: string;
  text: string;
  sentStamp: number;
}

export interface SmsIngestResponse {
  success: boolean;
  message: string;
  transactionId?: string;
  amount?: number;
  type?: "EXPENSE" | "INCOME";
  account?: string;
  newBalance?: number;
}

export const webhookService = {
  async getWebhookToken(): Promise<WebhookTokenResponse> {
    return apiRequest<WebhookTokenResponse>("/api/auth/webhook-token", { method: "GET" });
  },

  async regenerateWebhookToken(): Promise<WebhookTokenResponse> {
    return apiRequest<WebhookTokenResponse>("/api/auth/webhook-token/regenerate", { method: "POST" });
  },

  async ingestSms(token: string, data: SmsIngestDto): Promise<SmsIngestResponse> {
    return apiRequest<SmsIngestResponse>(`/api/webhook/sms?token=${encodeURIComponent(token)}`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async sendHeartbeat(data: { status: string; battery?: number } = { status: "online", battery: 95 }): Promise<any> {
    return apiRequest("/api/webhook/sms/heartbeat", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};
