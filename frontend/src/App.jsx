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

function SectionCard({ title, subtitle, children, className = "", id }) {
  return (
    <section id={id} className={`${SHELL_CARD} p-5 sm:p-6 ${className}`}>
      <div className="mb-5">
        <h2 className="font-display text-2xl tracking-tight text-[#223044]">{title}</h2>
        {subtitle ? <p className="mt-1 max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.70)]">{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}

function TransactionForm({ categories, editingTransaction, onSubmit, onCancel, busy }) {
  const [form, setForm] = useState({
    amount: "",
    merchant: "",
    category_id: "",
    transaction_date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  useEffect(() => {
    if (editingTransaction) {
      setForm({
        amount: String(editingTransaction.amount),
        merchant: editingTransaction.merchant,
        category_id: String(editingTransaction.category_id),
        transaction_date: editingTransaction.transaction_date,
        notes: editingTransaction.notes || "",
      });
    } else {
      setForm({
        amount: "",
        merchant: "",
        category_id: "",
        transaction_date: new Date().toISOString().slice(0, 10),
        notes: "",
      });
    }
  }, [editingTransaction]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    onSubmit({
      amount: form.amount,
      merchant: form.merchant,
      category_id: form.category_id,
      transaction_date: form.transaction_date,
      notes: form.notes,
    });
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={submit}>
      <FormInput
        label="Amount"
        type="number"
        step="0.01"
        min="0"
        value={form.amount}
        onChange={(e) => updateField("amount", e.target.value)}
        placeholder="249.00"
      />
      <FormInput
        label="Merchant"
        value={form.merchant}
        onChange={(e) => updateField("merchant", e.target.value)}
        placeholder="Swiggy"
      />
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-[#223044]">Category</span>
        <select
          value={form.category_id}
          onChange={(e) => updateField("category_id", e.target.value)}
          className={`${FOCUSABLE} w-full rounded-2xl border border-[rgba(34,48,68,0.12)] bg-white/85 px-4 py-3 text-[#223044]`}
        >
          <option value="">Select category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <FormInput
        label="Date"
        type="date"
        value={form.transaction_date}
        onChange={(e) => updateField("transaction_date", e.target.value)}
      />
      <label className="block md:col-span-2">
        <span className="mb-2 block text-sm font-medium text-[#223044]">Notes</span>
        <textarea
          value={form.notes}
          onChange={(e) => updateField("notes", e.target.value)}
          rows="3"
          className={`${FOCUSABLE} w-full rounded-2xl border border-[rgba(34,48,68,0.12)] bg-white/85 px-4 py-3 text-[#223044] placeholder:text-[rgba(34,48,68,0.38)]`}
          placeholder="Optional note"
        />
      </label>
      <div className="flex gap-3 md:col-span-2">
        <button
          type="submit"
          disabled={busy}
          className={`${FOCUSABLE} rounded-2xl bg-[#223044] px-5 py-3 font-medium text-[#F7F3EA] transition hover:bg-[#3E7C59] disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {editingTransaction ? "Update transaction" : "Add transaction"}
        </button>
        {editingTransaction ? (
          <button
            type="button"
            onClick={onCancel}
            className={`${FOCUSABLE} rounded-2xl border border-[rgba(34,48,68,0.12)] px-5 py-3 font-medium text-[#223044] transition hover:bg-white/60`}
          >
            Cancel edit
          </button>
        ) : null}
      </div>
    </form>
  );
}

function SpendCharts({ summary, onCategorySelect }) {
  const categorySpend = summary.category_spend || [];
  const total = Number(summary.total_spend || 0);
  const colors = categorySpend.map((_, index) => CATEGORY_COLORS[index % CATEGORY_COLORS.length]);

  const pieStyle =
    total > 0
      ? {
          background: `conic-gradient(${categorySpend
            .map((entry, index) => {
              const percent = (Number(entry.amount) / total) * 100;
              const start = categorySpend.slice(0, index).reduce((sum, item) => sum + (Number(item.amount) / total) * 100, 0);
              return `${colors[index]} ${start}% ${start + percent}%`;
            })
            .join(", ")})`,
        }
      : {};

  return (
    <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
      <div className={`${MINI_CARD} p-5`}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">This month</p>
            <h3 className="font-display text-2xl text-[#223044]">Spend by category</h3>
          </div>
          <span className="font-data text-sm text-[#223044]">{formatCurrency(total)}</span>
        </div>
        <div className="space-y-4">
          {categorySpend.length ? (
            categorySpend.map((entry, index) => {
              const maxAmount = Math.max(...categorySpend.map((item) => Number(item.amount)));
              const width = getPercentageWidth(entry.amount, maxAmount);
              return (
                <div key={entry.category_id}>
                  <button
                    type="button"
                    onClick={onCategorySelect ? () => onCategorySelect(entry.category_id) : undefined}
                    className={`${FOCUSABLE} mb-2 flex w-full items-center justify-between text-left text-sm ${
                      onCategorySelect ? "rounded-xl px-1 py-1 hover:bg-white/60" : ""
                    }`}
                  >
                    <span className="text-[#223044]">{entry.category_name}</span>
                    <span className="font-data text-[rgba(34,48,68,0.68)]">{formatCurrency(entry.amount)}</span>
                  </button>
                  <div className="h-3 rounded-full bg-[rgba(34,48,68,0.08)]">
                    <div
                      className="h-3 rounded-full transition-all"
                      style={{ width: `${width}%`, backgroundColor: colors[index] }}
                    />
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-[22px] border border-dashed border-[rgba(34,48,68,0.16)] bg-[rgba(255,255,255,0.55)] p-6 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
              No transactions yet. Add one expense or scan a receipt to see the chart fill in.
            </div>
          )}
        </div>
      </div>

      <div className={`${MINI_CARD} p-5`}>
        <h3 className="font-display text-2xl text-[#223044]">Category split</h3>
        <div className="mt-6 flex flex-col items-center gap-5">
          <div
            className="flex h-56 w-56 items-center justify-center rounded-full border border-[rgba(34,48,68,0.08)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.55)]"
            style={pieStyle}
          >
            <div className="flex h-28 w-28 items-center justify-center rounded-full border border-[rgba(34,48,68,0.08)] bg-[rgba(247,243,234,0.96)] text-center">
              <div>
                <p className="font-data text-[10px] uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">Total</p>
                <p className="mt-1 text-lg font-semibold text-[#223044]">{formatCurrency(total)}</p>
              </div>
            </div>
          </div>
          <div className="grid w-full gap-2 sm:grid-cols-2">
            {categorySpend.map((entry, index) => {
              const content = (
                <>
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: colors[index] }} />
                  <div className="min-w-0">
                    <p className="truncate text-sm text-[#223044]">{entry.category_name}</p>
                    <p className="font-data text-xs text-[rgba(34,48,68,0.58)]">{entry.transaction_count} txns</p>
                  </div>
                </>
              );

              if (onCategorySelect) {
                return (
                  <button
                    key={entry.category_id}
                    type="button"
                    onClick={() => onCategorySelect(entry.category_id)}
                    className={`${FOCUSABLE} flex items-center gap-3 rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 px-3 py-2 text-left hover:bg-white`}
                  >
                    {content}
                  </button>
                );
              }

              return (
                <div key={entry.category_id} className="flex items-center gap-3 rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 px-3 py-2">
                  {content}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function MonthlyTrendChart({ transactions }) {
  const months = [];
  const lookup = new Map();
  const now = new Date();

  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const label = date.toLocaleDateString("en-IN", { month: "short" });
    months.push({ key, label });
    lookup.set(key, 0);
  }

  for (const transaction of transactions || []) {
    const date = new Date(transaction.transaction_date);
    if (Number.isNaN(date.getTime())) {
      continue;
    }
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    if (lookup.has(key)) {
      lookup.set(key, lookup.get(key) + Number(transaction.amount || 0));
    }
  }

  const values = months.map((month) => lookup.get(month.key) || 0);
  const maxValue = Math.max(...values, 0);

  return (
    <div className={`${MINI_CARD} p-5`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Trend</p>
          <h3 className="font-display text-2xl text-[#223044]">Monthly spend</h3>
        </div>
        <span className="font-data text-sm text-[rgba(34,48,68,0.60)]">Last 6 months</span>
      </div>

      {transactions.length ? (
        <div className="grid gap-3 sm:grid-cols-6 sm:items-end">
          {months.map((month, index) => {
            const value = values[index];
            const height = maxValue ? Math.max((value / maxValue) * 100, value > 0 ? 14 : 0) : 0;
            return (
              <div key={month.key} className="flex flex-col items-center gap-2">
                <div className="flex h-44 w-full items-end justify-center rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/60 px-3 py-3">
                  <div
                    className="w-full max-w-[48px] rounded-t-[18px] rounded-b-[10px] bg-gradient-to-t from-[#3E7C59] to-[#8DB89C] transition-all"
                    style={{ height: `${height}%`, minHeight: value > 0 ? "14px" : "0px" }}
                  />
                </div>
                <div className="text-center">
                  <p className="font-data text-xs uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">{month.label}</p>
                  <p className="mt-1 text-sm text-[#223044]">{value ? formatCurrency(value) : "—"}</p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[22px] border border-dashed border-[rgba(34,48,68,0.16)] bg-[rgba(255,255,255,0.55)] p-6 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
          No monthly trend yet. Add a few transactions and this chart will show your spending pattern over time.
        </div>
      )}
    </div>
  );
}

function ForecastCharts({ forecast }) {
  const categoryForecasts = forecast.category_forecasts || [];
  const total = Number(forecast.total_predicted_spend || 0);
  const colors = categoryForecasts.map((_, index) => CATEGORY_COLORS[index % CATEGORY_COLORS.length]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className={`${MINI_CARD} p-5`}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Forecast</p>
            <h3 className="font-display text-2xl text-[#223044]">Next month spend</h3>
          </div>
          <span className="font-data text-sm text-[#223044]">{formatCurrency(total)}</span>
        </div>
        <div className="space-y-4">
          {categoryForecasts.length ? (
            categoryForecasts.map((entry, index) => {
              const maxAmount = Math.max(...categoryForecasts.map((item) => Number(item.predicted_amount)));
              const width = getPercentageWidth(entry.predicted_amount, maxAmount);
              return (
                <div key={entry.category_id}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#223044]">{entry.category_name}</span>
                    <span className="font-data text-[rgba(34,48,68,0.68)]">
                      {formatCurrency(entry.predicted_amount)} · {entry.model_source === "user_linear_regression" ? "personalized" : "pooled"}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[rgba(34,48,68,0.08)]">
                    <div
                      className="h-3 rounded-full transition-all"
                      style={{ width: `${width}%`, backgroundColor: colors[index] }}
                    />
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-[22px] border border-dashed border-[rgba(34,48,68,0.16)] bg-[rgba(255,255,255,0.55)] p-6 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
              No forecast yet. Add 4 to 6 weeks of transactions and the model will start showing a personal trend.
            </div>
          )}
        </div>
      </div>

      <div className={`${MINI_CARD} p-5`}>
        <h3 className="font-display text-2xl text-[#223044]">Model status</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
            <p className="font-data text-xs uppercase tracking-[0.2em] text-[rgba(34,48,68,0.58)]">History span</p>
            <p className="mt-2 font-display text-3xl text-[#223044]">{forecast.user_history_days || 0}</p>
          </div>
          <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
            <p className="font-data text-xs uppercase tracking-[0.2em] text-[rgba(34,48,68,0.58)]">Transactions</p>
            <p className="mt-2 font-display text-3xl text-[#223044]">{forecast.user_history_points || 0}</p>
          </div>
        </div>
        <div className="mt-4 rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-[rgba(62,124,89,0.08)] p-4 text-sm leading-6 text-[rgba(34,48,68,0.78)]">
          Uses a simple monthly linear trend per category when a user has enough history, otherwise falls back to pooled averages from all users.
        </div>
      </div>
    </div>
  );
}

function ForecastDial({ predictedTotal, budgetTotal, historyDays, historyPoints }) {
  const ratio = budgetTotal > 0 ? Math.min(predictedTotal / budgetTotal, 1.25) : 0;
  const fill = Math.min(ratio, 1) * 100;
  const statusColor = ratio >= 1 ? "#C84F43" : ratio >= 0.8 ? "#F4A261" : "#3E7C59";
  const tone =
    ratio >= 1
      ? "budget will be exceeded"
      : ratio >= 0.8
        ? "close to the limit"
        : "within a calm range";

  return (
    <div className={`${MINI_CARD} p-5`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Forecast pulse</p>
          <h3 className="font-display text-2xl text-[#223044]">Next month pressure</h3>
        </div>
        <span className="font-data text-xs uppercase tracking-[0.2em] text-[rgba(34,48,68,0.58)]">{tone}</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-[auto,1fr] sm:items-center">
        <div
          className="relative mx-auto flex h-40 w-40 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(${statusColor} 0% ${fill}%, rgba(34,48,68,0.08) ${fill}% 100%)`,
          }}
        >
          <div className="flex h-[104px] w-[104px] flex-col items-center justify-center rounded-full border border-[rgba(34,48,68,0.08)] bg-[rgba(247,243,234,0.96)] text-center">
            <p className="font-data text-[10px] uppercase tracking-[0.25em] text-[rgba(34,48,68,0.58)]">Forecast</p>
            <p className="mt-1 font-display text-3xl text-[#223044]">{Math.round(ratio * 100)}%</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
            <p className="font-data text-xs uppercase tracking-[0.22em] text-[rgba(34,48,68,0.58)]">Predicted spend</p>
            <p className="mt-1 font-display text-3xl text-[#223044]">{formatCurrency(predictedTotal)}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
              <p className="font-data text-xs uppercase tracking-[0.22em] text-[rgba(34,48,68,0.58)]">Budget pool</p>
              <p className="mt-1 text-lg font-semibold text-[#223044]">{formatCurrency(budgetTotal)}</p>
            </div>
            <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
              <p className="font-data text-xs uppercase tracking-[0.22em] text-[rgba(34,48,68,0.58)]">History</p>
              <p className="mt-1 text-lg font-semibold text-[#223044]">
                {historyDays}d · {historyPoints} txns
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getForecastSignal(forecast) {
  const historyDays = Number(forecast.user_history_days || 0);
  const historyPoints = Number(forecast.user_history_points || 0);
  const total = Number(forecast.total_predicted_spend || 0);
  const mode = historyDays >= 42 && historyPoints >= 6 ? "personalized" : "cold_start";
  const confidence = mode === "personalized" ? Math.min(0.9, 0.6 + historyPoints * 0.03) : 0.42;
  const band = mode === "personalized" ? 0.16 : 0.34;

  return {
    mode,
    confidence,
    lower: Math.max(total * (1 - band), 0),
    upper: total * (1 + band),
  };
}

function ForecastDetailPage() {
  const navigate = useNavigate();
  const [forecast, setForecast] = useState({
    total_predicted_spend: 0,
    category_forecasts: [],
    user_history_days: 0,
    user_history_points: 0,
  });
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiRequest("/forecast/next-month"),
      apiRequest("/categories"),
      apiRequest("/transactions"),
      apiRequest("/budgets"),
    ])
      .then(([forecastData, categoryData, transactionData, budgetData]) => {
        setForecast(forecastData);
        setCategories(categoryData);
        setTransactions(transactionData);
        setBudgets(budgetData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const categoryForecasts = forecast.category_forecasts || [];
  const totalBudget = budgets.reduce((sum, budget) => sum + Number(budget.monthly_limit || 0), 0);
  const signal = getForecastSignal(forecast);
  const categoryColors = categoryForecasts.map((_, index) => CATEGORY_COLORS[index % CATEGORY_COLORS.length]);
  const maxForecastAmount = Math.max(...categoryForecasts.map((item) => Number(item.predicted_amount)), 0);
  const currentMonthSpend = transactions.reduce((sum, transaction) => {
    const date = new Date(transaction.transaction_date);
    const now = new Date();
    if (date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()) {
      return sum + Number(transaction.amount || 0);
    }
    return sum;
  }, 0);
  const projectedDelta = Number(forecast.total_predicted_spend || 0) - currentMonthSpend;

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <p className="font-data text-xs uppercase tracking-[0.34em] text-[#3E7C59]">Forecast</p>
          <h1 className="font-display text-4xl tracking-tight text-[#223044] sm:text-5xl">Next month, in numbers</h1>
          <p className="max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.72)]">
            This screen shows the projected spend for the next month and the confidence behind it. It stays explicit about cold-start estimates versus personalized predictions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Back to dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate("/history")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Open history
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-[1.06fr_0.94fr]">
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.06fr_0.94fr]">
          <section className="space-y-6">
            <div className={`${SHELL_CARD} p-6 sm:p-7`}>
              <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-3">
                  <div
                    className={`inline-flex rounded-full px-3 py-1 font-data text-[10px] uppercase tracking-[0.28em] ${
                      signal.mode === "personalized"
                        ? "border border-[rgba(62,124,89,0.18)] bg-[rgba(62,124,89,0.10)] text-[#3E7C59]"
                        : "border border-[rgba(244,162,97,0.18)] bg-[rgba(244,162,97,0.14)] text-[#8b4f12]"
                    }`}
                  >
                    {signal.mode === "personalized" ? "Personalized forecast" : "Cold-start estimate"}
                  </div>
                  <div>
                    <p className="font-data text-xs uppercase tracking-[0.28em] text-[rgba(34,48,68,0.58)]">Projected spend</p>
                    <h2 className="mt-2 font-display text-5xl tracking-tight text-[#223044] sm:text-6xl">
                      {formatCurrency(forecast.total_predicted_spend || 0)}
                    </h2>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.70)]">
                      Expected next month total. Current month spend is {formatCurrency(currentMonthSpend)}.
                    </p>
                  </div>
                </div>
                <div className="rounded-[24px] border border-[rgba(34,48,68,0.08)] bg-white/75 p-5">
                  <p className="font-data text-[10px] uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">Estimate band</p>
                  <p className="mt-2 font-display text-3xl text-[#223044]">
                    {formatCurrency(signal.lower)} - {formatCurrency(signal.upper)}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                    {Math.round(signal.confidence * 100)}% confidence based on available history.
                  </p>
                </div>
              </div>

              {error ? (
                <div className="mt-5 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm leading-6 text-rose-700">
                  {error}
                </div>
              ) : null}
            </div>

            <ForecastCharts forecast={forecast} />

            <SectionCard title="Forecast shape" subtitle="A quick view of whether next month looks calmer or heavier than this month.">
              <div className="grid gap-6 lg:grid-cols-[1fr_0.95fr]">
                <div className={`${MINI_CARD} p-5`}>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Pressure</p>
                      <h3 className="font-display text-2xl text-[#223044]">Forecast vs current month</h3>
                    </div>
                    <span className="font-data text-sm text-[rgba(34,48,68,0.60)]">
                      {projectedDelta > 0 ? "+" : ""}
                      {formatCurrency(projectedDelta)}
                    </span>
                  </div>
                  <div className="space-y-4">
                    <div className="rounded-[22px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                      <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-[#223044]">This month spent</span>
                        <span className="font-data text-[rgba(34,48,68,0.68)]">{formatCurrency(currentMonthSpend)}</span>
                      </div>
                      <div className="mt-3 h-3 rounded-full bg-[rgba(34,48,68,0.08)]">
                        <div className="h-3 rounded-full bg-[#223044]" style={{ width: "100%" }} />
                      </div>
                    </div>
                    <div className="rounded-[22px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                      <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-[#223044]">Next month forecast</span>
                        <span className="font-data text-[rgba(34,48,68,0.68)]">{formatCurrency(forecast.total_predicted_spend || 0)}</span>
                      </div>
                      <div className="mt-3 h-3 rounded-full bg-[rgba(34,48,68,0.08)]">
                        <div
                          className="h-3 rounded-full bg-gradient-to-r from-[#3E7C59] to-[#8DB89C]"
                          style={{ width: `${Math.min(Math.abs(projectedDelta) / Math.max(currentMonthSpend || 1, 1) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`${MINI_CARD} p-5`}>
                  <p className="font-data text-xs uppercase tracking-[0.28em] text-[#F4A261]">Budget context</p>
                  <h3 className="font-display text-2xl text-[#223044]">Forecast against your budgets</h3>
                  <p className="mt-1 text-sm leading-6 text-[rgba(34,48,68,0.70)]">
                    The app compares the next month estimate with your current category budgets so you can see pressure early.
                  </p>
                  <div className="mt-5 grid gap-3">
                    <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                      <p className="font-data text-xs uppercase tracking-[0.22em] text-[rgba(34,48,68,0.58)]">Budget pool</p>
                      <p className="mt-1 font-display text-3xl text-[#223044]">{formatCurrency(totalBudget)}</p>
                    </div>
                    <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-[rgba(62,124,89,0.08)] p-4 text-sm leading-6 text-[rgba(34,48,68,0.76)]">
                      {signal.mode === "personalized"
                        ? "Enough personal history is available, so this forecast uses the user model."
                        : "History is still thin, so this forecast falls back to pooled averages from other users."}
                    </div>
                  </div>
                </div>
              </div>
            </SectionCard>
          </section>

          <aside className="space-y-6">
            <div className={`${SHELL_CARD} p-5 sm:p-6`}>
              <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Model status</p>
              <h3 className="font-display text-3xl text-[#223044]">How certain is this?</h3>
              <div className="mt-5 grid gap-3">
                <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                  <p className="font-data text-xs uppercase tracking-[0.2em] text-[rgba(34,48,68,0.58)]">History span</p>
                  <p className="mt-2 font-display text-3xl text-[#223044]">{forecast.user_history_days || 0}d</p>
                </div>
                <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                  <p className="font-data text-xs uppercase tracking-[0.2em] text-[rgba(34,48,68,0.58)]">Transactions</p>
                  <p className="mt-2 font-display text-3xl text-[#223044]">{forecast.user_history_points || 0}</p>
                </div>
                <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                  <p className="font-data text-xs uppercase tracking-[0.2em] text-[rgba(34,48,68,0.58)]">Confidence</p>
                  <p className="mt-2 font-display text-3xl text-[#223044]">{Math.round(signal.confidence * 100)}%</p>
                </div>
              </div>
              <div className="mt-4 rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-[rgba(247,243,234,0.92)] p-4 text-sm leading-6 text-[rgba(34,48,68,0.74)]">
                The confidence band is intentionally visible. A forecast should feel like a range, not a promise.
              </div>
            </div>

            <div className={`${SHELL_CARD} p-5 sm:p-6`}>
              <p className="font-data text-xs uppercase tracking-[0.28em] text-[#F4A261]">Category outlook</p>
              <h3 className="font-display text-3xl text-[#223044]">Where next month goes</h3>
              <div className="mt-5 space-y-4">
                {categoryForecasts.length ? (
                  categoryForecasts.map((entry, index) => (
                    <button
                      key={entry.category_id}
                      type="button"
                      onClick={() => navigate(`/categories/${entry.category_id}`)}
                      className={`${FOCUSABLE} w-full rounded-[22px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4 text-left hover:bg-white`}
                    >
                      <div className="flex items-center justify-between gap-4 text-sm">
                        <div>
                          <p className="text-[#223044]">{entry.category_name}</p>
                          <p className="font-data text-xs text-[rgba(34,48,68,0.58)]">
                            {entry.model_source === "user_linear_regression" ? "personalized" : "cold-start pooled"}
                          </p>
                        </div>
                        <p className="font-data text-[rgba(34,48,68,0.68)]">{formatCurrency(entry.predicted_amount)}</p>
                      </div>
                      <div className="mt-3 h-3 rounded-full bg-[rgba(34,48,68,0.08)]">
                        <div
                          className="h-3 rounded-full transition-all"
                          style={{
                            width: `${Math.min(getPercentageWidth(entry.predicted_amount, maxForecastAmount), 100)}%`,
                            backgroundColor: categoryColors[index] || CATEGORY_COLORS[index % CATEGORY_COLORS.length],
                          }}
                        />
                      </div>
                      <p className="mt-2 text-xs leading-5 text-[rgba(34,48,68,0.60)]">Open category detail</p>
                    </button>
                  ))
                ) : (
                  <div className="rounded-[22px] border border-dashed border-[rgba(34,48,68,0.16)] bg-[rgba(255,255,255,0.55)] p-6 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                    No forecast yet. Add 4 to 6 weeks of transactions to unlock a personalized prediction. Until then, the model stays in cold-start mode.
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function AddTransactionHub() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto min-h-screen w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className={`${SHELL_CARD} overflow-hidden p-6 sm:p-8 lg:p-10`}>
        <div className="mb-8 flex items-start justify-between gap-4">
          <div className="space-y-3">
            <p className="font-data text-xs uppercase tracking-[0.34em] text-[#3E7C59]">Add transaction</p>
            <h1 className="font-display text-4xl tracking-tight text-[#223044] sm:text-5xl">Choose the fastest path</h1>
            <p className="max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.72)]">
              Scan a receipt if you have a photo. Add manually if you only need to log a quick expense.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Back to dashboard
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <button
            type="button"
            onClick={() => navigate("/receipt-scan")}
            className={`${FOCUSABLE} group rounded-[30px] border border-[rgba(34,48,68,0.12)] bg-white/75 p-6 text-left transition hover:-translate-y-1 hover:bg-white hover:shadow-[0_22px_50px_rgba(34,48,68,0.12)]`}
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="rounded-full bg-[rgba(62,124,89,0.10)] px-3 py-1 font-data text-[10px] uppercase tracking-[0.24em] text-[#3E7C59]">
                Scan receipt
              </div>
              <span className="font-data text-xs uppercase tracking-[0.22em] text-[rgba(34,48,68,0.52)]">Best for paper bills</span>
            </div>
            <div className="space-y-4">
              <h2 className="font-display text-3xl text-[#223044]">Upload a photo and review the draft.</h2>
              <p className="max-w-md text-sm leading-6 text-[rgba(34,48,68,0.70)]">
                The app extracts merchant, amount, date, and items, then lets you correct anything that looks off.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {["Merchant", "Amount", "Date", "Category guess"].map((item) => (
                  <div key={item} className="rounded-[18px] border border-[rgba(34,48,68,0.08)] bg-white/70 px-3 py-2 text-sm text-[#223044]">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate("/manual-entry")}
            className={`${FOCUSABLE} group rounded-[30px] border border-[rgba(34,48,68,0.12)] bg-[rgba(247,243,234,0.92)] p-6 text-left transition hover:-translate-y-1 hover:bg-white hover:shadow-[0_22px_50px_rgba(34,48,68,0.12)]`}
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="rounded-full bg-[rgba(244,162,97,0.18)] px-3 py-1 font-data text-[10px] uppercase tracking-[0.24em] text-[#8b4f12]">
                Add manually
              </div>
              <span className="font-data text-xs uppercase tracking-[0.22em] text-[rgba(34,48,68,0.52)]">Best for quick logging</span>
            </div>
            <div className="space-y-4">
              <h2 className="font-display text-3xl text-[#223044]">Type the expense in under a minute.</h2>
              <p className="max-w-md text-sm leading-6 text-[rgba(34,48,68,0.70)]">
                Enter amount, merchant, category, date, and note. It is faster when you do not have a receipt image.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {["Amount", "Merchant", "Category", "Note"].map((item) => (
                  <div key={item} className="rounded-[18px] border border-[rgba(34,48,68,0.08)] bg-white/70 px-3 py-2 text-sm text-[#223044]">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </button>
        </div>

        <div className="mt-6 rounded-[24px] border border-dashed border-[rgba(34,48,68,0.16)] bg-white/55 p-5">
          <p className="font-data text-[10px] uppercase tracking-[0.28em] text-[rgba(34,48,68,0.58)]">What happens next</p>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[rgba(34,48,68,0.70)]">
            Receipt scan leads into review and save. Manual entry leads straight to the transaction form. Both paths keep the ledger clean.
          </p>
        </div>
      </div>
    </div>
  );
}

function ManualTransactionPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    amount: "",
    merchant: "",
    category_id: "",
    new_category_name: "",
    transaction_date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  useEffect(() => {
    apiRequest("/categories")
      .then(setCategories)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const amount = Number(form.amount);
    if (!form.merchant.trim()) {
      setError("Enter a merchant name.");
      return;
    }
    if (!amount || amount <= 0) {
      setError("Enter a valid amount.");
      return;
    }

    let categoryId = Number(form.category_id);
    if (!categoryId) {
      if (!form.new_category_name.trim()) {
        setError("Choose a category or create a new one.");
        return;
      }
      setSaving(true);
      try {
        const createdCategory = await apiRequest("/categories", {
          method: "POST",
          body: JSON.stringify({ name: form.new_category_name }),
        });
        categoryId = createdCategory.id;
        setCategories((current) =>
          current.some((category) => category.id === createdCategory.id) ? current : [...current, createdCategory],
        );
      } catch (err) {
        setError(err.message);
        setSaving(false);
        return;
      }
    }

    setSaving(true);
    try {
      await apiRequest("/transactions", {
        method: "POST",
        body: JSON.stringify({
          amount: form.amount,
          merchant: form.merchant,
          category_id: categoryId,
          transaction_date: form.transaction_date,
          notes: form.notes,
        }),
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="font-data text-xs uppercase tracking-[0.34em] text-[#3E7C59]">Manual entry</p>
          <h1 className="mt-2 font-display text-4xl tracking-tight text-[#223044]">Log an expense in under a minute</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.72)]">
            Use the dropdown for a fast category pick, or create a new category without leaving the form.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/add")}
          className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
        >
          Back
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className={`${MINI_CARD} p-5 sm:p-6`}>
          <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Entry form</p>
          <h2 className="font-display text-3xl text-[#223044]">Manual transaction</h2>
          <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.70)]">
            The form stays compact so you can type the whole expense quickly and move on.
          </p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                name="amount"
                label="Amount"
                type="number"
                step="0.01"
                min="0"
                value={form.amount}
                onChange={(e) => update("amount", e.target.value)}
                placeholder="249.00"
                hint="Use the final amount only."
              />
              <FormInput
                name="merchant"
                label="Merchant"
                value={form.merchant}
                onChange={(e) => update("merchant", e.target.value)}
                placeholder="Swiggy"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#223044]">Category</span>
                <select
                  value={form.category_id}
                  onChange={(e) => {
                    update("category_id", e.target.value);
                    if (e.target.value) {
                      update("new_category_name", "");
                    }
                  }}
                  className={`${FOCUSABLE} w-full rounded-2xl border border-[rgba(34,48,68,0.12)] bg-white/85 px-4 py-3 text-[#223044]`}
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                  <option value="__new__">Create new category</option>
                </select>
              </label>

              <FormInput
                name="transaction_date"
                label="Date"
                type="date"
                value={form.transaction_date}
                onChange={(e) => update("transaction_date", e.target.value)}
              />
            </div>

            {form.category_id === "__new__" ? (
              <FormInput
                name="new_category_name"
                label="New category name"
                value={form.new_category_name}
                onChange={(e) => update("new_category_name", e.target.value)}
                placeholder="Subscriptions"
                hint="This will be added to your category list."
              />
            ) : null}

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[#223044]">Note</span>
              <textarea
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                rows="3"
                className={`${FOCUSABLE} w-full rounded-2xl border border-[rgba(34,48,68,0.12)] bg-white/85 px-4 py-3 text-[#223044] placeholder:text-[rgba(34,48,68,0.38)]`}
                placeholder="Optional note"
              />
            </label>

            {error ? (
              <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm leading-6 text-rose-700">
                {error}
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className={`${FOCUSABLE} rounded-2xl bg-[#223044] px-5 py-3 font-medium text-[#F7F3EA] transition hover:bg-[#3E7C59] disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {saving ? "Saving..." : "Save transaction"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/receipt-scan")}
                className={`${FOCUSABLE} rounded-2xl border border-[rgba(34,48,68,0.12)] px-5 py-3 font-medium text-[#223044] transition hover:bg-white/70`}
              >
                Scan receipt instead
              </button>
            </div>
          </form>
        </section>

        <aside className={`${SHELL_CARD} p-5 sm:p-6`}>
          <p className="font-data text-xs uppercase tracking-[0.28em] text-[#F4A261]">Fast pick</p>
          <h2 className="font-display text-3xl text-[#223044]">Common categories</h2>
          <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.70)]">
            Tap a category to fill it quickly. If it is missing, create one right in the form.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {loading ? (
              <div className="h-28 w-full animate-pulse rounded-[24px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
            ) : categories.length ? (
              categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    update("category_id", String(category.id));
                    update("new_category_name", "");
                  }}
                  className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/75 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
                >
                  {category.name}
                </button>
              ))
            ) : (
              <div className="rounded-[22px] border border-dashed border-[rgba(34,48,68,0.16)] bg-white/60 p-5 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                No categories loaded yet.
              </div>
            )}
          </div>

          <div className="mt-6 rounded-[24px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
            <p className="font-data text-[10px] uppercase tracking-[0.28em] text-[rgba(34,48,68,0.58)]">Why this page exists</p>
            <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.72)]">
              A manual entry path is still the fastest way to log small purchases, so the page stays uncluttered and direct.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function TransactionHistoryPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [filters, setFilters] = useState({
    category_id: "",
    month: "",
    date: "",
    query: "",
  });

  useEffect(() => {
    Promise.all([apiRequest("/categories"), apiRequest("/transactions")])
      .then(([categoryData, transactionData]) => {
        setCategories(categoryData);
        setTransactions(transactionData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function updateFilter(field, value) {
    setFilters((current) => ({ ...current, [field]: value }));
  }

  const visibleTransactions = transactions.filter((transaction) => {
    if (filters.category_id && String(transaction.category_id) !== filters.category_id) {
      return false;
    }
    if (filters.month && !transaction.transaction_date.startsWith(filters.month)) {
      return false;
    }
    if (filters.date && transaction.transaction_date !== filters.date) {
      return false;
    }
    if (filters.query) {
      const haystack = `${transaction.merchant} ${transaction.category_name} ${transaction.notes || ""}`.toLowerCase();
      if (!haystack.includes(filters.query.toLowerCase())) {
        return false;
      }
    }
    return true;
  });

  async function refreshTransactions() {
    const data = await apiRequest("/transactions");
    setTransactions(data);
  }

  async function handleSubmit(payload) {
    setSaving(true);
    setError("");
    try {
      const path = editingTransaction ? `/transactions/${editingTransaction.id}` : "/transactions";
      const method = editingTransaction ? "PUT" : "POST";
      await apiRequest(path, {
        method,
        body: JSON.stringify(payload),
      });
      setEditingTransaction(null);
      await refreshTransactions();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(transactionId) {
    const confirmed = window.confirm("Delete this transaction?");
    if (!confirmed) {
      return;
    }

    setDeletingId(transactionId);
    setError("");
    try {
      await apiRequest(`/transactions/${transactionId}`, { method: "DELETE" });
      await refreshTransactions();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const activeFilterCount = [filters.category_id, filters.month, filters.date, filters.query].filter(Boolean).length;

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <p className="font-data text-xs uppercase tracking-[0.34em] text-[#3E7C59]">Transaction history</p>
          <h1 className="font-display text-4xl tracking-tight text-[#223044] sm:text-5xl">Find anything fast</h1>
          <p className="max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.72)]">
            Filter by category, month, or merchant. Edit an entry directly from the list when something needs to change.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => navigate("/add")}
            className={`${FOCUSABLE} rounded-full bg-[#223044] px-4 py-2 text-sm font-medium text-[#F7F3EA] hover:bg-[#3E7C59]`}
          >
            Add transaction
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="space-y-4">
            <div className={`${MINI_CARD} p-5`}>
              <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                  <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Filters</p>
                  <h2 className="font-display text-3xl text-[#223044]">
                    {visibleTransactions.length} {visibleTransactions.length === 1 ? "transaction" : "transactions"}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                    {activeFilterCount ? `${activeFilterCount} active filter${activeFilterCount === 1 ? "" : "s"}` : "All transactions are visible."}
                  </p>
                </div>
              <button
                type="button"
                onClick={() => {
                    setFilters({ category_id: "", month: "", date: "", query: "" });
                }}
                className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
              >
                Clear filters
                </button>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[#223044]">Category</span>
                  <select
                    value={filters.category_id}
                    onChange={(e) => updateFilter("category_id", e.target.value)}
                    className={`${FOCUSABLE} w-full rounded-2xl border border-[rgba(34,48,68,0.12)] bg-white/85 px-4 py-3 text-[#223044]`}
                  >
                    <option value="">All categories</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <FormInput
                  name="month-filter"
                  label="Month"
                  type="month"
                  value={filters.month}
                  onChange={(e) => updateFilter("month", e.target.value)}
                  hint="Filter by month."
                />
                <FormInput
                  name="date-filter"
                  label="Date"
                  type="date"
                  value={filters.date}
                  onChange={(e) => updateFilter("date", e.target.value)}
                  hint="Filter a single day."
                />
                <FormInput
                  name="query-filter"
                  label="Search"
                  value={filters.query}
                  onChange={(e) => updateFilter("query", e.target.value)}
                  placeholder="Merchant or note"
                  hint="Search merchant, category, or note."
                />
              </div>

              {error ? (
                <div className="mt-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm leading-6 text-rose-700">
                  {error}
                </div>
              ) : null}
            </div>

            {visibleTransactions.length ? (
              <div className="grid gap-4">
                {visibleTransactions.map((transaction) => (
                  <article
                    key={transaction.id}
                    className="rounded-[28px] border border-[rgba(34,48,68,0.10)] bg-white/75 p-5 shadow-[0_18px_44px_rgba(34,48,68,0.06)]"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-2xl text-[#223044]">{transaction.merchant}</h3>
                          <span className="rounded-full border border-[rgba(34,48,68,0.08)] bg-[rgba(62,124,89,0.10)] px-3 py-1 font-data text-[10px] uppercase tracking-[0.24em] text-[#3E7C59]">
                            {transaction.category_name}
                          </span>
                        </div>
                        <p className="text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                          {transaction.notes || "No note saved."}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 font-data text-xs uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">
                          <span>{formatDate(transaction.transaction_date)}</span>
                          <span>•</span>
                          <span>{transaction.source}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-3xl text-[#223044]">{formatCurrency(transaction.amount)}</p>
                        <div className="mt-3 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingTransaction(transaction)}
                            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-3 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(transaction.id)}
                            disabled={deletingId === transaction.id}
                            className={`${FOCUSABLE} rounded-full border border-rose-500/20 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-500/8 disabled:cursor-not-allowed disabled:opacity-60`}
                          >
                            {deletingId === transaction.id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-[28px] border border-dashed border-[rgba(34,48,68,0.16)] bg-white/60 p-8 text-center">
                <p className="font-display text-3xl text-[#223044]">No transactions match this filter</p>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                  Clear the filters or add a new expense to populate the list.
                </p>
              </div>
            )}
          </section>

          <aside className={`${SHELL_CARD} p-5 sm:p-6`}>
            <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Edit panel</p>
            <h2 className="font-display text-3xl text-[#223044]">Change a transaction</h2>
            <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.70)]">
              Pick an entry from the list to edit it here. This keeps the workflow focused and avoids page jumps.
            </p>

            <div className="mt-6">
              {editingTransaction ? (
                <TransactionForm
                  categories={categories}
                  editingTransaction={editingTransaction}
                  onSubmit={handleSubmit}
                  onCancel={() => setEditingTransaction(null)}
                  busy={saving}
                />
              ) : (
                <div className="rounded-[24px] border border-dashed border-[rgba(34,48,68,0.16)] bg-white/60 p-6 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                  Select a transaction to edit it here.
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function CategoryDetailPage() {
  const navigate = useNavigate();
  const { categoryId } = useParams();
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [editingTransaction, setEditingTransaction] = useState(null);

  const categoryKey = String(categoryId || "");

  useEffect(() => {
    Promise.all([apiRequest("/categories"), apiRequest("/transactions")])
      .then(([categoryData, transactionData]) => {
        setCategories(categoryData);
        setTransactions(transactionData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [categoryId]);

  const selectedCategory = categories.find((category) => String(category.id) === categoryKey);
  const visibleTransactions = transactions
    .filter((transaction) => String(transaction.category_id) === categoryKey)
    .sort((left, right) => new Date(right.transaction_date) - new Date(left.transaction_date));

  const totalSpent = visibleTransactions.reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);
  const transactionCount = visibleTransactions.length;
  const averageSpent = transactionCount ? totalSpent / transactionCount : 0;
  const latestTransaction = visibleTransactions[0] || null;

  async function refreshTransactions() {
    const data = await apiRequest("/transactions");
    setTransactions(data);
  }

  async function handleSubmit(payload) {
    setSaving(true);
    setError("");
    try {
      const path = editingTransaction ? `/transactions/${editingTransaction.id}` : "/transactions";
      const method = editingTransaction ? "PUT" : "POST";
      await apiRequest(path, {
        method,
        body: JSON.stringify(payload),
      });
      setEditingTransaction(null);
      await refreshTransactions();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(transactionId) {
    const confirmed = window.confirm("Delete this transaction?");
    if (!confirmed) {
      return;
    }

    setDeletingId(transactionId);
    setError("");
    try {
      await apiRequest(`/transactions/${transactionId}`, { method: "DELETE" });
      await refreshTransactions();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const categoryIndex = Math.max(
    categories.findIndex((category) => String(category.id) === categoryKey),
    0,
  );
  const categoryColor = CATEGORY_COLORS[categoryIndex % CATEGORY_COLORS.length];

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <p className="font-data text-xs uppercase tracking-[0.34em] text-[#3E7C59]">Category detail</p>
          <h1 className="font-display text-4xl tracking-tight text-[#223044] sm:text-5xl">
            {selectedCategory?.name || "Category"}
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.72)]">
            See every transaction in this category, then spot the trend without leaving the page.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Back to dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate("/history")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Open history
          </button>
          <button
            type="button"
            onClick={() => navigate("/add")}
            className={`${FOCUSABLE} rounded-full bg-[#223044] px-4 py-2 text-sm font-medium text-[#F7F3EA] hover:bg-[#3E7C59]`}
          >
            Add transaction
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          <section className="space-y-6">
            <div className={`${SHELL_CARD} overflow-hidden p-6 sm:p-7`}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-data text-xs uppercase tracking-[0.28em]" style={{ color: categoryColor }}>
                    Category spend
                  </p>
                  <h2 className="mt-2 font-display text-4xl tracking-tight text-[#223044]">{formatCurrency(totalSpent)}</h2>
                  <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.70)]">
                    {transactionCount} saved {transactionCount === 1 ? "transaction" : "transactions"} in this category.
                  </p>
                </div>
                <div className="rounded-[22px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4 text-right">
                  <p className="font-data text-[10px] uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">Average per txn</p>
                  <p className="mt-1 font-display text-3xl text-[#223044]">{formatCurrency(averageSpent)}</p>
                  {latestTransaction ? (
                    <p className="mt-2 font-data text-xs text-[rgba(34,48,68,0.58)]">
                      Latest: {formatDate(latestTransaction.transaction_date)}
                    </p>
                  ) : null}
                </div>
              </div>

              {error ? (
                <div className="mt-5 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm leading-6 text-rose-700">
                  {error}
                </div>
              ) : null}
            </div>

            <SectionCard title="Category trend" subtitle="Six-month movement for this category only.">
              <MonthlyTrendChart transactions={visibleTransactions} />
            </SectionCard>

            <SectionCard title="Transactions" subtitle="Every saved expense in this category.">
              {visibleTransactions.length ? (
                <div className="grid gap-4">
                  {visibleTransactions.map((transaction) => (
                    <article
                      key={transaction.id}
                      className="rounded-[28px] border border-[rgba(34,48,68,0.10)] bg-white/75 p-5 shadow-[0_18px_44px_rgba(34,48,68,0.06)]"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-2">
                          <h3 className="font-display text-2xl text-[#223044]">{transaction.merchant}</h3>
                          <p className="text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                            {transaction.notes || "No note saved."}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 font-data text-xs uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">
                            <span>{formatDate(transaction.transaction_date)}</span>
                            <span>•</span>
                            <span>{transaction.source}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-display text-3xl text-[#223044]">{formatCurrency(transaction.amount)}</p>
                          <div className="mt-3 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingTransaction(transaction)}
                              className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-3 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(transaction.id)}
                              disabled={deletingId === transaction.id}
                              className={`${FOCUSABLE} rounded-full border border-rose-500/20 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-500/8 disabled:cursor-not-allowed disabled:opacity-60`}
                            >
                              {deletingId === transaction.id ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-[28px] border border-dashed border-[rgba(34,48,68,0.16)] bg-white/60 p-8 text-center">
                  <p className="font-display text-3xl text-[#223044]">No transactions in this category yet</p>
                  <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                    Add one expense in this category and the trend will start to build.
                  </p>
                </div>
              )}
            </SectionCard>
          </section>

          <aside className={`${SHELL_CARD} p-5 sm:p-6`}>
            <p className="font-data text-xs uppercase tracking-[0.28em] text-[#F4A261]">Edit panel</p>
            <h2 className="font-display text-3xl text-[#223044]">Update this category&apos;s entries</h2>
            <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.70)]">
              Pick a transaction to edit it without leaving the detail view.
            </p>

            <div className="mt-6">
              {editingTransaction ? (
                <TransactionForm
                  categories={categories}
                  editingTransaction={editingTransaction}
                  onSubmit={handleSubmit}
                  onCancel={() => setEditingTransaction(null)}
                  busy={saving}
                />
              ) : (
                <div className="rounded-[24px] border border-dashed border-[rgba(34,48,68,0.16)] bg-white/60 p-6 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                  Select a transaction to edit it here.
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function BudgetPanel({ categories, budgets, alerts, onSaveBudget, savingBudget }) {
  const [form, setForm] = useState({ category_id: "", monthly_limit: "" });

  useEffect(() => {
    if (budgets.length && !form.category_id) {
      const firstBudget = budgets[0];
      setForm({
        category_id: String(firstBudget.category_id),
        monthly_limit: String(firstBudget.monthly_limit),
      });
    }
  }, [budgets, form.category_id]);

  function handleSelectCategory(categoryId) {
    const existingBudget = budgets.find((budget) => String(budget.category_id) === categoryId);
    setForm({
      category_id: categoryId,
      monthly_limit: existingBudget ? String(existingBudget.monthly_limit) : "",
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.category_id || !form.monthly_limit) {
      return;
    }
    await onSaveBudget({
      category_id: Number(form.category_id),
      monthly_limit: form.monthly_limit,
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div className={`${MINI_CARD} p-5`}>
        <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Budget setup</p>
        <h3 className="font-display text-2xl text-[#223044]">Set a monthly cap</h3>
        <p className="mt-1 text-sm leading-6 text-[rgba(34,48,68,0.70)]">
          Set monthly limits per category and the app will flag you at 80% usage.
        </p>
        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#223044]">Category</span>
            <select
              value={form.category_id}
              onChange={(e) => handleSelectCategory(e.target.value)}
              className={`${FOCUSABLE} w-full rounded-2xl border border-[rgba(34,48,68,0.12)] bg-white/85 px-4 py-3 text-[#223044]`}
            >
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <FormInput
            label="Monthly limit"
            type="number"
            step="0.01"
            min="0"
            value={form.monthly_limit}
            onChange={(e) => setForm((current) => ({ ...current, monthly_limit: e.target.value }))}
            placeholder="5000"
          />
          <button
            type="submit"
            disabled={savingBudget}
            className="rounded-2xl bg-cyan-400 px-5 py-3 font-medium text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {savingBudget ? "Saving..." : "Save budget"}
          </button>
        </form>
      </div>

      <div className={`${MINI_CARD} p-5`}>
        <p className="font-data text-xs uppercase tracking-[0.28em] text-[#F4A261]">Budget alerts</p>
        <h3 className="font-display text-2xl text-[#223044]">Current pressure points</h3>
        <p className="mt-1 text-sm leading-6 text-[rgba(34,48,68,0.70)]">Current month categories at or above the alert threshold.</p>
        <div className="mt-5 grid gap-3">
          {alerts.length ? (
            alerts.map((alert) => (
              <div key={alert.category_id} className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#223044]">{alert.category_name}</p>
                    <p className="font-data text-xs text-[rgba(34,48,68,0.58)]">
                      {formatCurrency(alert.spent_amount)} of {formatCurrency(alert.monthly_limit)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      alert.status === "critical"
                        ? "bg-rose-500/12 text-rose-700"
                        : "bg-[#F4A261]/20 text-[#8b4f12]"
                    }`}
                  >
                    {Math.round(alert.utilization * 100)}%
                  </span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-[rgba(34,48,68,0.08)]">
                  <div
                    className={`h-2 rounded-full ${alert.status === "critical" ? "bg-rose-500" : "bg-[#F4A261]"}`}
                    style={{ width: `${Math.min(alert.utilization * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-[20px] border border-dashed border-[rgba(34,48,68,0.16)] bg-[rgba(255,255,255,0.55)] p-5 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
              No active alerts yet. Add a budget to start tracking thresholds.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BudgetDetailPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState({ total_spend: 0, category_spend: [] });
  const [loading, setLoading] = useState(true);
  const [savingBudget, setSavingBudget] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiRequest("/categories"),
      apiRequest("/budgets"),
      apiRequest("/budgets/alerts"),
      apiRequest("/transactions/summary"),
    ])
      .then(([categoryData, budgetData, alertData, summaryData]) => {
        setCategories(categoryData);
        setBudgets(budgetData);
        setAlerts(alertData.alerts || []);
        setSummary(summaryData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const totalBudget = budgets.reduce((sum, budget) => sum + Number(budget.monthly_limit || 0), 0);
  const totalSpent = Number(summary.total_spend || 0);
  const budgetUsage = totalBudget > 0 ? Math.min(totalSpent / totalBudget, 1.25) : 0;
  const openAlerts = alerts.length;
  const safeCategories = categories.filter((category) => !budgets.some((budget) => String(budget.category_id) === String(category.id)));

  async function handleSaveBudget(payload) {
    setSavingBudget(true);
    setError("");
    try {
      await apiRequest("/budgets/upsert", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      const [categoryData, budgetData, alertData, summaryData] = await Promise.all([
        apiRequest("/categories"),
        apiRequest("/budgets"),
        apiRequest("/budgets/alerts"),
        apiRequest("/transactions/summary"),
      ]);
      setCategories(categoryData);
      setBudgets(budgetData);
      setAlerts(alertData.alerts || []);
      setSummary(summaryData);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingBudget(false);
    }
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <p className="font-data text-xs uppercase tracking-[0.34em] text-[#3E7C59]">Budgets & alerts</p>
          <h1 className="font-display text-4xl tracking-tight text-[#223044] sm:text-5xl">Keep limits visible</h1>
          <p className="max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.72)]">
            Set monthly caps per category, see progress at a glance, and catch pressure before it turns into a surprise.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Back to dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate("/forecast")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Forecast
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="space-y-6">
            <div className={`${SHELL_CARD} p-6 sm:p-7`}>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-3">
                  <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Budget overview</p>
                  <h2 className="font-display text-4xl tracking-tight text-[#223044]">{formatCurrency(totalSpent)}</h2>
                  <p className="max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.70)]">
                    This month&apos;s spend versus the sum of all category budgets.
                  </p>
                </div>
                <div className="rounded-[24px] border border-[rgba(34,48,68,0.08)] bg-white/75 p-5">
                  <p className="font-data text-[10px] uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">Budget usage</p>
                  <p className="mt-2 font-display text-3xl text-[#223044]">
                    {totalBudget ? Math.round(budgetUsage * 100) : 0}%
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                    {formatCurrency(totalBudget)} planned across all categories.
                  </p>
                </div>
              </div>

              {error ? (
                <div className="mt-5 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm leading-6 text-rose-700">
                  {error}
                </div>
              ) : null}

              <div className="mt-6 h-3 rounded-full bg-[rgba(34,48,68,0.08)]">
                <div
                  className={`h-3 rounded-full ${budgetUsage >= 1 ? "bg-rose-500" : budgetUsage >= 0.8 ? "bg-[#F4A261]" : "bg-[#3E7C59]"}`}
                  style={{ width: `${Math.min(budgetUsage * 100, 100)}%` }}
                />
              </div>
              <p className="mt-3 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                {totalBudget
                  ? budgetUsage >= 1
                    ? "Budgets are over the line. Tighten the categories that matter most."
                    : budgetUsage >= 0.8
                      ? "You are close to the cap. The app will surface alerts before the budget is fully used."
                      : "Spending is still in a comfortable range."
                  : "Add your first budget to start tracking progress."}
              </p>
            </div>

            <SectionCard title="Category budgets" subtitle="Edit limits quickly. Missing categories are listed below the form.">
              <BudgetPanel
                categories={categories}
                budgets={budgets}
                alerts={alerts}
                onSaveBudget={handleSaveBudget}
                savingBudget={savingBudget}
              />
            </SectionCard>

            <SectionCard title="Alert feed" subtitle="Recent category pressure, written like a notification feed.">
              {alerts.length ? (
                <div className="space-y-3">
                  {alerts.map((alert) => (
                    <div key={alert.category_id} className="rounded-[22px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-[#223044]">{alert.category_name}</p>
                          <p className="mt-1 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                            {formatCurrency(alert.spent_amount)} of {formatCurrency(alert.monthly_limit)} used this month.
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            alert.status === "critical"
                              ? "bg-rose-500/12 text-rose-700"
                              : "bg-[#F4A261]/20 text-[#8b4f12]"
                          }`}
                        >
                          {Math.round(alert.utilization * 100)}%
                        </span>
                      </div>
                      <div className="mt-3 h-2 rounded-full bg-[rgba(34,48,68,0.08)]">
                        <div
                          className={`h-2 rounded-full ${alert.status === "critical" ? "bg-rose-500" : "bg-[#F4A261]"}`}
                          style={{ width: `${Math.min(alert.utilization * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-[28px] border border-dashed border-[rgba(34,48,68,0.16)] bg-white/60 p-8 text-center">
                  <p className="font-display text-3xl text-[#223044]">No active alerts yet</p>
                  <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                    Once a category reaches the alert threshold, it will appear here with a clear usage summary.
                  </p>
                </div>
              )}
            </SectionCard>
          </section>

          <aside className="space-y-6">
            <div className={`${SHELL_CARD} p-5 sm:p-6`}>
              <p className="font-data text-xs uppercase tracking-[0.28em] text-[#F4A261]">Missing budgets</p>
              <h3 className="font-display text-3xl text-[#223044]">Add the categories you care about</h3>
              <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.70)]">
                The fast path stays in the same panel, so setting a limit feels like editing a list rather than filling a form.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {safeCategories.length ? (
                  safeCategories.map((category) => (
                    <span
                      key={category.id}
                      className="rounded-full border border-[rgba(34,48,68,0.12)] bg-white/70 px-3 py-2 text-sm text-[#223044]"
                    >
                      {category.name}
                    </span>
                  ))
                ) : (
                  <div className="rounded-[22px] border border-dashed border-[rgba(34,48,68,0.16)] bg-white/60 p-5 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                    Every category already has a budget.
                  </div>
                )}
              </div>
            </div>

            <div className={`${SHELL_CARD} p-5 sm:p-6`}>
              <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Quick read</p>
              <h3 className="font-display text-3xl text-[#223044]">What to act on first</h3>
              <div className="mt-4 grid gap-3">
                <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                  <p className="font-data text-xs uppercase tracking-[0.22em] text-[rgba(34,48,68,0.58)]">Open alerts</p>
                  <p className="mt-2 font-display text-3xl text-[#223044]">{openAlerts}</p>
                </div>
                <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                  <p className="font-data text-xs uppercase tracking-[0.22em] text-[rgba(34,48,68,0.58)]">Tracked budgets</p>
                  <p className="mt-2 font-display text-3xl text-[#223044]">{budgets.length}</p>
                </div>
                <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                  <p className="font-data text-xs uppercase tracking-[0.22em] text-[rgba(34,48,68,0.58)]">Budget pool</p>
                  <p className="mt-2 font-display text-3xl text-[#223044]">{formatCurrency(totalBudget)}</p>
                </div>
              </div>
              <div className="mt-4 rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-[rgba(247,243,234,0.92)] p-4 text-sm leading-6 text-[rgba(34,48,68,0.74)]">
                Alerts are shown as plain summaries, so the page feels like a checklist rather than a noisy notification center.
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function SettingsPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([apiRequest("/auth/me"), apiRequest("/categories"), apiRequest("/transactions"), apiRequest("/budgets")])
      .then(([profileData, categoryData, transactionData, budgetData]) => {
        setProfile(profileData);
        setCategories(categoryData);
        setTransactions(transactionData);
        setBudgets(budgetData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleLogout() {
    localStorage.removeItem("smart-expense-token");
    navigate("/login");
  }

  function downloadJson(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  async function handleExport() {
    setExporting(true);
    setError("");
    try {
      const summary = await apiRequest("/transactions/summary");
      downloadJson("smart-expense-export.json", {
        exported_at: new Date().toISOString(),
        profile,
        categories,
        budgets,
        summary,
        transactions,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <p className="font-data text-xs uppercase tracking-[0.34em] text-[#3E7C59]">Settings / profile</p>
          <h1 className="font-display text-4xl tracking-tight text-[#223044] sm:text-5xl">Account and data</h1>
          <p className="max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.72)]">
            Keep the account details simple, export your data when needed, and log out without digging through the app.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Back to dashboard
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className={`${FOCUSABLE} rounded-full bg-[#223044] px-4 py-2 text-sm font-medium text-[#F7F3EA] hover:bg-[#3E7C59]`}
          >
            Logout
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <section className="space-y-6">
            <div className={`${SHELL_CARD} p-6 sm:p-7`}>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Profile</p>
                  <h2 className="mt-2 font-display text-4xl tracking-tight text-[#223044]">{profile?.name || "Account"}</h2>
                  <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.70)]">{profile?.email || "No email loaded"}</p>
                </div>
                <div className="rounded-[24px] border border-[rgba(34,48,68,0.08)] bg-white/75 p-5">
                  <p className="font-data text-[10px] uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">Session</p>
                  <p className="mt-2 font-display text-3xl text-[#223044]">{localStorage.getItem("smart-expense-token") ? "Active" : "Signed out"}</p>
                  <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.68)]">JWT-based auth is stored locally for this demo.</p>
                </div>
              </div>

              {error ? (
                <div className="mt-5 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm leading-6 text-rose-700">
                  {error}
                </div>
              ) : null}
            </div>

            <SectionCard title="Your data" subtitle="A simple export of the data this demo currently has loaded.">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ["Transactions", String(transactions.length)],
                  ["Categories", String(categories.length)],
                  ["Budgets", String(budgets.length)],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-[22px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                    <p className="font-data text-xs uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">{label}</p>
                    <p className="mt-2 font-display text-3xl text-[#223044]">{value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExport}
                  disabled={exporting}
                  className={`${FOCUSABLE} rounded-2xl bg-[#223044] px-5 py-3 font-medium text-[#F7F3EA] transition hover:bg-[#3E7C59] disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {exporting ? "Exporting..." : "Download data export"}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/budgets")}
                  className={`${FOCUSABLE} rounded-2xl border border-[rgba(34,48,68,0.12)] px-5 py-3 font-medium text-[#223044] transition hover:bg-white/70`}
                >
                  Review budgets
                </button>
              </div>
            </SectionCard>
          </section>

          <aside className="space-y-6">
            <div className={`${SHELL_CARD} p-5 sm:p-6`}>
              <p className="font-data text-xs uppercase tracking-[0.28em] text-[#F4A261]">Security note</p>
              <h3 className="font-display text-3xl text-[#223044]">Simple, honest session handling</h3>
              <div className="mt-4 space-y-3 text-sm leading-6 text-[rgba(34,48,68,0.72)]">
                <p>The app uses a local JWT for sign-in so the flow stays easy to demo.</p>
                <p>Exports are generated on demand from the data currently loaded in the browser.</p>
                <p>For a production build, this page is where you would connect account deletion and full privacy controls.</p>
              </div>
            </div>

            <div className={`${SHELL_CARD} p-5 sm:p-6`}>
              <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Actions</p>
              <h3 className="font-display text-3xl text-[#223044]">Fast exits</h3>
              <div className="mt-5 grid gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/forecast")}
                  className={`${FOCUSABLE} rounded-[22px] border border-[rgba(34,48,68,0.08)] bg-white/70 px-4 py-4 text-left text-sm font-medium text-[#223044] hover:bg-white`}
                >
                  Open forecast
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/history")}
                  className={`${FOCUSABLE} rounded-[22px] border border-[rgba(34,48,68,0.08)] bg-white/70 px-4 py-4 text-left text-sm font-medium text-[#223044] hover:bg-white`}
                >
                  Open transaction history
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`${FOCUSABLE} rounded-[22px] border border-rose-500/20 bg-rose-500/8 px-4 py-4 text-left text-sm font-medium text-rose-700 hover:bg-rose-500/12`}
                >
                  Logout and clear session
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function TransactionTable({ transactions, onEdit, onDelete, deletingId }) {
  return (
    <div className={`${SHELL_CARD} overflow-hidden`}>
      <div className="border-b border-[rgba(34,48,68,0.08)] px-5 py-4">
        <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Ledger</p>
        <h3 className="font-display text-2xl text-[#223044]">Recent transactions</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[rgba(34,48,68,0.08)] text-left">
          <thead className="bg-[rgba(34,48,68,0.03)] text-xs uppercase tracking-[0.2em] text-[rgba(34,48,68,0.58)]">
            <tr>
              <th className="px-5 py-3">Merchant</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(34,48,68,0.08)]">
            {transactions.length ? (
              transactions.map((transaction) => (
                <tr key={transaction.id} className="bg-white/40">
                  <td className="px-5 py-4 text-sm text-[#223044]">
                    <div>{transaction.merchant}</div>
                    {transaction.notes ? <div className="mt-1 text-xs text-[rgba(34,48,68,0.58)]">{transaction.notes}</div> : null}
                  </td>
                  <td className="px-5 py-4 text-sm text-[#223044]">{transaction.category_name}</td>
                  <td className="px-5 py-4 text-sm text-[#223044]">{formatDate(transaction.transaction_date)}</td>
                  <td className="px-5 py-4 text-sm font-medium text-[#3E7C59]">{formatCurrency(transaction.amount)}</td>
                  <td className="px-5 py-4 text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onEdit(transaction)}
                        className={`${FOCUSABLE} rounded-xl border border-[rgba(34,48,68,0.10)] px-3 py-2 text-[#223044] transition hover:bg-white/80`}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onDelete(transaction.id)}
                        disabled={deletingId === transaction.id}
                        className={`${FOCUSABLE} rounded-xl border border-rose-500/20 px-3 py-2 text-rose-700 transition hover:bg-rose-500/8 disabled:cursor-not-allowed disabled:opacity-60`}
                      >
                        {deletingId === transaction.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-5 py-8 text-sm text-[rgba(34,48,68,0.68)]" colSpan="5">
                  No transactions yet. Add your first one above or scan a receipt.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReceiptScanner({ categories, onReceiptSaved }) {
  const [file, setFile] = useState(null);
  const [draft, setDraft] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }

    const nextPreview = URL.createObjectURL(file);
    setPreviewUrl(nextPreview);
    return () => URL.revokeObjectURL(nextPreview);
  }, [file]);

  async function handleExtract() {
    if (!file) {
      setError("Choose a receipt image first.");
      return;
    }

    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const data = await apiRequest("/receipts/extract", {
        method: "POST",
        body: formData,
      });
      setDraft({
        ...data,
        notes: "",
        category_id: String(data.suggested_category_id || ""),
        remember_category_override: true,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function updateDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function handleSave() {
    if (!draft) {
      return;
    }

    setSaving(true);
    setError("");
    try {
      await apiRequest("/receipts/confirm", {
        method: "POST",
        body: JSON.stringify({
          merchant: draft.merchant,
          amount: draft.amount,
          transaction_date: draft.transaction_date,
          category_id: Number(draft.category_id),
          notes: draft.notes || null,
          items: draft.items || [],
          overall_confidence: draft.overall_confidence,
          field_confidence: draft.field_confidence,
          raw_text: draft.raw_text,
          remember_category_override: draft.remember_category_override,
          currency: draft.currency || "INR",
        }),
      });
      setDraft(null);
      setFile(null);
      onReceiptSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SectionCard
      title="Receipt OCR"
      subtitle="Upload a receipt photo, review the extracted fields, and save the transaction only after confirmation."
    >
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <label className="relative block overflow-hidden rounded-[28px] border border-dashed border-[rgba(34,48,68,0.18)] bg-[linear-gradient(180deg,rgba(255,255,255,0.82),rgba(247,243,234,0.72))] p-5">
            <span className="mb-2 block text-sm font-medium text-[#223044]">Receipt image</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-[rgba(34,48,68,0.65)] file:mr-4 file:rounded-2xl file:border-0 file:bg-[#223044] file:px-4 file:py-2 file:font-medium file:text-[#F7F3EA] hover:file:bg-[#3E7C59]"
            />
            <p className="mt-3 text-xs leading-5 text-[rgba(34,48,68,0.66)]">
              Tap to upload or use your camera. The app will read the receipt, then let you correct anything that looks off.
            </p>
            <div className="pointer-events-none absolute inset-x-5 top-[58px] h-px overflow-hidden">
              <div className="animate-scan-line h-[2px] w-full bg-gradient-to-r from-transparent via-[#3E7C59] to-transparent opacity-70" />
            </div>
          </label>

          {previewUrl ? (
            <div className="rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/75 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-data text-[10px] uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">Selected image</p>
                  <p className="mt-1 text-sm text-[#223044]">{file?.name || "Receipt image"}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setDraft(null);
                  }}
                  className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-3 py-2 text-xs font-medium text-[#223044] hover:bg-white`}
                >
                  Remove
                </button>
              </div>
              <div className="mt-4 overflow-hidden rounded-[24px] border border-[rgba(34,48,68,0.08)] bg-[rgba(34,48,68,0.04)]">
                <img src={previewUrl} alt="Selected receipt preview" className="h-64 w-full object-contain sm:h-72" />
              </div>
            </div>
          ) : null}

          <button
            type="button"
            disabled={uploading}
            onClick={handleExtract}
            className={`${FOCUSABLE} rounded-2xl bg-[#223044] px-5 py-3 font-medium text-[#F7F3EA] transition hover:bg-[#3E7C59] disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {uploading ? "Extracting..." : "Extract receipt"}
          </button>
          {error ? (
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/8 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          {uploading ? (
            <div className="rounded-[22px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
              <div className="flex items-center gap-3">
                <div className="h-3 w-3 animate-pulse rounded-full bg-[#3E7C59]" />
                <p className="text-sm font-medium text-[#223044]">Reading the receipt</p>
              </div>
              <p className="mt-2 text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                The app is extracting merchant, amount, date, and items. Keep this tab open while it finishes.
              </p>
            </div>
          ) : null}
        </div>

        <div className={`${MINI_CARD} p-5`}>
          {draft ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Confidence</p>
                  <p className="mt-1 font-display text-4xl text-[#223044]">{Math.round((draft.overall_confidence || 0) * 100)}%</p>
                </div>
                <div className="rounded-[18px] border border-[rgba(34,48,68,0.08)] bg-[rgba(62,124,89,0.08)] px-3 py-2 text-right">
                  <p className="font-data text-[10px] uppercase tracking-[0.2em] text-[rgba(34,48,68,0.56)]">Suggested</p>
                  <p className="text-sm font-medium text-[#223044]">{draft.suggested_category_name || "Miscellaneous"}</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["Merchant", draft.field_confidence?.merchant],
                  ["Amount", draft.field_confidence?.amount],
                  ["Date", draft.field_confidence?.date],
                  ["Items", draft.field_confidence?.items],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-[#223044]">{label}</p>
                      <p className="font-data text-xs text-[rgba(34,48,68,0.58)]">{Math.round(Number(value || 0) * 100)}%</p>
                    </div>
                    <div className="h-2 rounded-full bg-[rgba(34,48,68,0.08)]">
                      <div
                        className="h-2 rounded-full bg-[#3E7C59]"
                        style={{ width: `${Math.round(Number(value || 0) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <FormInput
                  label="Merchant"
                  value={draft.merchant}
                  onChange={(e) => updateDraft("merchant", e.target.value)}
                />
                <FormInput
                  label="Amount"
                  type="number"
                  step="0.01"
                  value={draft.amount}
                  onChange={(e) => updateDraft("amount", e.target.value)}
                />
                <FormInput
                  label="Date"
                  type="date"
                  value={draft.transaction_date}
                  onChange={(e) => updateDraft("transaction_date", e.target.value)}
                />
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[#223044]">Category</span>
                  <select
                    value={draft.category_id}
                    onChange={(e) => updateDraft("category_id", e.target.value)}
                    className={`${FOCUSABLE} w-full rounded-2xl border border-[rgba(34,48,68,0.12)] bg-white/85 px-4 py-3 text-[#223044]`}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex items-center gap-3 rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 px-4 py-3 text-sm text-[#223044]">
                <input
                  type="checkbox"
                  checked={draft.remember_category_override}
                  onChange={(e) => updateDraft("remember_category_override", e.target.checked)}
                  className="h-4 w-4 rounded border-[rgba(34,48,68,0.18)] bg-white text-[#3E7C59]"
                />
                Remember this category for this merchant
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#223044]">Notes</span>
                <textarea
                  value={draft.notes}
                  onChange={(e) => updateDraft("notes", e.target.value)}
                  rows="3"
                  className={`${FOCUSABLE} w-full rounded-2xl border border-[rgba(34,48,68,0.12)] bg-white/85 px-4 py-3 text-[#223044] placeholder:text-[rgba(34,48,68,0.38)]`}
                  placeholder="Optional note"
                />
              </label>

              {draft.items?.length ? (
                <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                  <p className="text-sm font-medium text-[#223044]">Extracted items</p>
                  <ul className="mt-3 space-y-2 text-sm text-[rgba(34,48,68,0.72)]">
                    {draft.items.map((item, index) => (
                      <li key={`${item.name}-${index}`} className="flex items-center justify-between gap-3">
                        <span>{item.name}</span>
                        <span className="font-data text-[rgba(34,48,68,0.58)]">{item.amount ? formatCurrency(item.amount) : "—"}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {draft.parser_notes?.length ? (
                <div className="rounded-[20px] border border-[#F4A261]/30 bg-[#F4A261]/12 p-4">
                  <p className="text-sm font-medium text-[#223044]">OCR status</p>
                  <ul className="mt-3 space-y-2 text-sm text-[rgba(34,48,68,0.72)]">
                    {draft.parser_notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className={`${FOCUSABLE} rounded-2xl bg-[#223044] px-5 py-3 font-medium text-[#F7F3EA] transition hover:bg-[#3E7C59] disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {saving ? "Saving..." : "Save transaction"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(null);
                    setError("");
                  }}
                  className={`${FOCUSABLE} rounded-2xl border border-[rgba(34,48,68,0.12)] px-5 py-3 font-medium text-[#223044] transition hover:bg-white/70`}
                >
                  Clear
                </button>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-full border border-[rgba(34,48,68,0.08)] bg-white/70 px-4 py-2 font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">
                Waiting for a receipt
              </div>
              <p className="font-display text-3xl text-[#223044]">No receipt loaded</p>
              <p className="mt-2 max-w-md text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                Upload a receipt image on the left to extract fields, review confidence, and save it as a transaction.
              </p>
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
}

function ReceiptScanPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/categories")
      .then(setCategories)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="font-data text-xs uppercase tracking-[0.34em] text-[#3E7C59]">Receipt scan</p>
          <h1 className="mt-2 font-display text-4xl tracking-tight text-[#223044]">Scan a receipt and review the draft</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate("/add")}
          className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
        >
          Back
        </button>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
          <div className="h-[520px] animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
        </div>
      ) : error ? (
        <div className="rounded-[24px] border border-rose-500/20 bg-rose-500/10 p-5 text-sm leading-6 text-rose-700">
          Couldn&apos;t load categories. Refresh the page and try again.
        </div>
      ) : (
        <div className="grid gap-6">
          <ReceiptScanner categories={categories} onReceiptSaved={() => navigate("/dashboard")} />
        </div>
      )}
    </div>
  );
}

function SmsScanner({ categories, onSmsSaved }) {
  const [smsText, setSmsText] = useState("");
  const [draft, setDraft] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleFileUpload(file) {
    if (!file) {
      return;
    }
    const text = await file.text();
    setSmsText(text);
  }

  async function handleParse() {
    if (!smsText.trim()) {
      setError("Paste SMS text or upload a .txt file first.");
      return;
    }

    setParsing(true);
    setError("");
    try {
      const data = await apiRequest("/sms/parse", {
        method: "POST",
        body: JSON.stringify({ sms_text: smsText }),
      });
      setDraft({
        ...data,
        notes: "",
        category_id: String(data.suggested_category_id || ""),
        remember_category_override: true,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setParsing(false);
    }
  }

  function updateDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function handleSave() {
    if (!draft) {
      return;
    }

    setSaving(true);
    setError("");
    try {
      await apiRequest("/sms/confirm", {
        method: "POST",
        body: JSON.stringify({
          merchant: draft.merchant,
          amount: draft.amount,
          transaction_date: draft.transaction_date,
          category_id: Number(draft.category_id),
          notes: draft.notes || null,
          sms_format: draft.sms_format,
          overall_confidence: draft.overall_confidence,
          parser_notes: draft.parser_notes,
          remember_category_override: draft.remember_category_override,
          currency: draft.currency || "INR",
        }),
      });
      setDraft(null);
      setSmsText("");
      onSmsSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SectionCard
      title="SMS / UPI parser"
      subtitle="Paste transaction SMS text or upload a .txt file, then review the extracted details before saving."
    >
      <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-4">
          <label className="relative block overflow-hidden rounded-[28px] border border-dashed border-[rgba(34,48,68,0.18)] bg-[linear-gradient(180deg,rgba(255,255,255,0.82),rgba(247,243,234,0.72))] p-5">
            <span className="mb-2 block text-sm font-medium text-[#223044]">Upload SMS text file</span>
            <input
              type="file"
              accept=".txt,text/plain"
              onChange={(e) => handleFileUpload(e.target.files?.[0] || null)}
              className="block w-full text-sm text-[rgba(34,48,68,0.65)] file:mr-4 file:rounded-2xl file:border-0 file:bg-[#223044] file:px-4 file:py-2 file:font-medium file:text-[#F7F3EA] hover:file:bg-[#3E7C59]"
            />
            <p className="mt-3 text-xs leading-5 text-[rgba(34,48,68,0.66)]">
              This simulates bank/UPI SMS access without device permissions. Raw SMS text is not stored after parsing.
            </p>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#223044]">SMS text</span>
            <textarea
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              rows="9"
              className={`${FOCUSABLE} w-full rounded-2xl border border-[rgba(34,48,68,0.12)] bg-white/85 px-4 py-3 text-[#223044] placeholder:text-[rgba(34,48,68,0.38)]`}
              placeholder='Example: "Rs.150.00 debited from your A/c XXX123 to SWIGGY via UPI on 04-07-26"'
            />
          </label>
          <button
            type="button"
            disabled={parsing}
            onClick={handleParse}
            className={`${FOCUSABLE} rounded-2xl bg-[#223044] px-5 py-3 font-medium text-[#F7F3EA] transition hover:bg-[#3E7C59] disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {parsing ? "Parsing..." : "Parse SMS"}
          </button>
          {error ? (
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}
        </div>

        <div className={`${MINI_CARD} p-5`}>
          {draft ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-data text-xs uppercase tracking-[0.28em] text-[#3E7C59]">Confidence</p>
                  <p className="mt-1 font-display text-4xl text-[#223044]">{Math.round((draft.overall_confidence || 0) * 100)}%</p>
                </div>
                <div className="rounded-[18px] border border-[rgba(34,48,68,0.08)] bg-[rgba(62,124,89,0.08)] px-3 py-2 text-right">
                  <p className="font-data text-[10px] uppercase tracking-[0.2em] text-[rgba(34,48,68,0.56)]">Format</p>
                  <p className="text-sm font-medium text-[#223044]">{draft.sms_format}</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <FormInput
                  label="Merchant"
                  value={draft.merchant}
                  onChange={(e) => updateDraft("merchant", e.target.value)}
                />
                <FormInput
                  label="Amount"
                  type="number"
                  step="0.01"
                  value={draft.amount}
                  onChange={(e) => updateDraft("amount", e.target.value)}
                />
                <FormInput
                  label="Date"
                  type="date"
                  value={draft.transaction_date}
                  onChange={(e) => updateDraft("transaction_date", e.target.value)}
                />
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[#223044]">Category</span>
                  <select
                    value={draft.category_id}
                    onChange={(e) => updateDraft("category_id", e.target.value)}
                    className={`${FOCUSABLE} w-full rounded-2xl border border-[rgba(34,48,68,0.12)] bg-white/85 px-4 py-3 text-[#223044]`}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex items-center gap-3 rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 px-4 py-3 text-sm text-[#223044]">
                <input
                  type="checkbox"
                  checked={draft.remember_category_override}
                  onChange={(e) => updateDraft("remember_category_override", e.target.checked)}
                  className="h-4 w-4 rounded border-[rgba(34,48,68,0.18)] bg-white text-[#3E7C59]"
                />
                Remember this category for this merchant
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#223044]">Notes</span>
                <textarea
                  value={draft.notes}
                  onChange={(e) => updateDraft("notes", e.target.value)}
                  rows="3"
                  className={`${FOCUSABLE} w-full rounded-2xl border border-[rgba(34,48,68,0.12)] bg-white/85 px-4 py-3 text-[#223044] placeholder:text-[rgba(34,48,68,0.38)]`}
                  placeholder="Optional note"
                />
              </label>

              {draft.parser_notes?.length ? (
                <div className="rounded-[20px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4">
                  <p className="text-sm font-medium text-[#223044]">Parser notes</p>
                  <ul className="mt-3 space-y-2 text-sm text-[rgba(34,48,68,0.72)]">
                    {draft.parser_notes.map((note) => (
                      <li key={note}>• {note}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className={`${FOCUSABLE} rounded-2xl bg-[#223044] px-5 py-3 font-medium text-[#F7F3EA] transition hover:bg-[#3E7C59] disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {saving ? "Saving..." : "Save transaction"}
                </button>
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className={`${FOCUSABLE} rounded-2xl border border-[rgba(34,48,68,0.12)] px-5 py-3 font-medium text-[#223044] transition hover:bg-white/70`}
                >
                  Clear
                </button>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
              <p className="font-display text-3xl text-[#223044]">No SMS parsed yet</p>
              <p className="mt-2 max-w-md text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                Paste an UPI/bank transaction message or upload a text file to extract amount, merchant, and date.
              </p>
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({ total_spend: 0, category_spend: [] });
  const [forecast, setForecast] = useState({ total_predicted_spend: 0, category_forecasts: [], user_history_days: 0, user_history_points: 0 });
  const [budgets, setBudgets] = useState([]);
  const [budgetAlerts, setBudgetAlerts] = useState([]);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [savingBudget, setSavingBudget] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [dashboardLoading, setDashboardLoading] = useState(true);

  function handleDashboardError(err) {
    setError(err.message);
    if (err.message.includes("Could not validate credentials")) {
      localStorage.removeItem("smart-expense-token");
      navigate("/login");
    }
  }

  async function loadDashboard() {
    const [userData, categoryData, transactionData, summaryData, forecastData, budgetData, alertData] = await Promise.all([
      apiRequest("/auth/me"),
      apiRequest("/categories"),
      apiRequest("/transactions"),
      apiRequest("/transactions/summary"),
      apiRequest("/forecast/next-month"),
      apiRequest("/budgets"),
      apiRequest("/budgets/alerts"),
    ]);
    setUser(userData);
    setCategories(categoryData);
    setTransactions(transactionData);
    setSummary(summaryData);
    setForecast(forecastData);
    setBudgets(budgetData);
    setBudgetAlerts(alertData.alerts || []);
  }

  useEffect(() => {
    loadDashboard()
      .catch(handleDashboardError)
      .finally(() => setDashboardLoading(false));
  }, [navigate]);

  async function handleSubmitTransaction(payload) {
    setBusy(true);
    setError("");
    try {
      const path = editingTransaction ? `/transactions/${editingTransaction.id}` : "/transactions";
      const method = editingTransaction ? "PUT" : "POST";
      await apiRequest(path, {
        method,
        body: JSON.stringify(payload),
      });
      setEditingTransaction(null);
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteTransaction(transactionId) {
    const confirmed = window.confirm("Delete this transaction?");
    if (!confirmed) {
      return;
    }

    setDeletingId(transactionId);
    setError("");
    try {
      await apiRequest(`/transactions/${transactionId}`, { method: "DELETE" });
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  async function refreshDashboard() {
    setDashboardLoading(true);
    try {
      await loadDashboard();
    } finally {
      setDashboardLoading(false);
    }
  }

  async function handleSaveBudget(payload) {
    setSavingBudget(true);
    setError("");
    try {
      await apiRequest("/budgets/upsert", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      await refreshDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingBudget(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("smart-expense-token");
    navigate("/login");
  }

  const totalTransactions = transactions.length;
  const hasTransactions = totalTransactions > 0;
  const totalBudget = budgets.reduce((sum, budget) => sum + Number(budget.monthly_limit || 0), 0);
  const goToAddPage = () => navigate("/add");

  function jumpTo(sectionId) {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <header className={`${SHELL_CARD} flex flex-col gap-4 px-5 py-4 md:flex-row md:items-center md:justify-between`}>
        <div className="space-y-2">
          <p className="font-data text-xs uppercase tracking-[0.34em] text-[#3E7C59]">Smart Expense Tracker AI</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl tracking-tight text-[#223044]">Effortless money capture</h1>
            <span className="rounded-full border border-[rgba(34,48,68,0.08)] bg-white/70 px-3 py-1 font-data text-xs uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">
              {user?.email || "loading..."}
            </span>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.70)]">
            Scan receipts, paste UPI messages, and keep the ledger calm enough that you actually want to use it.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => jumpTo("receipt-ocr")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Scan receipt
          </button>
          <button
            type="button"
            onClick={() => jumpTo("manual-entry")}
            className={`${FOCUSABLE} rounded-full bg-[#223044] px-4 py-2 text-sm font-medium text-[#F7F3EA] hover:bg-[#3E7C59]`}
          >
            Add transaction
          </button>
          <button
            type="button"
            onClick={() => navigate("/history")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            History
          </button>
          <button
            type="button"
            onClick={() => navigate("/forecast")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Forecast
          </button>
          <button
            type="button"
            onClick={() => navigate("/budgets")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Budgets
          </button>
          <button
            type="button"
            onClick={() => navigate("/settings")}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
          >
            Settings
          </button>
          <button
            onClick={handleLogout}
            className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white/70`}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="mt-6 grid gap-6">
        {dashboardLoading ? (
          <div className="grid gap-6">
            <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="h-72 animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
              <div className="h-72 animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-28 animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
              ))}
            </div>
            <div className="h-72 animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
            <div className="h-80 animate-pulse rounded-[28px] border border-[rgba(34,48,68,0.08)] bg-white/60" />
          </div>
        ) : (
          <>
            {error ? (
              <div className="flex items-center justify-between gap-3 rounded-[22px] border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-700">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => {
                    setDashboardLoading(true);
                    setError("");
                    loadDashboard()
                      .catch(handleDashboardError)
                      .finally(() => setDashboardLoading(false));
                  }}
                  className="rounded-full border border-rose-500/20 px-3 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-500/10"
                >
                  Retry
                </button>
              </div>
            ) : null}

            <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <div className={`${SHELL_CARD} p-6 sm:p-7`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-4">
                    <div className="inline-flex rounded-full border border-[rgba(34,48,68,0.08)] bg-white/70 px-3 py-1 font-data text-[10px] uppercase tracking-[0.28em] text-[#3E7C59]">
                      Dashboard
                    </div>
                    <div>
                      <h2 className="font-display text-4xl leading-tight text-[#223044] sm:text-5xl">
                        {hasTransactions ? "Your spending is finally visible" : "Start with one expense"}
                      </h2>
                      <p className="mt-3 max-w-2xl text-sm leading-6 text-[rgba(34,48,68,0.72)]">
                        {hasTransactions
                          ? "This view keeps the whole month in one frame: what you spent, where it went, what is near a limit, and what next month may look like."
                          : "Add a manual transaction or scan a receipt. The dashboard will fill in as soon as the first entry is saved."}
                      </p>
                    </div>
                  </div>
                  <div className="hidden rounded-[22px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4 text-right sm:block">
                    <p className="font-data text-[10px] uppercase tracking-[0.24em] text-[rgba(34,48,68,0.58)]">Current month</p>
                    <p className="mt-1 font-display text-3xl text-[#223044]">{formatCurrency(summary.total_spend)}</p>
                    <p className="mt-2 font-data text-xs text-[rgba(34,48,68,0.58)]">{totalTransactions} saved transactions</p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {[
                    ["Spend", formatCurrency(summary.total_spend)],
                    ["Transactions", String(totalTransactions)],
                    ["Tracked categories", String(summary.category_spend.length)],
                  ].map(([label, value], index) => (
                    <div
                      key={label}
                      className={`animate-float-in stagger-${index + 1} rounded-[22px] border border-[rgba(34,48,68,0.08)] bg-white/70 p-4`}
                    >
                      <p className="font-data text-[10px] uppercase tracking-[0.28em] text-[rgba(34,48,68,0.58)]">{label}</p>
                      <p className="mt-2 font-display text-3xl text-[#223044]">{value}</p>
                    </div>
                  ))}
                </div>

                {!hasTransactions ? (
                  <div className="mt-6 rounded-[24px] border border-dashed border-[rgba(34,48,68,0.16)] bg-white/55 p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-2">
                        <p className="font-display text-2xl text-[#223044]">Add your first transaction</p>
                        <p className="max-w-xl text-sm leading-6 text-[rgba(34,48,68,0.68)]">
                          Start with a manual entry or scan a receipt. Once one transaction is saved, the whole dashboard fills in.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={goToAddPage}
                          className={`${FOCUSABLE} rounded-full bg-[#223044] px-4 py-2 text-sm font-medium text-[#F7F3EA] hover:bg-[#3E7C59]`}
                        >
                          Add transaction
                        </button>
                        <button
                          type="button"
                          onClick={() => jumpTo("receipt-ocr")}
                          className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
                        >
                          Scan receipt
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              <ForecastDial
                predictedTotal={forecast.total_predicted_spend || 0}
                budgetTotal={totalBudget}
                historyDays={forecast.user_history_days || 0}
                historyPoints={forecast.user_history_points || 0}
              />
            </section>

            <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
              <SectionCard title="Monthly trend" subtitle="Six-month spend trend from saved transactions.">
                <MonthlyTrendChart transactions={transactions} />
              </SectionCard>
            <SectionCard title="Budget heat" subtitle="Categories nearing the cap are surfaced first.">
              <BudgetPanel
                categories={categories}
                budgets={budgets}
                alerts={budgetAlerts}
                onSaveBudget={handleSaveBudget}
                savingBudget={savingBudget}
              />
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => navigate("/budgets")}
                  className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
                >
                  Open budgets
                </button>
              </div>
            </SectionCard>
            </section>

            <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
              <SectionCard
                id="manual-entry"
                title={editingTransaction ? "Edit transaction" : "Add transaction"}
                subtitle="Create, update, and remove transactions before the AI layers do their work."
              >
                <TransactionForm
                  categories={categories}
                  editingTransaction={editingTransaction}
                  onSubmit={handleSubmitTransaction}
                  onCancel={() => setEditingTransaction(null)}
                  busy={busy}
                />
              </SectionCard>

            </section>

            <div id="receipt-ocr">
              <ReceiptScanner categories={categories} onReceiptSaved={refreshDashboard} />
            </div>

            <SmsScanner categories={categories} onSmsSaved={refreshDashboard} />

            <SectionCard title="Spend map" subtitle="A fast read on where the money went this month.">
              <SpendCharts summary={summary} onCategorySelect={(categoryId) => navigate(`/categories/${categoryId}`)} />
            </SectionCard>

            <SectionCard title="Forecast" subtitle="Next month prediction with a pooled fallback when the user history is thin.">
              <ForecastCharts forecast={forecast} />
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => navigate("/forecast")}
                  className={`${FOCUSABLE} rounded-full border border-[rgba(34,48,68,0.12)] bg-white/80 px-4 py-2 text-sm font-medium text-[#223044] hover:bg-white`}
                >
                  Open forecast view
                </button>
              </div>
            </SectionCard>

            <TransactionTable
              transactions={transactions}
              onEdit={setEditingTransaction}
              onDelete={handleDeleteTransaction}
              deletingId={deletingId}
            />

              <button
                type="button"
                onClick={goToAddPage}
                className={`${FOCUSABLE} fixed bottom-5 right-5 z-20 rounded-full bg-[#223044] px-5 py-3 text-sm font-medium text-[#F7F3EA] shadow-[0_20px_40px_rgba(34,48,68,0.25)] hover:bg-[#3E7C59] sm:bottom-6 sm:right-6`}
              >
                Add transaction
              </button>
          </>
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("smart-expense-token"));

  useEffect(() => {
    function onStorage(e) {
      if (e.key === "smart-expense-token") {
        setToken(e.newValue);
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Patch localStorage so in-tab writes also trigger a re-render
  useEffect(() => {
    const orig = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function (key, value) {
      orig(key, value);
      if (key === "smart-expense-token") setToken(value);
    };
    const origRemove = localStorage.removeItem.bind(localStorage);
    localStorage.removeItem = function (key) {
      origRemove(key);
      if (key === "smart-expense-token") setToken(null);
    };
    return () => {
      localStorage.setItem = orig;
      localStorage.removeItem = origRemove;
    };
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} replace />} />
      <Route path="/login" element={<AuthLayout mode="login" />} />
      <Route path="/signup" element={<AuthLayout mode="signup" />} />
      <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/login" replace />} />
      <Route path="/add" element={token ? <AddTransactionHub /> : <Navigate to="/login" replace />} />
      <Route path="/manual-entry" element={token ? <ManualTransactionPage /> : <Navigate to="/login" replace />} />
      <Route path="/history" element={token ? <TransactionHistoryPage /> : <Navigate to="/login" replace />} />
      <Route path="/categories/:categoryId" element={token ? <CategoryDetailPage /> : <Navigate to="/login" replace />} />
      <Route path="/forecast" element={token ? <ForecastDetailPage /> : <Navigate to="/login" replace />} />
      <Route path="/budgets" element={token ? <BudgetDetailPage /> : <Navigate to="/login" replace />} />
      <Route path="/settings" element={token ? <SettingsPage /> : <Navigate to="/login" replace />} />
      <Route path="/receipt-scan" element={token ? <ReceiptScanPage /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
