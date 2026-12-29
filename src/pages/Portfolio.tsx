import { useState } from "react";
import type { Account, Debt, AccountType, DebtType } from "../types";
import "./Portfolio.css";

interface PortfolioProps {
  accounts: Account[];
  debts: Debt[];
  onAccountsChange: (accounts: Account[]) => void;
  onDebtsChange: (debts: Debt[]) => void;
}

const ACCOUNT_TYPES: AccountType[] = [
  "traditional_ira",
  "roth_ira",
  "401k",
  "roth_401k",
  "brokerage",
  "savings",
];
const DEBT_TYPES: DebtType[] = [
  "credit_card",
  "auto_loan",
  "mortgage",
  "student_loan",
  "medical",
  "other",
];

function Portfolio({
  accounts,
  debts,
  onAccountsChange,
  onDebtsChange,
}: PortfolioProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("brokerage");
  const [balance, setBalance] = useState("");

  const [debtName, setDebtName] = useState("");
  const [debtType, setDebtType] = useState<DebtType>("other");
  const [debtBalance, setDebtBalance] = useState("");

  const format = (n: number) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD" });

  function addAccount(e: React.FormEvent) {
    e.preventDefault();
    const bal = Number(balance);
    if (!name.trim() || !Number.isFinite(bal) || bal < 0) return;

    const newAccount: Account = {
      id: crypto.randomUUID(),
      name: name.trim(),
      type,
      balance: bal,
      allocation: { stocks: 70, bonds: 20, cash: 10 },
    };
    onAccountsChange([...accounts, newAccount]);
    setName("");
    setBalance("");
  }

  function deleteAccount(id: string) {
    onAccountsChange(accounts.filter((a) => a.id !== id));
  }

  function addDebt(e: React.FormEvent) {
    e.preventDefault();
    const bal = Number(debtBalance);
    if (!debtName.trim() || !Number.isFinite(bal) || bal < 0) return;

    const newDebt: Debt = {
      id: crypto.randomUUID(),
      name: debtName.trim(),
      type: debtType,
      balance: bal,
      interestRate: 0,
      monthlyPayment: 0,
    };
    onDebtsChange([...debts, newDebt]);
    setDebtName("");
    setDebtBalance("");
  }

  function deleteDebt(id: string) {
    onDebtsChange(debts.filter((d) => d.id !== id));
  }

  return (
    <section className="portfolio-page">
      <p>Manage your accounts and debts.</p>

      <h2>Accounts</h2>
      <form className="account-form" onSubmit={addAccount}>
        <label>
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label>
          Type
          <select
            value={type}
            onChange={(e) => setType(e.target.value as AccountType)}
          >
            {ACCOUNT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          Balance
          <input
            type="number"
            min="0"
            step="0.01"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="add-account-button">
          Add Account
        </button>
      </form>

      <div className="account-list">
        {accounts.map((a) => (
          <div className="account-card" key={a.id}>
            <div>
              <h3>{a.name}</h3>
              <p>{a.type}</p>
            </div>
            <div className="account-card-actions">
              <strong>{format(a.balance)}</strong>
              <button type="button" onClick={() => deleteAccount(a.id)}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: "48px" }}>Debts</h2>
      <form className="account-form" onSubmit={addDebt}>
        <label>
          Name
          <input
            value={debtName}
            onChange={(e) => setDebtName(e.target.value)}
            required
          />
        </label>
        <label>
          Type
          <select
            value={debtType}
            onChange={(e) => setDebtType(e.target.value as DebtType)}
          >
            {DEBT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          Balance
          <input
            type="number"
            min="0"
            step="0.01"
            value={debtBalance}
            onChange={(e) => setDebtBalance(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="add-account-button">
          Add Debt
        </button>
      </form>

      <div className="account-list">
        {debts.map((d) => (
          <div className="account-card" key={d.id}>
            <div>
              <h3>{d.name}</h3>
              <p>{d.type}</p>
            </div>
            <div className="account-card-actions">
              <strong>{format(d.balance)}</strong>
              <button type="button" onClick={() => deleteDebt(d.id)}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Portfolio;
