import { apiRequest, removeStoredToken, setStoredToken } from "./api";

export interface UserProfile {
  id?: string | number;
  _id?: string;
  email: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  role?: string;
  createdAt?: string;
  [key: string]: any;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  fullName: string;
  email: string;
  password: string;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  access_token?: string;
  token?: string;
  accessToken?: string;
  user?: UserProfile;
  message?: string;
  [key: string]: any;
}

export const authService = {
  async register(data: RegisterDto): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        password: data.password,
      }),
    });
  },

  async login(credentials: LoginDto): Promise<{ token: string; user?: UserProfile; raw: AuthResponse }> {
    const res = await apiRequest<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: credentials.email.trim(),
        password: credentials.password,
      }),
    });

    const token = res.access_token || res.token || res.accessToken || (typeof res === "string" ? res : "");
    if (token) {
      setStoredToken(token);
    }

    return {
      token,
      user: res.user,
      raw: res,
    };
  },

  async forgotPassword(data: ForgotPasswordDto): Promise<{ message?: string; [key: string]: any }> {
    return apiRequest<{ message?: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({
        email: data.email.trim(),
      }),
    });
  },

  async resetPassword(data: ResetPasswordDto): Promise<{ message?: string; [key: string]: any }> {
    return apiRequest<{ message?: string }>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: data.token.trim(),
        password: data.password,
        confirmPassword: data.confirmPassword,
      }),
    });
  },

  async getProfile(): Promise<UserProfile> {
    return apiRequest<UserProfile>("/api/auth/profile", {
      method: "GET",
    });
  },

  async logout(): Promise<void> {
    try {
      await apiRequest("/api/auth/logout", {
        method: "POST",
      });
    } catch (err) {
      console.warn("Backend logout notification warning:", err);
    } finally {
      removeStoredToken();
    }
  },
};
