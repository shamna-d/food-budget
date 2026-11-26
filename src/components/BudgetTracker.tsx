"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Delete,
  History,
  LogOut,
  Check,
  Pencil,
  Trash2,
  X,
  Utensils,
} from "lucide-react";
import {
  addExpenseAction,
  deleteExpenseAction,
  logoutAction,
  updateTargetAction,
} from "@/app/actions";

type ExpenseItem = {
  id: number;
  amount: number;
  tag: string;
  createdAt: string;
};

interface Props {
  initialTotal: number;
  initialTarget: number;
  recentAmounts: number[];
  expenses: ExpenseItem[];
}

const TAGS = ["Food", "Tea/Snacks", "Breakfast", "Lunch", "Dinner"];
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "DEL"];

export default function BudgetTracker({
  initialTotal,
  initialTarget,
  recentAmounts,
  expenses,
}: Props) {
  const [input, setInput] = useState("");
  const [selectedTag, setSelectedTag] = useState("Food");
  const [showHistory, setShowHistory] = useState(false);
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetDraft, setTargetDraft] = useState(String(initialTarget));
  const [floatingAmount, setFloatingAmount] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const remaining = initialTarget - initialTotal;
  const percent = Math.min(
    100,
    Math.round((initialTotal / Math.max(1, initialTarget)) * 100)
  );
  const isOver = remaining < 0;

  const monthName = new Intl.DateTimeFormat("en-IN", { month: "long" }).format(
    new Date()
  );

  const vibrate = (ms = 12) => {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(ms);
    }
  };

  const handleKeyPress = (key: string) => {
    vibrate(10);
    if (key === "DEL") {
      setInput((prev) => prev.slice(0, -1));
      return;
    }
    if (input.length >= 6) return;
    if ((input === "" || input === "0") && (key === "0" || key === "00")) return;
    setInput((prev) => prev + key);
  };

  const submitAmount = (amountToAdd: number) => {
    if (!amountToAdd || amountToAdd <= 0 || isPending) return;
    vibrate(25);
    setFloatingAmount(amountToAdd);
    setInput("");

    startTransition(async () => {
      await addExpenseAction(amountToAdd, selectedTag);
      setTimeout(() => setFloatingAmount(null), 900);
    });
  };

  const saveTarget = () => {
    const parsed = parseInt(targetDraft, 10);
    if (!parsed || parsed <= 0) {
      setEditingTarget(false);
      setTargetDraft(String(initialTarget));
      return;
    }
    setEditingTarget(false);
    startTransition(async () => {
      await updateTargetAction(parsed);
    });
  };

  const handleDelete = (id: number) => {
    vibrate(15);
    startTransition(async () => {
      await deleteExpenseAction(id);
    });
  };

  const progressColor = isOver
    ? "bg-rose-500"
    : percent >= 80
    ? "bg-amber-400"
    : "bg-emerald-500";

  return (
    <main className="mx-auto flex h-[100dvh] max-w-md flex-col justify-between overflow-hidden bg-zinc-950 px-4 pb-5 pt-4 text-zinc-100">
      {/* Top Bar */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Utensils className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-200">
            {monthName} Food
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHistory(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 active:scale-95"
            aria-label="History"
          >
            <History className="h-4 w-4" />
          </button>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 active:scale-95"
              aria-label="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </header>

      {/* Monthly Summary Card */}
      <section className="relative mt-3 rounded-3xl border border-zinc-800/80 bg-zinc-900/70 p-4 shadow-lg">
        {/* Floating +₹ Animation */}
        <AnimatePresence>
          {floatingAmount !== null && (
            <motion.div
              key="floating"
              initial={{ opacity: 0, y: 16, scale: 0.85 }}
              animate={{ opacity: 1, y: -18, scale: 1 }}
              exit={{ opacity: 0, y: -36, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              className="pointer-events-none absolute right-5 top-3 rounded-full bg-emerald-500/20 px-3 py-1 text-sm font-bold text-emerald-400"
            >
              +₹{floatingAmount.toLocaleString("en-IN")}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-400">Spent this month</p>
            <motion.p
              key={initialTotal}
              initial={{ scale: 1.06 }}
              animate={{ scale: 1 }}
              className="mt-0.5 text-3xl font-bold tracking-tight text-white"
            >
              ₹{initialTotal.toLocaleString("en-IN")}
            </motion.p>
          </div>

          <div className="text-right">
            <p className="text-xs text-zinc-400">
              {isOver ? "Over budget" : "Left to spend"}
            </p>
            <p
              className={`text-lg font-semibold ${
                isOver ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              ₹{Math.abs(remaining).toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
          <motion.div
            className={`h-full rounded-full ${progressColor}`}
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>

        {/* Target Row */}
        <div className="mt-2.5 flex items-center justify-between text-xs text-zinc-400">
          <span>{percent}% used</span>
          {editingTarget ? (
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={targetDraft}
                onChange={(e) => setTargetDraft(e.target.value)}
                className="w-20 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-right text-xs text-white outline-none focus:border-emerald-500"
                autoFocus
              />
              <button
                type="button"
                onClick={saveTarget}
                className="rounded-lg bg-emerald-500 p-1 text-zinc-950"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setTargetDraft(String(initialTarget));
                setEditingTarget(true);
              }}
              className="flex items-center gap-1 text-zinc-300 hover:text-white"
            >
              <span>Target: ₹{initialTarget.toLocaleString("en-IN")}</span>
              <Pencil className="h-3 w-3 text-zinc-500" />
            </button>
          )}
        </div>
      </section>

      {/* Live Amount Display & Tag Pills */}
      <section className="my-auto flex flex-col items-center justify-center py-2">
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-2xl font-medium text-zinc-500">₹</span>
          <motion.span
            key={input || "0"}
            initial={{ scale: 0.94, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.1 }}
            className={`text-5xl font-bold tracking-tight ${
              input ? "text-white" : "text-zinc-700"
            }`}
          >
            {input ? Number(input).toLocaleString("en-IN") : "0"}
          </motion.span>
        </div>

        {/* Tags */}
        <div className="no-scrollbar mt-3 flex w-full items-center justify-center gap-1.5 overflow-x-auto px-1">
          {TAGS.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  vibrate(8);
                  setSelectedTag(tag);
                }}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                    : "bg-zinc-900 text-zinc-400"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick-Add Recent Amounts Strip */}
      {recentAmounts.length > 0 && (
        <section className="mb-3">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-0.5">
            <span className="shrink-0 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Recent
            </span>
            {recentAmounts.map((amt) => (
              <motion.button
                key={amt}
                type="button"
                whileTap={{ scale: 0.9 }}
                disabled={isPending}
                onClick={() => submitAmount(amt)}
                className="shrink-0 rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-zinc-200 active:border-emerald-500/50 active:bg-emerald-500/15"
              >
                +₹{amt}
              </motion.button>
            ))}
          </div>
        </section>
      )}

      {/* Thumb-Friendly Numpad + Add Button */}
      <section className="space-y-2.5">
        <div className="grid grid-cols-3 gap-2">
          {KEYS.map((key) => (
            <motion.button
              key={key}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => handleKeyPress(key)}
              className="flex h-14 items-center justify-center rounded-2xl bg-zinc-900/90 text-xl font-semibold text-zinc-100 active:bg-zinc-800"
            >
              {key === "DEL" ? <Delete className="h-5 w-5 text-zinc-400" /> : key}
            </motion.button>
          ))}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          disabled={!input || isPending}
          onClick={() => submitAmount(parseInt(input, 10))}
          className="flex h-14 w-full items-center justify-center rounded-2xl bg-emerald-500 text-base font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none"
        >
          {isPending
            ? "Adding..."
            : input
            ? `Add ₹${Number(input).toLocaleString("en-IN")}`
            : "Enter Amount"}
        </motion.button>
      </section>

      {/* Slide-Up History Drawer */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[75dvh] max-w-md flex-col rounded-t-3xl border-t border-zinc-800 bg-zinc-900 p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">
                  {monthName} History ({expenses.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowHistory(false)}
                  className="rounded-full bg-zinc-800 p-1.5 text-zinc-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto pr-1">
                {expenses.length === 0 ? (
                  <p className="py-10 text-center text-sm text-zinc-500">
                    No expenses logged this month yet.
                  </p>
                ) : (
                  expenses.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-2xl border border-zinc-800/80 bg-zinc-950/70 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-zinc-100">
                          ₹{item.amount.toLocaleString("en-IN")}{" "}
                          <span className="ml-1 rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-normal text-zinc-400">
                            {item.tag}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-500">
                          {new Intl.DateTimeFormat("en-IN", {
                            day: "numeric",
                            month: "short",
                            hour: "numeric",
                            minute: "2-digit",
                          }).format(new Date(item.createdAt))}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(item.id)}
                        className="rounded-xl p-2 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
