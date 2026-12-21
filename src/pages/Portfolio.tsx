
import { useState } from "react";
import type {
  AssetCategory,
  PortfolioAccount,
  InvestmentStrategy
} from "../types/Portfolio";
import "./Portfolio.css";
import type { Allocation } from "../types";
import { investmentPresets } from "../lib/investmentPresets";
interface PortfolioProps {
  accounts: PortfolioAccount[];
  onAccountsChange: (accounts: PortfolioAccount[]) => void;
}

function Portfolio({
  accounts,
  onAccountsChange
}: PortfolioProps) {
  const [accountName, setAccountName] =
    useState("");
  const [accountType, setAccountType] =
    useState("Brokerage");
  const [accountBalance, setAccountBalance] =
    useState("");
  const [accountCategory, setAccountCategory] =
    useState<AssetCategory>("Investments");
  const [investmentStrategy, setInvestmentStrategy] =
    useState<InvestmentStrategy | "">("");
  const [allocation, setAllocation] =
    useState<Allocation | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const totalAllocation = allocation
    ? allocation.stocks + allocation.bonds + allocation.cash
    : 0;
  const totalBalance = accounts.reduce(
    (total, account) => total + account.balance,
    0
  );

  const investmentTotal = accounts
    .filter((account) => account.category === "Investments")
    .reduce((total, account) => total + account.balance, 0);

  const availableCashTotal = accounts
    .filter((account) => account.category === "Available Cash")
    .reduce((total, account) => total + account.balance, 0);

  const shortTermTotal = accounts
    .filter((account) => account.category === "Short-Term Assets")
    .reduce((total, account) => total + account.balance, 0);

  const allocatedAccounts = accounts.filter(
    account =>
      account.category === "Investments" &&
      account.allocation !== undefined
  );

  const allocatedBalance = allocatedAccounts.reduce(
    (total, account) => total + account.balance,
    0
  );

  const portfolioAllocation = allocatedAccounts.reduce(
    (total, account) => {
      const allocation = account.allocation!;

      return {
        stocks: total.stocks +
          account.balance * (allocation.stocks / 100),

        bonds: total.bonds +
          account.balance * (allocation.bonds / 100),

        cash: total.cash +
          account.balance * (allocation.cash / 100)
      };
    },
    {
      stocks: 0,
      bonds: 0,
      cash: 0
    }
  );

  const stockPercentage = allocatedBalance > 0
    ? (portfolioAllocation.stocks / allocatedBalance) * 100
    : 0;

  const bondPercentage = allocatedBalance > 0
    ? (portfolioAllocation.bonds / allocatedBalance) * 100
    : 0;

  const cashPercentage = allocatedBalance > 0
    ? (portfolioAllocation.cash / allocatedBalance) * 100
    : 0;

  const allocationCoverage = investmentTotal > 0
    ? (allocatedBalance / investmentTotal) * 100
    : 0;
  const allocationGradient = `conic-gradient(
    #3b82f6 0% ${stockPercentage}%,
    #14b8a6 ${stockPercentage}% ${stockPercentage + bondPercentage}%,
    #eab308 ${stockPercentage + bondPercentage}% 100%
)`;


  function resetForm() {
    setEditingId(null);
    setAccountName("");
    setAccountType("Brokerage");
    setAccountBalance("");
    setAccountCategory("Investments");
    setInvestmentStrategy("");
    setAllocation(null);
    setError("");
  }
  function handleStrategyChange(strategy: InvestmentStrategy | "") {
    setInvestmentStrategy(strategy);
    setError("");

    if (strategy === "") {
      setAllocation(null);
      return;
    }

    if (strategy === "custom") {
      setAllocation(previous => previous ?? {
        stocks: 0,
        bonds: 0,
        cash: 0
      });
      return;
    }

    const preset = investmentPresets[strategy].allocation;

    setAllocation(preset ? { ...preset } : null);
  }
  function handleAllocationChange(
    asset: keyof Allocation,
    value: number
  ) {
    setInvestmentStrategy("custom");
    setError("");

    setAllocation(previous => ({
      ...(previous ?? {
        stocks: 0,
        bonds: 0,
        cash: 0
      }),
      [asset]: value
    }));
  }
  function editAccount(account: PortfolioAccount) {
    setEditingId(account.id);
    setAccountName(account.name);
    setAccountType(account.type);
    setAccountBalance(String(account.balance));
    setAccountCategory(account.category);
    setInvestmentStrategy(account.investmentStrategy ?? "");
    setAllocation(account.allocation ? { ...account.allocation } : null);
    setError("");
  }

  function saveAccount(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const balance = Number(accountBalance);

    if (
      !accountName.trim() ||
      accountBalance.trim() === "" ||
      !Number.isFinite(balance) ||
      balance < 0
    ) {
      return;
    }
    if (
      accountCategory === "Investments" &&
      allocation &&
      totalAllocation !== 100
    ) {
      setError("Asset allocation must total 100%.");
      return;
    }
    const savedAccount: PortfolioAccount = {
      id: editingId ?? crypto.randomUUID(),
      name: accountName.trim(),
      type: accountType,
      category: accountCategory,
      balance: Number(accountBalance),

      investmentStrategy:
        accountCategory === "Investments"
          ? investmentStrategy || undefined
          : undefined,

      allocation:
        accountCategory === "Investments" && allocation
          ? { ...allocation }
          : undefined
    };

    const updatedAccounts = editingId !== null
      ? accounts.map((account) =>
        account.id === editingId ? savedAccount : account
      )
      : [...accounts, savedAccount];

    onAccountsChange(updatedAccounts);
    resetForm();
  }

  function deleteAccount(id: string) {
    onAccountsChange(
      accounts.filter((account) => account.id !== id)
    );

    if (editingId === id) {
      resetForm();
    }
  }

  return (
    <section className="portfolio-page">
      <p>Manage your investment and retirement accounts.</p>

      <div className="portfolio-total">
        <p>Total Portfolio Value</p>
        <h2>
          {totalBalance.toLocaleString("en-US", {
            style: "currency",
            currency: "USD"
          })}
        </h2>
      </div>

      <div className="portfolio-categories">
        <div className="category-card">
          <h3>Investments</h3>
          <p>${investmentTotal.toLocaleString()}</p>
        </div>

        <div className="category-card">
          <h3>Available Cash</h3>
          <p>${availableCashTotal.toLocaleString()}</p>
        </div>

        <div className="category-card">
          <h3>Short-Term Assets</h3>
          <p>${shortTermTotal.toLocaleString()}</p>
        </div>
      </div>

      <div className="portfolio-allocation-summary">
        <h2>Portfolio Allocation</h2>

        {allocatedBalance > 0 ? (
          <>
            <div className="portfolio-allocation-content">
              <div
                className="allocation-donut"
                style={{ background: allocationGradient }}
                role="img"
                aria-label={
                  `Stocks ${stockPercentage.toFixed(1)}%, ` +
                  `Bonds ${bondPercentage.toFixed(1)}%, ` +
                  `Cash ${cashPercentage.toFixed(1)}%`
                }
              >
                <div className="allocation-donut-center">
                  <span>Allocated Investments</span>

                  <strong>
                    {allocatedBalance.toLocaleString("en-US", {
                      style: "currency",
                      currency: "USD",
                      maximumFractionDigits: 0
                    })}
                  </strong>
                </div>
              </div>

              <div className="portfolio-allocation-details">
                {[
                  {
                    label: "Stocks",
                    color: "#3b82f6",
                    amount: portfolioAllocation.stocks,
                    percentage: stockPercentage
                  },
                  {
                    label: "Bonds",
                    color: "#14b8a6",
                    amount: portfolioAllocation.bonds,
                    percentage: bondPercentage
                  },
                  {
                    label: "Cash",
                    color: "#eab308",
                    amount: portfolioAllocation.cash,
                    percentage: cashPercentage
                  }
                ].map(asset => (
                  <div
                    className="portfolio-allocation-item"
                    key={asset.label}
                  >
                    <span
                      className="allocation-indicator"
                      style={{ backgroundColor: asset.color }}
                    />

                    <div className="allocation-item-label">
                      <strong>{asset.label}</strong>

                      <span>
                        {asset.amount.toLocaleString("en-US", {
                          style: "currency",
                          currency: "USD"
                        })}
                      </span>
                    </div>

                    <strong>
                      {asset.percentage.toFixed(1)}%
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="allocation-coverage">
              <div className="allocation-coverage-header">
                <span>Allocation Coverage</span>
                <strong>{allocationCoverage.toFixed(1)}%</strong>
              </div>

              <div className="allocation-coverage-track">
                <div
                  className="allocation-coverage-fill"
                  style={{ width: `${allocationCoverage}%` }}
                />
              </div>

              <p>
                {allocatedAccounts.length} of {
                  accounts.filter(
                    account => account.category === "Investments"
                  ).length
                } investment accounts have allocation information.
              </p>

              {allocationCoverage < 100 && (
                <p className="allocation-coverage-notice">
                  This chart only represents investments with
                  specified asset allocations.
                </p>
              )}
            </div>
          </>
        ) : (
          <p className="allocation-empty">
            Add investment allocation information to your accounts
            to view your combined portfolio allocation.
          </p>
        )}
      </div>

      <h2>{editingId !== null ? "Edit Account" : "Add Account"}</h2>

      <form className="account-form" onSubmit={saveAccount}>
        <label>
          Account Name
          <input
            type="text"
            value={accountName}
            onChange={(event) => setAccountName(event.target.value)}
            placeholder="e.g. Fidelity Brokerage"
            required
          />
        </label>

        <label>
          Asset Category
          <select
            value={accountCategory}
            onChange={(event) => {
              setAccountCategory(event.target.value as AssetCategory);
              setError("");
            }}
          >
            <option value="Investments">Investments</option>
            <option value="Available Cash">Available Cash</option>
            <option value="Short-Term Assets">Short-Term Assets</option>

          </select>
        </label>

        <label>
          Account Type
          <select
            value={accountType}
            onChange={(event) => setAccountType(event.target.value)}
          >
            <option>Brokerage</option>
            <option>Traditional IRA</option>
            <option>Roth IRA</option>
            <option>401(k)</option>
            <option>Roth 401(k)</option>
            <option>403(b)</option>
            <option>457(b)</option>
            <option>Thrift Savings Plan (TSP)</option>
            <option>HSA</option>
            <option>Cash Savings</option>
            <option>Certificate of Deposit (CD)</option>
            <option>Money Market</option>
            <option>Other</option>
          </select>
        </label>

        <label>
          Current Balance ($)
          <input
            type="number"
            min="0"
            step="0.01"
            value={accountBalance}
            onChange={(event) => setAccountBalance(event.target.value)}
            placeholder="0.00"
            required
          />
        </label>

        {accountCategory === "Investments" && (
          <div className="investment-settings">
            <h3>Investment Settings</h3>

            <label>
              Investment Strategy

              <select
                value={investmentStrategy}
                onChange={event =>
                  handleStrategyChange(
                    event.target.value as InvestmentStrategy | ""
                  )
                }
              >
                <option value="">Not Specified</option>

                {Object.entries(investmentPresets).map(
                  ([key, preset]) => (
                    <option key={key} value={key}>
                      {preset.label}
                    </option>
                  )
                )}
              </select>
            </label>

            {investmentStrategy && (
              <p className="strategy-description">
                {investmentPresets[investmentStrategy].description}
              </p>
            )}

            {allocation && (
              <div className="allocation-editor">
                <h4>Asset Allocation</h4>

                {(["stocks", "bonds", "cash"] as const).map(asset => (
                  <div className="allocation-row" key={asset}>
                    <label htmlFor={`allocation-${asset}`}>
                      {asset.charAt(0).toUpperCase() + asset.slice(1)}
                    </label>

                    <input
                      id={`allocation-${asset}`}
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={allocation[asset]}
                      onChange={event =>
                        handleAllocationChange(
                          asset,
                          Number(event.target.value)
                        )
                      }
                    />

                    <span>{allocation[asset]}%</span>
                  </div>
                ))}

                <div className="allocation-bar">
                  <div
                    className="allocation-stocks"
                    style={{ flexGrow: allocation.stocks }}
                  />
                  <div
                    className="allocation-bonds"
                    style={{ flexGrow: allocation.bonds }}
                  />
                  <div
                    className="allocation-cash"
                    style={{ flexGrow: allocation.cash }}
                  />
                </div>

                <div className="allocation-total">
                  <span>Total Allocation</span>

                  <span className={
                    totalAllocation === 100
                      ? "allocation-valid"
                      : "allocation-invalid"
                  }>
                    {totalAllocation}%
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {error && (
          <p className="account-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="add-account-button">
          {editingId !== null ? "Save Changes" : "Add Account"}
        </button>

        {editingId !== null && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      <h2>Your Accounts</h2>

      {accounts.length === 0 ? (
        <p>No accounts added yet.</p>
      ) : (
        <div className="account-list">
          {accounts.map((account) => (
            <div className="account-card" key={account.id}>
              <div>
                <h3>{account.name}</h3>
                <p>{account.type} · {account.category}</p>

                {account.category === "Investments" &&
                  account.investmentStrategy && (
                    <span className="account-strategy">
                      {investmentPresets[account.investmentStrategy].label}
                    </span>
                  )
                }

                {account.category === "Investments" &&
                  account.allocation && (
                    <div className="account-allocation">
                      <div className="allocation-bar">
                        <div
                          className="allocation-stocks"
                          style={{ flexGrow: account.allocation.stocks }}
                        />
                        <div
                          className="allocation-bonds"
                          style={{ flexGrow: account.allocation.bonds }}
                        />
                        <div
                          className="allocation-cash"
                          style={{ flexGrow: account.allocation.cash }}
                        />
                      </div>

                      <div className="allocation-legend">
                        <span>Stocks {account.allocation.stocks}%</span>
                        <span>Bonds {account.allocation.bonds}%</span>
                        <span>Cash {account.allocation.cash}%</span>
                      </div>
                    </div>
                  )
                }

              </div>

              <div className="account-card-actions">
                <strong>
                  {account.balance.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD"
                  })}
                </strong>
                <button
                  type="button"
                  className="edit-account-button"
                  onClick={() => editAccount(account)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteAccount(account.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Portfolio;
