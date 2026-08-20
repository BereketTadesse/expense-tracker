"use client";

import BrandMark from "@/components/BrandMark";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useMemo, useState } from "react";

function passwordStrength(password: string) {
  let score = 0;
  if (password.length >= 6) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const labels = ["Too weak", "Weak", "Fair", "Strong", "Excellent"];
  const colors = ["#ffb4ab", "#ffb4ab", "#e8c36a", "#4edea3", "#4edea3"];
  return {
    score,
    label: password ? labels[score] : "",
    color: colors[score],
    width: `${(score / 4) * 100}%`,
  };
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const { resetPassword } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const strength = useMemo(() => passwordStrength(password), [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token.trim()) {
      setNotification({
        type: "error",
        message: "Invalid or missing password reset link. Please request a new link.",
      });
      return;
    }

    if (password !== confirmPassword) {
      setNotification({
        type: "error",
        message: "Passwords do not match. Please verify your entry.",
      });
      return;
    }

    if (password.length < 6 || password.length > 20) {
      setNotification({
        type: "error",
        message: "Password must be between 6 and 20 characters long.",
      });
      return;
    }

    setIsSubmitting(true);
    setNotification(null);

    try {
      const res = await resetPassword({
        token: token.trim(),
        password,
        confirmPassword,
      });

      setNotification({
        type: "success",
        message: res?.message || "Password updated successfully! Redirecting to sign in...",
      });

      setTimeout(() => {
        router.push("/");
      }, 1500);
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err.message || "Failed to reset password. The link or token may be expired.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-shell relative min-h-screen overflow-hidden">
      <div className="auth-grid-overlay pointer-events-none absolute inset-0" />

      {notification && (
        <div
          role="alert"
          className={`fixed top-5 right-5 z-50 max-w-md px-4 py-3 rounded-2xl shadow-[0_16px_40px_-20px_rgba(0,0,0,0.7)] border text-sm font-medium flex items-start gap-3 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200 ${
            notification.type === "success"
              ? "bg-[#131b2e]/95 border-[#4edea3]/40 text-[#4edea3]"
              : "bg-[#131b2e]/95 border-[#ffb4ab]/40 text-[#ffb4ab]"
          }`}
        >
          <span className="material-symbols-outlined text-[20px] mt-0.5 shrink-0">
            {notification.type === "success" ? "check_circle" : "error"}
          </span>
          <span className="leading-5 break-words">{notification.message}</span>
        </div>
      )}

      <div className="relative mx-auto flex min-h-screen max-w-[480px] flex-col justify-center px-6 py-12">
        <div className="mb-8 flex items-center justify-center gap-3">
          <BrandMark size={36} />
          <div>
            <p className="text-base font-bold tracking-tight text-[#e8e8ff]">SmartLedger Finance</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#908fa0]">Password Recovery</p>
          </div>
        </div>

        <div className="dash-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#222a3d] text-[#c0c1ff] shrink-0">
              <span className="material-symbols-outlined text-[24px]">lock_reset</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#f2f3ff] tracking-tight">Set new password</h1>
              <p className="text-xs text-[#908fa0] mt-0.5">
                Choose a secure password for your workspace account.
              </p>
            </div>
          </div>

          {!token.trim() && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300 flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[18px] shrink-0">warning</span>
              <span>
                Missing password reset token in the URL. Please click the full link sent to your email.
              </span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="new-password-input">
                New Password
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#908fa0] text-[20px] pointer-events-none">
                  lock
                </span>
                <input
                  id="new-password-input"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="6–20 characters with symbol, upper, lower, number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting || !token.trim()}
                  className="input-field w-full rounded-xl py-3 pl-11 pr-11 text-sm placeholder:text-[#6f6e80]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#908fa0] hover:text-[#c0c1ff] transition-colors"
                  aria-label="Toggle password visibility"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? "visibility" : "visibility_off"}
                  </span>
                </button>
              </div>
              {password && (
                <div className="flex items-center gap-3 pt-1">
                  <div className="strength-bar flex-1">
                    <span style={{ width: strength.width, backgroundColor: strength.color }} />
                  </div>
                  <span className="text-[11px] font-medium" style={{ color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="confirm-password-input">
                Confirm New Password
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#908fa0] text-[20px] pointer-events-none">
                  lock_reset
                </span>
                <input
                  id="confirm-password-input"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isSubmitting || !token.trim()}
                  className="input-field w-full rounded-xl py-3 pl-11 pr-11 text-sm placeholder:text-[#6f6e80]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#908fa0] hover:text-[#c0c1ff] transition-colors"
                  aria-label="Toggle confirm password visibility"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showConfirmPassword ? "visibility" : "visibility_off"}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !token.trim()}
              className="auth-submit w-full rounded-xl py-3.5 text-sm font-semibold transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                  <span>Updating password...</span>
                </>
              ) : (
                <span>Save new password</span>
              )}
            </button>

            <Link
              href="/"
              className="w-full py-2 text-sm font-medium text-[#c7c4d7] hover:text-[#c0c1ff] transition-colors flex items-center justify-center gap-1.5 pt-2"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to sign in
            </Link>
          </form>
        </div>

        <p className="mt-8 text-center text-xs text-[#6f6e80]">
          © 2026 SmartLedger Finance · Bank-grade encryption
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#070b16] text-[#dae2fd]">
          <span className="h-6 w-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
