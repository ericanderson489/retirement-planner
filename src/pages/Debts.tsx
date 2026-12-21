import { useState } from "react";
import type { SubmitEvent } from "react";
import type { Debt, DebtType } from "../types";
import "./Debts.css";

interface DebtsProps {
  debts: Debt[];
  onDebtsChange: (debts: Debt[]) => void;
}

const debtTypes: { value: DebtType; label: string }[] = [
  { value: "credit_card", label: "Credit Card" },
  { value: "auto_loan", label: "Auto Loan" },
  { value: "mortgage", label: "Mortgage" },
  { value: "student_loan", label: "Student Loan" },
  { value: "medical", label: "Medical" },
  { value: "equipment_loan", label: "Equipment Loan" },
  { value: "buy_now_pay_later", label: "Buy Now, Pay Later" },
  { value: "line_of_credit", label: "Line of Credit" },
  { value: "signature_loan", label: "Personal / Signature Loan" },
  { value: "payday_loan", label: "Payday Loan" },
  { value: "other", label: "Other" }
];

function formatCurrency(amount: number) {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD"
  });
}

function Debts({ debts, onDebtsChange }: DebtsProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<DebtType>("credit_card");
  const [balance, setBalance] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [monthlyPayment, setMonthlyPayment] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const totalDebt = debts.reduce(
    (total, debt) => total + debt.balance, 0);
  const totalMonthlyPayments = debts.reduce(
    (total, debt) => total + debt.monthlyPayment, 0);

  const estimatedMonthlyInterest = debts.reduce(
    (total, debt) =>
      total + debt.balance * (debt.interestRate / 100 / 12),
    0
  );

  const weightedInterestRate = totalDebt > 0
    ? debts.reduce(
      (total, debt) =>
        total + debt.balance * debt.interestRate,
      0
    ) / totalDebt
    : 0;

  const activeDebtCount = debts.filter(
    debt => debt.balance > 0
  ).length;

  const debtBreakdown = debtTypes.map(type => ({
    type: type.value,
    label: type.label,
    balance: debts
      .filter(debt => debt.type === type.value)
      .reduce((total, debt) => total + debt.balance, 0)
  }))
    .filter(item => item.balance > 0)
    .sort((a, b) => b.balance - a.balance);
  const debtColors = [
    "#3b82f6",
    "#14b8a6",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#f97316",
    "#84cc16",
    "#6366f1",
    "#ef4444",
    "#94a3b8"
  ];
  function resetForm() {
    setEditingId(null);
    setName("");
    setType("credit_card");
    setBalance("");
    setInterestRate("");
    setMonthlyPayment("");
    setError("");
  }

  function editDebt(debt: Debt) {
    setEditingId(debt.id);
    setName(debt.name);
    setType(debt.type);
    setBalance(String(debt.balance));
    setInterestRate(String(debt.interestRate));
    setMonthlyPayment(String(debt.monthlyPayment));
    setError("");
  }
  function saveDebt(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const numericBalance = Number(balance);
    const numericRate = Number(interestRate);
    const numericPayment = Number(monthlyPayment);

    const hasMissingFields =
      !name.trim() ||
      balance.trim() === "" ||
      interestRate.trim() === "" ||
      monthlyPayment.trim() === "";

    const hasInvalidNumbers = [
      numericBalance,
      numericRate,
      numericPayment
    ].some((value) => !Number.isFinite(value) || value < 0);

    if (hasMissingFields || hasInvalidNumbers) {
      setError(
        "Enter a debt name and valid, nonnegative numbers in every field."
      );
      return;
    }

    const savedDebt: Debt = {
      id: editingId ?? crypto.randomUUID(),
      name: name.trim(),
      type,
      balance: numericBalance,
      interestRate: numericRate,
      monthlyPayment: numericPayment
    };

    const updatedDebts = editingId !== null
      ? debts.map((debt) =>
        debt.id === editingId ? savedDebt : debt
      )
      : [...debts, savedDebt];

    onDebtsChange(updatedDebts);
    resetForm();

  }

  function removeDebt(id: string) {
    const debt = debts.find(item => item.id === id);

    if (!debt) return;

    const confirmed = window.confirm(
      `Are you sure you want to remove "${debt.name}"?`
    );

    if (!confirmed) return;

    onDebtsChange(
      debts.filter(item => item.id !== id)
    );

    if (editingId === id) {
      resetForm();
    }
  }


  return (
    <section className="debts-page">

      <p>Track outstanding balances and monthly debt payments.</p>


      <div className="debt-total">
        <p>Total Outstanding Debt</p>
        <h2>
          {totalDebt.toLocaleString("en-US", {
            style: "currency",
            currency: "USD"
          })}
        </h2>
      </div>

      <div className="debt-summary-grid">
        <div className="debt-summary-card">
          <h3>Monthly Payments</h3>
          <p>
            {totalMonthlyPayments.toLocaleString("en-US", {
              style: "currency",
              currency: "USD"
            })}
          </p>
        </div>

        <div className="debt-summary-card">
          <h3>Est. Monthly Interest</h3>
          <p>
            {estimatedMonthlyInterest.toLocaleString("en-US", {
              style: "currency",
              currency: "USD"
            })}
          </p>
        </div>

        <div className="debt-summary-card">
          <h3>Weighted Interest Rate</h3>
          <p>{weightedInterestRate.toFixed(2)}%</p>
        </div>

        <div className="debt-summary-card">
          <h3>Active Debts</h3>
          <p>{activeDebtCount}</p>
        </div>
      </div>


      <div className="debt-breakdown">
        <h2>Debt Breakdown</h2>

        {totalDebt > 0 ? (
          <>
            <div
              className="debt-breakdown-bar"
              role="img"
              aria-label="Outstanding debt by category"
            >
              {debtBreakdown.map((item, index) => (
                <div
                  key={item.type}
                  style={{
                    flexGrow: item.balance,
                    backgroundColor:
                      debtColors[index % debtColors.length]
                  }}
                  title={`${item.label}: ${(item.balance / totalDebt * 100).toFixed(1)
                    }%`}
                />
              ))}
            </div>

            <div className="debt-breakdown-details">
              {debtBreakdown.map((item, index) => (
                <div
                  className="debt-breakdown-item"
                  key={item.type}
                >
                  <span
                    className="debt-breakdown-indicator"
                    style={{
                      backgroundColor:
                        debtColors[index % debtColors.length]
                    }}
                  />

                  <span className="debt-breakdown-label">
                    {item.label}
                  </span>

                  <span className="debt-breakdown-amount">
                    {item.balance.toLocaleString("en-US", {
                      style: "currency",
                      currency: "USD"
                    })}
                  </span>

                  <strong className="debt-breakdown-percentage">
                    {(item.balance / totalDebt * 100).toFixed(1)}%
                  </strong>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="debt-breakdown-empty">
            No outstanding debt to display.
          </p>
        )}
      </div>

      <h2>{editingId !== null ? "Edit Debt" : "Add Debt"}</h2>
      <form className="debt-form" onSubmit={saveDebt}>
        <label>
          Debt Name
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Car Loan"
            required
          />
        </label>

        <label>
          Debt Type
          <select
            value={type}
            onChange={(event) =>
              setType(event.target.value as DebtType)
            }
          >
            {debtTypes.map((debtType) => (
              <option key={debtType.value} value={debtType.value}>
                {debtType.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Remaining Balance ($)
          <input
            type="number"
            min="0"
            step="0.01"
            value={balance}
            onChange={(event) => setBalance(event.target.value)}
            placeholder="0.00"
            required
          />
        </label>

        <label>
          Annual Interest Rate (%)
          <input
            type="number"
            min="0"
            step="any"
            value={interestRate}
            onChange={(event) => setInterestRate(event.target.value)}
            placeholder="e.g. 6.5"
            required
          />
        </label>

        <label>
          Monthly Payment ($)
          <input
            type="number"
            min="0"
            step="0.01"
            value={monthlyPayment}
            onChange={(event) => setMonthlyPayment(event.target.value)}
            placeholder="0.00"
            required
          />
        </label>

        {error && (
          <p className="debt-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit">
          {editingId !== null ? "Save Changes" : "Add Debt"}
        </button>
        {editingId !== null && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      <h2>Your Debts</h2>

      {debts.length === 0 ? (
        <p>No debts added yet.</p>
      ) : (
        <div className="debt-list">

          {debts.map((debt) => (
            <article className="debt-card" key={debt.id}>

              <div className="debt-card-header">
                <div>
                  <h3>{debt.name}</h3>
                  <p>
                    {debtTypes.find(
                      item => item.value === debt.type
                    )?.label ?? debt.type}
                  </p>
                </div>

                <strong className="debt-card-balance">
                  {formatCurrency(debt.balance)}
                </strong>
              </div>

              <div className="debt-card-metrics">
                <div className="debt-card-metric">
                  <span>Interest Rate</span>
                  <strong>{debt.interestRate.toFixed(2)}%</strong>
                </div>

                <div className="debt-card-metric">
                  <span>Monthly Payment</span>
                  <strong>
                    {formatCurrency(debt.monthlyPayment)}
                  </strong>
                </div>

                <div className="debt-card-metric">
                  <span>Est. Monthly Interest</span>
                  <strong>
                    {formatCurrency(
                      debt.balance * debt.interestRate / 1200
                    )}
                  </strong>
                </div>
              </div>
              {debt.balance > 0 &&
                debt.monthlyPayment <
                debt.balance * debt.interestRate / 1200 && (
                  <p className="debt-payment-warning">
                    Monthly payment is below estimated monthly
                    interest. The outstanding balance may increase.
                  </p>
                )}
              <div className="debt-card-actions">
                <button
                  type="button"
                  className="edit-debt-button"
                  aria-label={`Edit ${debt.name}`}
                  onClick={() => editDebt(debt)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="remove-debt-button"
                  aria-label={`Remove ${debt.name}`}
                  onClick={() => removeDebt(debt.id)}
                >
                  Remove
                </button>
              </div>

            </article>
          ))}

        </div>
      )}
    </section>
  );
}

export default Debts;