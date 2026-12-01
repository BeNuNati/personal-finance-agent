import { tool } from 'ai';
import { z } from 'zod';
import { Expense } from '../agent/types';
import { mean, sum } from '../utils/math-helpers';
import { applyFilter, filterSchema } from './filter-expenses';

const groupKeys = {
  category: (e: Expense) => e.category ?? 'uncategorized',
  vendor: (e: Expense) => e.vendor,
  month: (e: Expense) => e.date.slice(0, 7), // YYYY-MM
};

const metrics = {
  total: sum,
  mean,
  count: (amounts: number[]) => amounts.length,
};

export const createAggregateTool = (expenses: Expense[]) =>
  tool({
    description:
      'Group expenses by category, vendor or month and compute total, mean or count per group. Sorted from largest to smallest.',
    inputSchema: filterSchema.extend({
      groupBy: z.enum(['category', 'month', 'vendor']),
      metric: z.enum(['total', 'mean', 'count']).default('total'),
      limit: z.number().optional().describe('Return only the top N groups'),
    }),
    execute: async ({ groupBy, metric, limit, ...filters }) => {
      const groups = new Map<string, number[]>();
      for (const e of applyFilter(expenses, filters)) {
        const key = groupKeys[groupBy](e);
        groups.set(key, [...(groups.get(key) ?? []), e.amount]);
      }

      const rows = [...groups].map(([group, amounts]) => ({
        group,
        value: Math.round(metrics[metric](amounts) * 100) / 100,
        count: amounts.length,
      }));
      rows.sort((a, b) => b.value - a.value);

      return { metric, groupBy, groups: rows.slice(0, limit ?? rows.length) };
    },
  });
