import { useState } from "react";
import SimpleLineChart from "../components/SimpleLineChart";
import { projectPortfolio, fourPercentMonthly } from "../lib/projections";

interface ProjectionsProps {
  investmentTotal: number;
  expectedReturn: number;
  inflation: number;
  monthlyWithdrawal: number;
  onExpectedReturnChange: (v: number) => void;
  onInflationChange: (v: number) => void;
  onMonthlyWithdrawalChange: (v: number) => void;
}

export default function Projections({
  investmentTotal,
  expectedReturn,
  inflation,
  monthlyWithdrawal,
  onExpectedReturnChange,
  onInflationChange,
  onMonthlyWithdrawalChange,
}: ProjectionsProps) {
  const [years, setYears] = useState(30);

  const data = projectPortfolio(
    investmentTotal,
    expectedReturn,
    inflation,
    monthlyWithdrawal,
    years
  );

  const fourPct = fourPercentMonthly(investmentTotal);
  const depleted = data.some((d) => d.balance <= 0 && d.year > 0);
  const depletionYear = depleted ? data.find((d) => d.balance <= 0)?.year : null;

  return (
    <section className="projections-page">
      <h2>Portfolio Projection</h2>
      <p className="disclaimer">
        Simplified educational model only. Does not account for taxes, RMDs, market volatility, or sequence-of-returns risk. Not financial advice.
      </p>

      <div className="projection-inputs">
        <label>
          Expected annual return (%)
          <input
            type="number"
            step="0.1"
            value={(expectedReturn * 100).toFixed(1)}
            onChange={(e) => onExpectedReturnChange(Number(e.target.value) / 100)}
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
            value={monthlyWithdrawal}
            onChange={(e) => onMonthlyWithdrawalChange(Number(e.target.value))}
          />
        </label>
        <label>
          Projection years
          <input
            type="number"
            min={1}
            max={50}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="projection-summary">
        <p>Starting investment balance: ${investmentTotal.toLocaleString()}</p>
        <p>4% rule monthly: ${fourPct.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
        {depleted && depletionYear != null && (
          <p className="warning">Portfolio projected to reach $0 in year {depletionYear}.</p>
        )}
      </div>

      <SimpleLineChart data={data} />
    </section>
  );
}
