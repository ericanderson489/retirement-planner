
import type { Allocation } from "../types";

export type AssetCategory =
  | "Investments"
  | "Available Cash"
  | "Short-Term Assets";

export type InvestmentStrategy =
  | "conservative"
  | "moderate"
  | "aggressive"
  | "capital_preservation"
  | "custom";

export interface PortfolioAccount {
  id: string;
  name: string;
  type: string;
  category: AssetCategory;
  balance: number;
  investmentStrategy?: InvestmentStrategy;
  allocation?: Allocation;
}
