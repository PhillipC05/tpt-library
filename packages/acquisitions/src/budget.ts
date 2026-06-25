import type { BudgetFund, FundSummary } from './types.js';

let fundCounter = 100;

function generateFundId(): string {
  fundCounter++;
  return `FUND-${fundCounter}`;
}

interface FundAllocation {
  fundId: string;
  orderId: string;
  lineId: string;
  amount: number;
}

const DEMO_FUNDS: BudgetFund[] = [
  { id: 'FUND-001', name: 'General Collection', allocated: 50000, spent: 12500, available: 37500 },
  { id: 'FUND-002', name: 'Children & Youth', allocated: 25000, spent: 8200, available: 16800 },
  { id: 'FUND-003', name: 'Reference Materials', allocated: 15000, spent: 4500, available: 10500 },
];

export class BudgetService {
  private funds: Map<string, BudgetFund>;
  private allocations: FundAllocation[];

  constructor() {
    this.funds = new Map();
    this.allocations = [];
    for (const fund of DEMO_FUNDS) {
      this.funds.set(fund.id, { ...fund });
    }
    fundCounter = 3;
  }

  createFund(name: string, allocated: number): BudgetFund {
    const fund: BudgetFund = {
      id: generateFundId(),
      name,
      allocated,
      spent: 0,
      available: allocated,
    };
    this.funds.set(fund.id, fund);
    return fund;
  }

  allocateToLine(fundId: string, orderId: string, lineId: string, amount: number): BudgetFund {
    const fund = this.funds.get(fundId);
    if (!fund) throw new Error(`Fund not found: ${fundId}`);
    if (amount <= 0) throw new Error('Allocation amount must be positive');
    if (amount > fund.available) throw new Error('Insufficient fund availability');

    const existing = this.allocations.find(
      (a) => a.fundId === fundId && a.orderId === orderId && a.lineId === lineId,
    );
    if (existing) {
      existing.amount += amount;
    } else {
      this.allocations.push({ fundId, orderId, lineId, amount });
    }

    fund.available -= amount;
    fund.spent += amount;
    return fund;
  }

  releaseFromLine(fundId: string, orderId: string, lineId: string): BudgetFund {
    const fund = this.funds.get(fundId);
    if (!fund) throw new Error(`Fund not found: ${fundId}`);

    const idx = this.allocations.findIndex(
      (a) => a.fundId === fundId && a.orderId === orderId && a.lineId === lineId,
    );
    if (idx === -1) throw new Error('No allocation found for this line');

    const allocation = this.allocations[idx];
    fund.available += allocation.amount;
    fund.spent -= allocation.amount;
    this.allocations.splice(idx, 1);

    return fund;
  }

  getFund(id: string): BudgetFund {
    const fund = this.funds.get(id);
    if (!fund) throw new Error(`Fund not found: ${id}`);
    return fund;
  }

  listFunds(): BudgetFund[] {
    return Array.from(this.funds.values());
  }

  getFundSummary(): FundSummary {
    const funds = this.listFunds();
    return {
      totalAllocated: funds.reduce((sum, f) => sum + f.allocated, 0),
      totalSpent: funds.reduce((sum, f) => sum + f.spent, 0),
      totalAvailable: funds.reduce((sum, f) => sum + f.available, 0),
    };
  }
}
