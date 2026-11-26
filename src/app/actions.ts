"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { desc, eq, gte, lt } from "drizzle-orm";
import { db } from "@/db";
import { expenses, settings } from "@/db/schema";
import { COOKIE_NAME, createSessionToken } from "@/lib/auth";

export async function loginAction(
  _prevState: { error?: string },
  formData: FormData
) {
  const username = formData.get("username")?.toString().trim();
  const password = formData.get("password")?.toString();

  if (
    username !== process.env.APP_USERNAME ||
    password !== process.env.APP_PASSWORD
  ) {
    return { error: "Invalid username or password" };
  }

  const token = await createSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: "/",
  });

  redirect("/");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  redirect("/login");
}

export async function addExpenseAction(amount: number, tag: string) {
  if (!Number.isInteger(amount) || amount <= 0 || amount > 1000000) {
    throw new Error("Invalid amount");
  }

  await db.insert(expenses).values({
    amount,
    tag: tag || "Food",
    createdAt: new Date(),
  });

  // Auto-cleanup: delete records older than 90 days (~3 months)
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  await db.delete(expenses).where(lt(expenses.createdAt, ninetyDaysAgo));

  revalidatePath("/");
}

export async function deleteExpenseAction(id: number) {
  await db.delete(expenses).where(eq(expenses.id, id));
  revalidatePath("/");
}

export async function updateTargetAction(target: number) {
  if (!Number.isInteger(target) || target <= 0) return;

  await db
    .insert(settings)
    .values({ key: "monthly_target", value: String(target) })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value: String(target) },
    });

  revalidatePath("/");
}

export async function getDashboardData() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [monthExpenses, recentAll, targetRow] = await Promise.all([
    db
      .select()
      .from(expenses)
      .where(gte(expenses.createdAt, startOfMonth))
      .orderBy(desc(expenses.createdAt)),
    db
      .select({ amount: expenses.amount })
      .from(expenses)
      .orderBy(desc(expenses.createdAt))
      .limit(30),
    db
      .select()
      .from(settings)
      .where(eq(settings.key, "monthly_target"))
      .limit(1),
  ]);

  const totalSpent = monthExpenses.reduce((sum, item) => sum + item.amount, 0);
  const monthlyTarget = targetRow[0] ? Number(targetRow[0].value) : 6000;

  // Unique recent amounts for 1-tap quick-add chips (up to 6)
  const recentAmounts = Array.from(
    new Set(recentAll.map((r) => r.amount))
  ).slice(0, 6);

  return {
    totalSpent,
    monthlyTarget,
    recentAmounts,
    monthExpenses: monthExpenses.map((e) => ({
      id: e.id,
      amount: e.amount,
      tag: e.tag,
      createdAt: e.createdAt.toISOString(),
    })),
  };
}
