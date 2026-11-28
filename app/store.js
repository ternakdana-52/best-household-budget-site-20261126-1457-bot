// State for RumahKas: the sample data, loaded from local storage when the
// household has changed anything, and every mutation the site offers.
// Nothing leaves the browser: state lives under one localStorage key.

import { sampleState } from './data.js';

const STORAGE_KEY = 'rumahkas-v1';

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return sampleState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || typeof parsed.budgets !== 'object' || !Array.isArray(parsed.goals)) {
      return sampleState();
    }
    return parsed;
  } catch {
    return sampleState();
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the site still works in memory.
  }
}

export function getState() {
  return state;
}

/** Forget every change and go back to the labelled sample data. */
export function resetToSample() {
  state = sampleState();
  persist();
}

/** Next free transaction id, after the highest t-number in use. */
function nextTransactionId() {
  let highest = 0;
  for (const t of state.transactions) {
    const n = Number(String(t.id).replace(/^t/, ''));
    if (Number.isFinite(n) && n > highest) highest = n;
  }
  return `t${String(highest + 1).padStart(2, '0')}`;
}

/** Add a transaction; returns the stored row. Amounts are whole rupiah. */
export function addTransaction({ date, description, category, type, amount }) {
  const row = {
    id: nextTransactionId(),
    date,
    description: description.trim(),
    category: type === 'income' ? 'income' : category,
    type,
    amount: Math.max(0, Math.round(Number(amount) || 0)),
  };
  state.transactions.push(row);
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  persist();
  return row;
}

export function updateTransaction(id, fields) {
  const row = state.transactions.find((t) => t.id === id);
  if (!row) return false;
  Object.assign(row, fields);
  if (row.type === 'income') row.category = 'income';
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  persist();
  return true;
}

export function deleteTransaction(id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  persist();
  return state.transactions.length < before;
}

/** Set a category's monthly limit (whole rupiah, at least 0). */
export function setBudget(categoryId, limit) {
  state.budgets[categoryId] = Math.max(0, Math.round(Number(limit) || 0));
  persist();
}

/** Add funds to a savings goal, capped at its target. */
export function addToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(Number(amount) || 0)));
  persist();
  return true;
}

/** Change a goal's monthly contribution (whole rupiah, at least 0). */
export function setGoalMonthly(goalId, monthly) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.monthly = Math.max(0, Math.round(Number(monthly) || 0));
  persist();
  return true;
}

/** Add a new savings goal. */
export function addGoal({ name, note, target, saved, monthly }) {
  const highest = state.goals.reduce((max, g) => Math.max(max, Number(String(g.id).replace(/^g/, '')) || 0), 0);
  const goal = {
    id: `g${highest + 1}`,
    name: name.trim(),
    note: (note || '').trim(),
    target: Math.max(0, Math.round(Number(target) || 0)),
    saved: Math.max(0, Math.round(Number(saved) || 0)),
    monthly: Math.max(0, Math.round(Number(monthly) || 0)),
  };
  goal.saved = Math.min(goal.target, goal.saved);
  state.goals.push(goal);
  persist();
  return goal;
}
