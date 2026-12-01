import { tool } from 'ai';
import { z } from 'zod';
import { Expense } from '../agent/types';
import { detectAnomalies } from '../utils/anomaly-helper';

// Shared filter schema: statistics and aggregate tools reuse it (hint 1).
export const filterSchema = z.object({
  startDate: z.string().optional().describe('YYYY-MM-DD, inclusive'),
  endDate: z.string().optional().describe('YYYY-MM-DD, inclusive'),
  category: z.string().optional().describe('e.g. groceries, dining'),
  minAmount: z.number().optional(),
  maxAmount: z.number().optional(),
  anomalies: z
    .enum(['include', 'exclude', 'only'])
    .default('include')
    .describe('exclude = drop outliers, only = outliers only'),
});
export type FilterParams = z.infer<typeof filterSchema>;

export const ANOMALY_THRESHOLD = 2;

export function applyFilter(all: Expense[], p: FilterParams): Expense[] {
  let r = all.filter(
    (e) =>
      (!p.startDate || e.date >= p.startDate) &&
      (!p.endDate || e.date <= p.endDate) &&
      (!p.category || e.category === p.category) &&
      (p.minAmount === undefined || e.amount >= p.minAmount) &&
      (p.maxAmount === undefined || e.amount <= p.maxAmount)
  );
  if (p.anomalies !== 'include') {
    const outliers = new Set(detectAnomalies(r, ANOMALY_THRESHOLD));
    r = r.filter((e) => (p.anomalies === 'only') === outliers.has(e));
  }
  return r;
}

export const createFilterTool = (expenses: Expense[]) =>
  tool({
    description: 'Get individual expenses matching filters',
    inputSchema: filterSchema,
    execute: async (p) => {
      const r = applyFilter(expenses, p);
      return { totalCount: r.length, expenses: r.slice(0, 20) };
    },
  });
