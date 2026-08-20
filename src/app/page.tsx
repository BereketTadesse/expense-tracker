"use client";

import BrandMark from "@/components/BrandMark";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";

type AuthView = "signin" | "signup" | "forgot" | "reset";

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

export default function AuthPage() {
  const router = useRouter();
  const { login, register, forgotPassword, resetPassword, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [currentView, setCurrentView] = useState<AuthView>("signin");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [signInData, setSignInData] = useState({
    email: "",
    password: "",
    rememberMe: true,
  });

  const [signUpData, setSignUpData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [resetEmail, setResetEmail] = useState("");
  const [resetData, setResetData] = useState({
    token: "",
    password: "",
    confirmPassword: "",
  });

  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated && !isAuthLoading) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isAuthLoading, router]);

  // Read reset token from URL if present
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("token");
      if (token) {
        setResetData((prev) => ({ ...prev, token }));
        setCurrentView("reset");
      }
    }
  }, []);

  const strength = useMemo(
    () => passwordStrength(signUpData.password),
    [signUpData.password]
  );

  const heading = {
    signin: { title: "Welcome back", subtitle: "Sign in to continue tracking spending and goals." },
    signup: { title: "Create your workspace", subtitle: "Start stacking goals in less than a minute." },
    forgot: { title: "Reset your password", subtitle: "We’ll send you a password reset code/link to your email." },
    reset: { title: "Set new password", subtitle: "Enter your reset token and your new strong password." },
  }[currentView];

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signInData.email || !signInData.password) {
      setNotification({ type: "error", message: "Please fill in both email and password." });
      return;
    }

    setIsSubmitting(true);
    setNotification(null);

    try {
      const user = await login({
        email: signInData.email,
        password: signInData.password,
      });

      setNotification({
        type: "success",
        message: `Welcome back, ${user?.fullName || user?.name || user?.email || "user"}! Redirecting...`,
      });
      setTimeout(() => router.push("/dashboard"), 500);
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err.message || "Failed to sign in. Please verify your credentials.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = `${signUpData.firstName} ${signUpData.lastName}`.trim();

    if (!fullName) {
      setNotification({ type: "error", message: "Please enter your full name." });
      return;
    }

    if (signUpData.password !== signUpData.confirmPassword) {
      setNotification({
        type: "error",
        message: "Passwords do not match. Please verify your confirmation.",
      });
      return;
    }

    if (signUpData.password.length < 6 || signUpData.password.length > 20) {
      setNotification({
        type: "error",
        message: "Password must be between 6 and 20 characters long.",
      });
      return;
    }

    setIsSubmitting(true);
    setNotification(null);

    try {
      await register({
        fullName,
        email: signUpData.email,
        password: signUpData.password,
      });

      setNotification({
        type: "success",
        message: "Account created successfully! Logging you in...",
      });

      // Auto-login after registration
      try {
        await login({
          email: signUpData.email,
          password: signUpData.password,
        });
        setTimeout(() => router.push("/dashboard"), 700);
      } catch {
        setNotification({
          type: "success",
          message: "Account created! Please sign in with your credentials.",
        });
        setCurrentView("signin");
      }
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err.message || "Registration failed. Please check the requirements.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      setNotification({ type: "error", message: "Please enter your registered email address." });
      return;
    }

    setIsSubmitting(true);
    setNotification(null);

    try {
      const res = await forgotPassword({ email: resetEmail });
      setNotification({
        type: "success",
        message: res?.message || `Password reset instructions sent to ${resetEmail}`,
      });
      // Allow user to directly proceed to reset token input
      setCurrentView("reset");
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err.message || "Could not process password reset. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetData.token) {
      setNotification({ type: "error", message: "Please provide the reset token sent to your email." });
      return;
    }

    if (resetData.password !== resetData.confirmPassword) {
      setNotification({ type: "error", message: "Passwords do not match. Please verify." });
      return;
    }

    setIsSubmitting(true);
    setNotification(null);

    try {
      const res = await resetPassword({
        token: resetData.token,
        password: resetData.password,
        confirmPassword: resetData.confirmPassword,
      });

      setNotification({
        type: "success",
        message: res?.message || "Password has been reset successfully! Please sign in.",
      });
      setTimeout(() => {
        setCurrentView("signin");
        setSignInData((prev) => ({ ...prev, password: "" }));
      }, 1500);
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err.message || "Failed to reset password. Token may be expired or invalid.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchView = (view: AuthView) => {
    setCurrentView(view);
    setNotification(null);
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

      <div className="relative mx-auto grid min-h-screen w-full max-w-[1440px] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden lg:flex flex-col justify-between px-12 xl:px-16 py-10">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <p className="text-[15px] font-semibold tracking-tight text-[#e8e8ff]">SmartLedger</p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#908fa0]">Finance</p>
            </div>
          </div>

          <div className="relative max-w-xl">
            <div className="brand-orb absolute -left-16 -top-10 h-56 w-56" />
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#464554]/80 bg-[#131b2e]/70 px-3 py-1 text-[11px] font-medium tracking-wide text-[#c0c1ff]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4edea3]" />
              Private by design · Connected to live backend
            </p>
            <h1 className="text-[2.75rem] xl:text-[3.25rem] font-semibold leading-[1.08] tracking-tight text-[#f2f3ff]">
              See every dollar.
              <span className="block text-[#c0c1ff]">Hit every goal.</span>
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-[#b8b6c9]">
              Track spending, budgets, and savings targets in one quiet workspace — built for people who want clarity, not clutter.
            </p>

            <div className="preview-card relative mt-10 overflow-hidden rounded-3xl p-5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#908fa0]">August overview</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight text-white">$4,280 left to spend</p>
                </div>
                <span className="rounded-full bg-[#4edea3]/12 px-3 py-1 text-xs font-semibold text-[#4edea3]">
                  On track
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Income", value: "$8,420", tone: "text-[#4edea3]" },
                  { label: "Spent", value: "$4,140", tone: "text-[#c0c1ff]" },
                  { label: "Saved", value: "$1,260", tone: "text-[#dae2fd]" },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl bg-[#0b1326]/70 px-3 py-3 border border-white/5">
                    <p className="text-[11px] text-[#908fa0]">{item.label}</p>
                    <p className={`mt-1 text-sm font-semibold ${item.tone}`}>{item.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 space-y-3">
                {[
                  { name: "Groceries", amount: "−$86.40", cat: "Food" },
                  { name: "Studio rent", amount: "−$1,450", cat: "Home" },
                  { name: "Payroll", amount: "+$2,800", cat: "Income" },
                ].map((row) => (
                  <div key={row.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <span className="h-8 w-8 rounded-xl bg-[#2d3449] grid place-items-center text-[11px] font-semibold text-[#c0c1ff]">
                        {row.name.slice(0, 1)}
                      </span>
                      <div>
                        <p className="font-medium text-[#e8e8ff]">{row.name}</p>
                        <p className="text-[11px] text-[#908fa0]">{row.cat}</p>
                      </div>
                    </div>
                    <p className={row.amount.startsWith("+") ? "text-[#4edea3]" : "text-[#c7c4d7]"}>
                      {row.amount}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-8 text-[12px] text-[#908fa0]">
            <span>Bank-grade encryption</span>
            <span className="h-1 w-1 rounded-full bg-[#464554]" />
            <span>JWT Bearer Auth</span>
            <span className="h-1 w-1 rounded-full bg-[#464554]" />
            <span>Secure Cloud API</span>
          </div>
        </section>

        <section className="relative flex min-h-screen flex-col justify-between px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="lg:hidden mb-10 flex items-center gap-3">
            <BrandMark size={32} />
            <div>
              <p className="text-sm font-semibold tracking-tight text-[#e8e8ff]">SmartLedger</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#908fa0]">Expense Tracker</p>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[440px] flex-1 flex flex-col justify-center">
            <div className="mb-8">
              <h2 className="text-[1.75rem] font-semibold tracking-tight text-[#f2f3ff]">
                {heading.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#b8b6c9]">{heading.subtitle}</p>
            </div>

            {currentView !== "forgot" && currentView !== "reset" && (
              <div
                className="mb-7 grid grid-cols-2 rounded-2xl bg-[#0b1326] p-1 border border-[#2d3449]"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={currentView === "signin"}
                  onClick={() => switchView("signin")}
                  className={`rounded-xl py-2.5 text-sm font-medium transition-all ${
                    currentView === "signin"
                      ? "bg-[#222a3d] text-[#e8e8ff] shadow-[0_8px_20px_-16px_rgba(192,193,255,0.8)]"
                      : "text-[#908fa0] hover:text-[#c7c4d7]"
                  }`}
                  id="tab-signin"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={currentView === "signup"}
                  onClick={() => switchView("signup")}
                  className={`rounded-xl py-2.5 text-sm font-medium transition-all ${
                    currentView === "signup"
                      ? "bg-[#222a3d] text-[#e8e8ff] shadow-[0_8px_20px_-16px_rgba(192,193,255,0.8)]"
                      : "text-[#908fa0] hover:text-[#c7c4d7]"
                  }`}
                  id="tab-signup"
                >
                  Create account
                </button>
              </div>
            )}

            {/* SIGN IN VIEW */}
            {currentView === "signin" && (
              <form className="space-y-4" id="form-signin" onSubmit={handleSignInSubmit}>
                <div className="space-y-2">
                  <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="email-signin">
                    Email
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#908fa0] text-[20px] pointer-events-none">
                      mail
                    </span>
                    <input
                      className="input-field w-full rounded-xl py-3 pl-11 pr-4 text-sm placeholder:text-[#6f6e80]"
                      id="email-signin"
                      placeholder="you@studio.com"
                      required
                      type="email"
                      autoComplete="email"
                      value={signInData.email}
                      onChange={(e) => setSignInData({ ...signInData, email: e.target.value })}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="password-signin">
                    Password
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#908fa0] text-[20px] pointer-events-none">
                      lock
                    </span>
                    <input
                      className="input-field w-full rounded-xl py-3 pl-11 pr-11 text-sm placeholder:text-[#6f6e80]"
                      id="password-signin"
                      placeholder="Enter your password"
                      required
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={signInData.password}
                      onChange={(e) =>
                        setSignInData({ ...signInData, password: e.target.value })
                      }
                      disabled={isSubmitting}
                    />
                    <button
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#908fa0] hover:text-[#c0c1ff] transition-colors"
                      id="toggle-password-signin"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showPassword ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      className="h-4 w-4 rounded border-[#464554] bg-[#0b1326] text-[#c0c1ff] focus:ring-[#c0c1ff] cursor-pointer"
                      type="checkbox"
                      checked={signInData.rememberMe}
                      onChange={(e) =>
                        setSignInData({ ...signInData, rememberMe: e.target.checked })
                      }
                    />
                    <span className="text-[13px] text-[#c7c4d7]">Keep me signed in</span>
                  </label>
                  <button
                    className="text-[13px] font-medium text-[#c0c1ff] hover:text-[#e1e0ff] transition-colors"
                    id="btn-forgot-password"
                    type="button"
                    onClick={() => switchView("forgot")}
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  className="auth-submit mt-2 w-full rounded-xl py-3.5 text-sm font-semibold transition-all flex items-center justify-center gap-2"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <span>Continue to dashboard</span>
                  )}
                </button>
              </form>
            )}

            {/* SIGN UP VIEW */}
            {currentView === "signup" && (
              <form className="space-y-4" id="form-signup" onSubmit={handleSignUpSubmit}>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="firstname">
                      First name
                    </label>
                    <input
                      className="input-field w-full rounded-xl py-3 px-3.5 text-sm placeholder:text-[#6f6e80]"
                      id="firstname"
                      placeholder="Jane"
                      required
                      type="text"
                      autoComplete="given-name"
                      value={signUpData.firstName}
                      onChange={(e) =>
                        setSignUpData({ ...signUpData, firstName: e.target.value })
                      }
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="lastname">
                      Last name
                    </label>
                    <input
                      className="input-field w-full rounded-xl py-3 px-3.5 text-sm placeholder:text-[#6f6e80]"
                      id="lastname"
                      placeholder="Doe"
                      required
                      type="text"
                      autoComplete="family-name"
                      value={signUpData.lastName}
                      onChange={(e) =>
                        setSignUpData({ ...signUpData, lastName: e.target.value })
                      }
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="email-signup">
                    Email
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#908fa0] text-[20px] pointer-events-none">
                      mail
                    </span>
                    <input
                      className="input-field w-full rounded-xl py-3 pl-11 pr-4 text-sm placeholder:text-[#6f6e80]"
                      id="email-signup"
                      placeholder="you@studio.com"
                      required
                      type="email"
                      autoComplete="email"
                      value={signUpData.email}
                      onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="password-signup">
                    Password
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#908fa0] text-[20px] pointer-events-none">
                      lock
                    </span>
                    <input
                      className="input-field w-full rounded-xl py-3 pl-11 pr-11 text-sm placeholder:text-[#6f6e80]"
                      id="password-signup"
                      placeholder="6-20 chars: Upper, lower, number, symbol"
                      required
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={signUpData.password}
                      onChange={(e) =>
                        setSignUpData({ ...signUpData, password: e.target.value })
                      }
                      disabled={isSubmitting}
                    />
                    <button
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#908fa0] hover:text-[#c0c1ff] transition-colors"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showPassword ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                  {signUpData.password && (
                    <div className="flex items-center gap-3 pt-1">
                      <div className="strength-bar flex-1">
                        <span style={{ width: strength.width, backgroundColor: strength.color }} />
                      </div>
                      <span className="text-[11px] font-medium" style={{ color: strength.color }}>
                        {strength.label}
                      </span>
                    </div>
                  )}
                  <p className="text-[11px] text-[#908fa0]">
                    Must be 6–20 characters with uppercase, lowercase, number, and special character.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="password-confirm">
                    Confirm password
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#908fa0] text-[20px] pointer-events-none">
                      lock_reset
                    </span>
                    <input
                      className="input-field w-full rounded-xl py-3 pl-11 pr-11 text-sm placeholder:text-[#6f6e80]"
                      id="password-confirm"
                      placeholder="Repeat password"
                      required
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={signUpData.confirmPassword}
                      onChange={(e) =>
                        setSignUpData({
                          ...signUpData,
                          confirmPassword: e.target.value,
                        })
                      }
                      disabled={isSubmitting}
                    />
                    <button
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#908fa0] hover:text-[#c0c1ff] transition-colors"
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label="Toggle confirm password visibility"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showConfirmPassword ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                </div>

                <button
                  className="auth-submit mt-2 w-full rounded-xl py-3.5 text-sm font-semibold transition-all flex items-center justify-center gap-2"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                      <span>Creating account...</span>
                    </>
                  ) : (
                    <span>Create my account</span>
                  )}
                </button>
                <p className="text-center text-[12px] leading-5 text-[#908fa0]">
                  By continuing you agree to SmartLedger’s Terms and Privacy Policy.
                </p>
              </form>
            )}

            {/* FORGOT PASSWORD VIEW */}
            {currentView === "forgot" && (
              <div className="space-y-6" id="view-forgot">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#222a3d] text-[#c0c1ff]">
                  <span className="material-symbols-outlined text-[24px]">mail</span>
                </div>
                <form className="space-y-4" onSubmit={handleForgotSubmit}>
                  <div className="space-y-2">
                    <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="email-forgot">
                      Registered Email
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#908fa0] text-[20px] pointer-events-none">
                        mail
                      </span>
                      <input
                        className="input-field w-full rounded-xl py-3 pl-11 pr-4 text-sm placeholder:text-[#6f6e80]"
                        id="email-forgot"
                        placeholder="you@studio.com"
                        required
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>
                  <button
                    className="auth-submit w-full rounded-xl py-3.5 text-sm font-semibold transition-all flex items-center justify-center gap-2"
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="h-4 w-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                        <span>Sending instructions...</span>
                      </>
                    ) : (
                      <span>Send reset link</span>
                    )}
                  </button>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <button
                      className="font-medium text-[#908fa0] hover:text-[#c0c1ff] transition-colors flex items-center gap-1"
                      type="button"
                      onClick={() => switchView("signin")}
                    >
                      <span className="material-symbols-outlined text-[14px]">arrow_back</span>
                      Back to sign in
                    </button>
                    <button
                      className="font-medium text-[#c0c1ff] hover:text-[#e1e0ff] transition-colors"
                      type="button"
                      onClick={() => switchView("reset")}
                    >
                      Already have a token?
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* RESET PASSWORD WITH TOKEN VIEW */}
            {currentView === "reset" && (
              <div className="space-y-6" id="view-reset">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#222a3d] text-[#c0c1ff]">
                  <span className="material-symbols-outlined text-[24px]">key</span>
                </div>
                <form className="space-y-4" onSubmit={handleResetSubmit}>
                  <div className="space-y-2">
                    <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="reset-token">
                      Reset Token
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#908fa0] text-[20px] pointer-events-none">
                        vpn_key
                      </span>
                      <input
                        className="input-field w-full rounded-xl py-3 pl-11 pr-4 text-sm font-mono placeholder:text-[#6f6e80]"
                        id="reset-token"
                        placeholder="Paste the token from your email"
                        required
                        type="text"
                        value={resetData.token}
                        onChange={(e) => setResetData({ ...resetData, token: e.target.value })}
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="reset-password">
                      New Password
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#908fa0] text-[20px] pointer-events-none">
                        lock
                      </span>
                      <input
                        className="input-field w-full rounded-xl py-3 pl-11 pr-11 text-sm placeholder:text-[#6f6e80]"
                        id="reset-password"
                        placeholder="At least 6 chars: Upper, lower, number, symbol"
                        required
                        type={showPassword ? "text" : "password"}
                        value={resetData.password}
                        onChange={(e) => setResetData({ ...resetData, password: e.target.value })}
                        disabled={isSubmitting}
                      />
                      <button
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#908fa0] hover:text-[#c0c1ff] transition-colors"
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label="Toggle password visibility"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {showPassword ? "visibility" : "visibility_off"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[13px] font-medium text-[#c7c4d7]" htmlFor="reset-confirm-password">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#908fa0] text-[20px] pointer-events-none">
                        lock_reset
                      </span>
                      <input
                        className="input-field w-full rounded-xl py-3 pl-11 pr-11 text-sm placeholder:text-[#6f6e80]"
                        id="reset-confirm-password"
                        placeholder="Repeat new password"
                        required
                        type={showConfirmPassword ? "text" : "password"}
                        value={resetData.confirmPassword}
                        onChange={(e) =>
                          setResetData({ ...resetData, confirmPassword: e.target.value })
                        }
                        disabled={isSubmitting}
                      />
                      <button
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#908fa0] hover:text-[#c0c1ff] transition-colors"
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        aria-label="Toggle confirm password visibility"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {showConfirmPassword ? "visibility" : "visibility_off"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <button
                    className="auth-submit w-full rounded-xl py-3.5 text-sm font-semibold transition-all flex items-center justify-center gap-2"
                    type="submit"
                    disabled={isSubmitting}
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

                  <button
                    className="w-full py-2 text-sm font-medium text-[#c7c4d7] hover:text-[#c0c1ff] transition-colors flex items-center justify-center gap-1.5"
                    type="button"
                    onClick={() => switchView("signin")}
                  >
                    <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                    Back to sign in
                  </button>
                </form>
              </div>
            )}
          </div>

          <footer className="mx-auto mt-10 w-full max-w-[440px] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#6f6e80]">
            <p>© 2026 SmartLedger Finance</p>
            <div className="flex gap-4">
              <a className="hover:text-[#c0c1ff] transition-colors" href="#">
                Privacy
              </a>
              <a className="hover:text-[#c0c1ff] transition-colors" href="#">
                Terms
              </a>
              <a className="hover:text-[#c0c1ff] transition-colors" href="#">
                Security
              </a>
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
}
