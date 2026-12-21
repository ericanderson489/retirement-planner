
import type { Allocation } from "../types";
import type { InvestmentStrategy } from "../types/Portfolio";

interface InvestmentPreset {
    label: string;
    description: string;
    allocation: Allocation | null;
}

export const investmentPresets: Record<
    InvestmentStrategy,
    InvestmentPreset
> = {
    capital_preservation: {
        label: "Capital Preservation",
        description: "Prioritizes stability and preservation of capital.",
        allocation: {
            stocks: 0,
            bonds: 20,
            cash: 80
        }
    },

    conservative: {
        label: "Conservative",
        description: "Prioritizes stability with limited growth exposure.",
        allocation: {
            stocks: 30,
            bonds: 60,
            cash: 10
        }
    },

    moderate: {
        label: "Moderate / Balanced",
        description: "Balances long-term growth with stability.",
        allocation: {
            stocks: 60,
            bonds: 35,
            cash: 5
        }
    },

    aggressive: {
        label: "Aggressive Growth",
        description: "Prioritizes long-term growth with higher volatility.",
        allocation: {
            stocks: 90,
            bonds: 5,
            cash: 5
        }
    },

    custom: {
        label: "Custom Allocation",
        description: "Configure your own investment allocation.",
        allocation: null
    }
};
