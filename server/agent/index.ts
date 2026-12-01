import { generateText, ModelMessage, stepCountIs } from 'ai';
import { google } from '@ai-sdk/google';
import { Expense } from './types';
import { createFilterTool } from '../tools/filter-expenses';
import { createStatisticsTool } from '../tools/statistics';
import { createAggregateTool } from '../tools/aggregate-expenses';

// Fixed "today" so relative dates match the README validation values
const TODAY = '2025-12-30';
const MAX_STEPS = 5;

const SYSTEM_PROMPT = `You are a personal finance assistant. You answer questions about the user's expenses using the tools. Never guess numbers: always get them from a tool.

Today's date is ${TODAY}.
- "last month" means the previous calendar month before the current one (November 2025), from its first day to its last day.
- "the month before" means the calendar month before the one we were just talking about.
- "this month" means December 2025.

Amounts are in dollars. Expense categories are lowercase (groceries, dining, utilities, entertainment, transportation, subscriptions...).
When the user refines a previous question (for example "exclude outliers" or "what about the month before?"), reuse the filters from the earlier question and change only what they asked.
Answer briefly in Markdown, and mention which period you used.`;

export class FinanceAgent {
  private tools;
  private messages: ModelMessage[] = [];

  constructor(expenses: Expense[]) {
    this.tools = {
      filterExpenses: createFilterTool(expenses),
      statistics: createStatisticsTool(expenses),
      aggregateExpenses: createAggregateTool(expenses),
    };
  }

  async run(query: string): Promise<string> {
    const messages: ModelMessage[] = [
      ...this.messages,
      { role: 'user', content: query },
    ];

    const result = await generateText({
      model: google('gemini-3.5-flash-lite'),
      system: SYSTEM_PROMPT,
      messages,
      tools: this.tools,
      stopWhen: stepCountIs(MAX_STEPS),
    });

    // Keep the full exchange (tool calls, tool results and provider metadata)
    // so follow-up questions work. Saved only after success.
    this.messages = [...messages, ...result.response.messages];

    return result.text;
  }
}
