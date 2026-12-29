import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Portfolio from "./pages/Portfolio";
import Projections from "./pages/Projections";
import { loadData, saveData } from "./lib/storage";
import type { PlannerData, Account, Debt } from "./types";
import "./App.css";

function App() {
  const [data, setData] = useState<PlannerData>(loadData);
  const [activePage, setActivePage] = useState("Dashboard");

  const [expectedReturn, setExpectedReturn] = useState(0.06);
  const [inflation, setInflation] = useState(0.025);
  const [monthlyWithdrawal, setMonthlyWithdrawal] = useState(2000);

  useEffect(() => {
    saveData(data);
  }, [data]);

  const totalAssets = data.accounts.reduce((sum, a) => sum + a.balance, 0);
  const totalDebts = data.debts.reduce((sum, d) => sum + d.balance, 0);
  const netWorth = totalAssets - totalDebts;

  // Simple category mapping for dashboard (can be refined later)
  const investmentTotal = data.accounts
    .filter((a) =>
      ["traditional_ira", "roth_ira", "401k", "roth_401k", "brokerage"].includes(a.type)
    )
    .reduce((sum, a) => sum + a.balance, 0);

  const availableCashTotal = data.accounts
    .filter((a) => a.type === "savings")
    .reduce((sum, a) => sum + a.balance, 0);

  const shortTermTotal = 0; // placeholder until category is added

  function updateAccounts(accounts: Account[]) {
    setData((prev) => ({ ...prev, accounts }));
  }

  function updateDebts(debts: Debt[]) {
    setData((prev) => ({ ...prev, debts }));
  }

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onPageChange={setActivePage} />
      <main className="main-content">
        <h1>{activePage}</h1>

        {activePage === "Dashboard" && (
          <Dashboard
            totalAssets={totalAssets}
            investmentTotal={investmentTotal}
            availableCashTotal={availableCashTotal}
            shortTermTotal={shortTermTotal}
            netWorth={netWorth}
          />
        )}

        {activePage === "Portfolio" && (
          <Portfolio
            accounts={data.accounts}
            debts={data.debts}
            onAccountsChange={updateAccounts}
            onDebtsChange={updateDebts}
          />
        )}

        {activePage === "Projections" && (
          <Projections
            investmentTotal={investmentTotal || totalAssets}
            expectedReturn={expectedReturn}
            inflation={inflation}
            monthlyWithdrawal={monthlyWithdrawal}
            onExpectedReturnChange={setExpectedReturn}
            onInflationChange={setInflation}
            onMonthlyWithdrawalChange={setMonthlyWithdrawal}
          />
        )}
      </main>
    </div>
  );
}

export default App;
