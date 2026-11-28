// All money maths for RumahKas. Every number on screen comes from these
// functions applied to the state in store.js — no figure is typed in twice.

import { CATEGORIES, SAMPLE_MONTH } from './data.js';

/** Sum of amounts for transactions matching a predicate. */
export function sumWhere(transactions, predicate) {
  return transactions.filter(predicate).reduce((total, t) => total + t.amount, 0);
}

export function totalIncome(transactions) {
  return sumWhere(transactions, (t) => t.type === 'income');
}

export function totalExpenses(transactions) {
  return sumWhere(transactions, (t) => t.type === 'expense');
}

export function balance(transactions) {
  return totalIncome(transactions) - totalExpenses(transactions);
}

/** Savings rate: the share of income not spent (0..1, may be negative). */
export function savingsRate(transactions) {
  const income = totalIncome(transactions);
  return income === 0 ? 0 : balance(transactions) / income;
}

/** Spent per category id, in CATEGORIES order, with the budget beside it. */
export function categoryBreakdown(transactions, budgets) {
  return CATEGORIES.map((cat) => {
    const spent = sumWhere(transactions, (t) => t.type === 'expense' && t.category === cat.id);
    const limit = budgets[cat.id] ?? 0;
    return { ...cat, spent, limit, remaining: limit - spent, over: spent > limit };
  });
}

export function totalBudget(budgets) {
  return Object.values(budgets).reduce((total, limit) => total + limit, 0);
}

/** The 50/30/20 split of this month's income: needs, wants, saved. */
export function fiftyThirtyTwenty(transactions) {
  const income = totalIncome(transactions);
  const needs = sumWhere(transactions, (t) => {
    const cat = CATEGORIES.find((c) => c.id === t.category);
    return t.type === 'expense' && cat && cat.kind === 'need';
  });
  const wants = sumWhere(transactions, (t) => {
    const cat = CATEGORIES.find((c) => c.id === t.category);
    return t.type === 'expense' && cat && cat.kind === 'want';
  });
  const saved = income - needs - wants;
  const share = (amount) => (income === 0 ? 0 : amount / income);
  return {
    income,
    needs: { amount: needs, share: share(needs), target: 0.5 },
    wants: { amount: wants, share: share(wants), target: 0.3 },
    saved: { amount: saved, share: share(saved), target: 0.2 },
  };
}

/** Average daily spend so far, and where the month lands if it continues. */
export function monthForecast(transactions) {
  const spent = totalExpenses(transactions);
  const income = totalIncome(transactions);
  const daysElapsed = SAMPLE_MONTH.asOfDay;
  const daysInMonth = SAMPLE_MONTH.daysInMonth;
  const daysLeft = daysInMonth - daysElapsed;
  const dailyRate = daysElapsed === 0 ? 0 : spent / daysElapsed;
  const projectedSpent = Math.round(dailyRate * daysInMonth);
  const projectedBalance = income - projectedSpent;
  const byCategory = CATEGORIES.map((cat) => {
    const soFar = sumWhere(transactions, (t) => t.type === 'expense' && t.category === cat.id);
    return { ...cat, soFar, projected: Math.round((daysElapsed === 0 ? 0 : soFar / daysElapsed) * daysInMonth) };
  });
  return { spent, income, daysElapsed, daysInMonth, daysLeft, dailyRate, projectedSpent, projectedBalance, byCategory };
}

/** Months until a goal is fully funded at its monthly contribution. */
export function goalProjection(goal) {
  const remaining = Math.max(0, goal.target - goal.saved);
  if (remaining === 0) return { remaining: 0, monthsLeft: 0, finishKey: null, done: true };
  if (goal.monthly <= 0) return { remaining, monthsLeft: null, finishKey: null, done: false };
  const monthsLeft = Math.ceil(remaining / goal.monthly);
  const finish = new Date(SAMPLE_MONTH.year, SAMPLE_MONTH.month - 1 + monthsLeft, 1);
  const finishKey = `${finish.getFullYear()}-${String(finish.getMonth() + 1).padStart(2, '0')}`;
  return { remaining, monthsLeft, finishKey, done: false };
}

/** Progress of a goal as a 0..1 share. */
export function goalProgress(goal) {
  return goal.target === 0 ? 0 : Math.min(1, goal.saved / goal.target);
}
