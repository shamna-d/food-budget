import { getDashboardData } from "./actions";
import BudgetTracker from "@/components/BudgetTracker";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getDashboardData();

  return (
    <BudgetTracker
      initialTotal={data.totalSpent}
      initialTarget={data.monthlyTarget}
      recentAmounts={data.recentAmounts}
      expenses={data.monthExpenses}
    />
  );
}
