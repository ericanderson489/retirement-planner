import { useMemo } from "react";
import SimpleLineChart from "../components/SimpleLineChart";
import { projectPortfolio, fourPercentMonthly } from "../lib/projections";

interface ProjectionsProps {
  investmentTotal: number;
  expectedReturn: number;
  inflation: number;
  monthlyWithdrawal: number;
  years?: number;
  onExpectedReturnChange: (v: number) => void;
  onInflationChange: (v: number) => void;
  onMonthlyWithdrawalChange: (v: number) => void;
  onYearsChange?: (v: number) => void;
}

export default function Projections({
  investmentTotal,
  expectedReturn,
  inflation,
  monthlyWithdrawal,
  years = 30,
  onExpectedReturnChange,
  onInflationChange,
  onMonthlyWithdrawalChange,
  onYearsChange,
}: ProjectionsProps) {
  const projection = useMemo(
    () =>
      projectPortfolio(
        investmentTotal,
        expectedReturn,
        inflation,
        monthlyWithdrawal,
        years
      ),
    [investmentTotal, expectedReturn, inflation, monthlyWithdrawal, years]
  );

  const sustainable = fourPercentMonthly(investmentTotal);
  const depletes = projection.some((p) => p.balance <= 0 && p.year > 0);
  const depletionYear = projection.find((p) => p.balance <= 0)?.year;

  const fmt = (n: number) =>
    n.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    });

  return (
    <section>
      <p>Model how long your portfolio may last under simple assumptions.</p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          margin: "24px 0",
        }}
      >
        <label>
          Expected annual return (%)
          <input
            type="number"
            step="0.1"
            value={(expectedReturn * 100).toFixed(1)}
            onChange={(e) =>
              onExpectedReturnChange(Number(e.target.value) / 100)
            }
          />
        </label>
        <label>
          Inflation (%)
          <input
            type="number"
            step="0.1"
            value={(inflation * 100).toFixed(1)}
            onChange={(e) => onInflationChange(Number(e.target.value) / 100)}
          />
        </label>
        <label>
          Desired monthly withdrawal ($)
          <input
            type="number"
            min="0"
            value={monthlyWithdrawal}
            onChange={(e) =>
              onMonthlyWithdrawalChange(Number(e.target.value))
            }
          />
        </label>
        <label>
          Projection years
          <input
            type="number"
            min="1"
            max="50"
            value={years}
            onChange={(e) => onYearsChange?.(Number(e.target.value))}
          />
        </label>
      </div>

      <p>
        4% rule sustainable monthly: <strong>{fmt(sustainable)}</strong>
      </p>
      {depletes && depletionYear != null && (
        <p style={{ color: "#f87171" }}>
          Warning: portfolio reaches zero in year {depletionYear} under these
          assumptions.
        </p>
      )}

      <SimpleLineChart data={projection} />

      <p style={{ marginTop: "24px", color: "#94a3b8", fontSize: "14px" }}>
        This is a simplified educational model (constant return,
        inflation-adjusted end-of-year withdrawal). It does not include taxes,
        RMDs, market volatility, or sequence-of-returns risk. Not financial
        advice.
      </p>
    </section>
  );
}
