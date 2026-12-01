import { tool } from 'ai';
import { z } from 'zod';
import { Expense } from '../agent/types';
import { max, mean, median, min, sum } from '../utils/math-helpers';
import { applyFilter, filterSchema } from './filter-expenses';

const calculators = {
  mean,
  median,
  max,
  min,
  total: sum,
};

export const createStatisticsTool = (expenses: Expense[]) =>
  tool({
    description:
      'Calculate a single statistic (mean, median, max, min, total) over expenses matching the filters',
    inputSchema: filterSchema.extend({
      metric: z.enum(['mean', 'median', 'max', 'min', 'total']),
    }),
    execute: async ({ metric, ...filters }) => {
      const amounts = applyFilter(expenses, filters).map((e) => e.amount);

      // null (not 0) so an empty result is never mistaken for a real value
      if (amounts.length === 0) return { metric, count: 0, value: null };

      const value = Math.round(calculators[metric](amounts) * 100) / 100;
      return { metric, count: amounts.length, value };
    },
  });
