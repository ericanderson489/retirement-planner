import SummaryCard from "../components/SummaryCard";
import "./Dashboard.css";

interface DashboardProps {
  totalAssets: number;
  investmentTotal: number;
  availableCashTotal: number;
  shortTermTotal: number;
  netWorth: number;
}

function Dashboard({
  totalAssets,
  investmentTotal,
  availableCashTotal,
  shortTermTotal,
  netWorth,
}: DashboardProps) {
  const fmt = (n: number) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD" });

  return (
    <section>
      <p>Your retirement at a glance.</p>
      <div className="dashboard-grid">
        <SummaryCard
          title="Net Worth"
          value={fmt(netWorth)}
          description="Assets minus debts"
        />
        <SummaryCard
          title="Total Assets"
          value={fmt(totalAssets)}
          description="Total value across all accounts"
        />
        <SummaryCard
          title="Investments"
          value={fmt(investmentTotal)}
          description="Long-term retirement & investment accounts"
        />
        <SummaryCard
          title="Available Cash"
          value={fmt(availableCashTotal)}
          description="Cash available for immediate use"
        />
        <SummaryCard
          title="Short-Term Assets"
          value={fmt(shortTermTotal)}
          description="Interest-earning cash equivalents"
        />
        <SummaryCard
          title="Total Debts"
          value={fmt(totalAssets - netWorth)}
          description="Outstanding liabilities"
        />
      </div>
    </section>
  );
}

export default Dashboard;
