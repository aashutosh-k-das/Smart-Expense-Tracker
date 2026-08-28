import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";

import { apiRequest } from "./lib/api";

const CATEGORY_COLORS = [
  "#3E7C59",
  "#8DB89C",
  "#F4A261",
  "#223044",
  "#D7E7DE",
  "#C7D8CE",
  "#B7C8D1",
  "#7D9A88",
  "#F2C48D",
  "#5E7B96",
];

const SHELL_CARD =
  "rounded-[28px] border border-[rgba(34,48,68,0.12)] bg-[rgba(247,243,234,0.86)] shadow-[0_24px_80px_rgba(34,48,68,0.08)] backdrop-blur";
const MINI_CARD =
  "rounded-[22px] border border-[rgba(34,48,68,0.10)] bg-[rgba(255,255,255,0.72)] shadow-[0_14px_34px_rgba(34,48,68,0.06)]";
const FOCUSABLE =
  "transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(62,124,89,0.35)] focus-visible:ring-offset-2 focus-visible:ring-offset-[rgba(247,243,234,0.9)]";

function formatCurrency(value) {
  const numeric = Number(value || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(numeric);
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getPercentageWidth(value, maxValue) {
  if (!maxValue || maxValue <= 0) {
    return 0;
  }
  return Math.max((Number(value || 0) / maxValue) * 100, 0);
}

const AUTH_FEATURES = [
  "Scan a receipt, then review the extracted values before saving.",
  "Parse UPI or bank SMS without storing the raw message.",
  "Track spend by category and spot budget pressure early.",
];

function AuthCard({ title, subtitle, children }) {
  return (
    <div className={`${SHELL_CARD} mx-auto w-full max-w-md p-7 sm:p-8`}>
      <div className="mb-7 space-y-3">
        <p className="font-data text-xs uppercase tracking-[0.34em] text-[#3E7C59]">Smart Expense Tracker</p>
        <h1 className="font-display text-4xl leading-none tracking-tight text-[#223044]">{title}</h1>
        <p className="max-w-sm text-sm leading-6 text-[rgba(34,48,68,0.72)]">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function FormInput({ label, hint, error, className = "", ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[#223044]">{label}</span>
      <input
        {...props}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error || hint ? `${props.name}-hint` : undefined}
        className={`${FOCUSABLE} w-full rounded-2xl border px-4 py-3 text-[#223044] placeholder:text-[rgba(34,48,68,0.38)] ${
          error
            ? "border-rose-400 bg-rose-50/90"
            : "border-[rgba(34,48,68,0.12)] bg-white/85"
        } ${className}`}
      />
      {error ? (
        <p id={`${props.name}-hint`} className="mt-2 text-xs leading-5 text-rose-700">
          {error}
        </p>
      ) : hint ? (
        <p id={`${props.name}-hint`} className="mt-2 text-xs leading-5 text-[rgba(34,48,68,0.58)]">
          {hint}
        </p>
      ) : null}
    </label>
  );
}

function AuthLayout({ mode }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const isSignup = mode === "signup";

  useEffect(() => {
    setFormError("");
    setFieldErrors({});
    setForm({ name: "", email: "", password: "" });
  }, [mode]);

  function validate() {
    const nextErrors = {};
    if (isSignup && !form.name.trim()) {
      nextErrors.name = "Enter the name you'll use on the dashboard.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Enter the email you want to sign in with.";
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Use a valid email address.";
    }
    if (form.password.length < 8) {
      nextErrors.password = "Use at least 8 characters.";
    }
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    setFieldErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setLoading(true);
    try {
      const path = isSignup ? "/auth/signup" : "/auth/login";
      const payload = isSignup
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password };
      const data = await apiRequest(path, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      localStorage.setItem("smart-expense-token", data.access_token);
      navigate("/dashboard");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] w-full max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
        <aside className={`${SHELL_CARD} relative overflow-hidden p-6 sm:p-8 lg:p-10`}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(62,124,89,0.18),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(244,162,97,0.14),transparent_28%)]" />
          <div className="relative flex h-full flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="inline-flex rounded-full border border-[rgba(34,48,68,0.08)] bg-white/70 px-3 py-1 font-data text-[10px] uppercase tracking-[0.3em] text-[#3E7C59]">
                Smart Expense Tracker AI
              </div>
              <div className="max-w-xl space-y-4">
                <h1 className="font-display text-5xl leading-[0.95] tracking-tight text-[#223044] sm:text-6xl">
                  Stop guessing where your money went.
                </h1>
                <p className="max-w-lg text-base leading-7 text-[rgba(34,48,68,0.72)]">
                  Capture receipts and UPI messages fast, then review the draft before it becomes part of your ledger.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {AUTH_FEATURES.map((item) => (
                <div key={item} className={`${MINI_CARD} p-4`}>
                  <p className="font-data text-[10px] uppercase tracking-[0.24em] text-[rgba(34,48,68,0.52)]">What this app does</p>
                  <p className="mt-2 text-sm leading-6 text-[#223044]">{item}</p>
                </div>
              ))}
            </div>

            <div className={`${MINI_CARD} relative overflow-hidden p-4 sm:p-5`}>
              <div className="absolute inset-x-4 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#3E7C59] to-transparent opacity-80">
                <div className="animate-scan-line h-full w-full bg-gradient-to-r from-transparent via-white to-transparent opacity-60" />
              </div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-data text-[10px] uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">Preview</p>
                  <p className="font-display text-2xl text-[#223044]">Receipt ribbon</p>
                </div>
                <div className="rounded-full bg-[rgba(62,124,89,0.10)] px-3 py-1 font-data text-xs uppercase tracking-[0.22em] text-[#3E7C59]">
                  extracting
                </div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
                <div className="space-y-2">
                  <div className="h-2 w-32 rounded-full bg-[rgba(34,48,68,0.10)]" />
                  <div className="h-2 w-full rounded-full bg-[rgba(34,48,68,0.08)]" />
                  <div className="h-2 w-5/6 rounded-full bg-[rgba(34,48,68,0.08)]" />
                </div>
                <div className="rounded-[18px] border border-[rgba(34,48,68,0.08)] bg-white/80 px-4 py-3 text-right">
                  <p className="font-data text-[10px] uppercase tracking-[0.24em] text-[rgba(34,48,68,0.52)]">Confidence</p>
                  <p className="mt-1 font-display text-3xl text-[#223044]">92%</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex items-center justify-center py-2">
          <AuthCard
            title={isSignup ? "Create account" : "Sign in"}
            subtitle={
              isSignup
                ? "Set up your account, then start capturing receipts and UPI spending."
                : "Return to your expense dashboard and continue where you stopped."
            }
          >
            <div className="mb-6 flex rounded-full border border-[rgba(34,48,68,0.12)] bg-white/70 p-1">
              <Link
                to="/login"
                className={`${FOCUSABLE} flex-1 rounded-full px-4 py-2 text-center text-sm font-medium ${
                  !isSignup ? "bg-[#223044] text-[#F7F3EA]" : "text-[rgba(34,48,68,0.66)] hover:bg-white"
                }`}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className={`${FOCUSABLE} flex-1 rounded-full px-4 py-2 text-center text-sm font-medium ${
                  isSignup ? "bg-[#223044] text-[#F7F3EA]" : "text-[rgba(34,48,68,0.66)] hover:bg-white"
                }`}
              >
                Sign up
              </Link>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
              {isSignup ? (
                <FormInput
                  name="name"
                  label="Name"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))}
                  placeholder="Aashutosh Das"
                  error={fieldErrors.name}
                />
              ) : null}
              <FormInput
                name="email"
                label="Email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))}
                placeholder="student@example.com"
                error={fieldErrors.email}
              />
              <FormInput
                name="password"
                label="Password"
                type="password"
                required
                minLength={8}
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={form.password}
                onChange={(e) => setForm((current) => ({ ...current, password: e.target.value }))}
                placeholder="At least 8 characters"
                hint="Use a password you can keep long term."
                error={fieldErrors.password}
              />
              {formError ? (
                <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm leading-6 text-rose-700">
                  {formError}
                </div>
              ) : null}
              <button
                type="submit"
                disabled={loading}
                className={`${FOCUSABLE} inline-flex w-full items-center justify-center rounded-2xl bg-[#223044] px-4 py-3 font-medium text-[#F7F3EA] transition hover:bg-[#3E7C59] disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {loading ? "Checking..." : isSignup ? "Create account" : "Sign in"}
              </button>
            </form>

            <p className="mt-6 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
              {isSignup ? "Already have an account? " : "Need an account? "}
              <Link className="font-medium text-[#3E7C59] hover:text-[#2f6245]" to={isSignup ? "/login" : "/signup"}>
                {isSignup ? "Login" : "Sign up"}
              </Link>
            </p>
          </AuthCard>
        </div>
      </div>
    </div>
  );
}
