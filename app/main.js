// Router and wiring for RumahKas.
//
// Hash routes, one per page, each reached by a link in the header:
//   #/                Dashboard
//   #/transactions    Ledger (add / edit / delete, filter)
//   #/planner         Budget Planner
//   #/goals           Savings Goals
//   #/rule            50/30/20 Check
//   #/forecast        Forecast
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { addGoal, addToGoal, addTransaction, deleteTransaction, getState, resetToSample, setBudget, setGoalMonthly, updateTransaction } from './store.js';
import { dashboardView, forecastView, goalsView, plannerView, ruleView, transactionsView } from './views.js';

const app = document.getElementById('app');
let editingId = null;

function currentRoute() {
  const hash = location.hash || '#/';
  const [path, queryString] = hash.slice(2).split('?');
  return { path: path || '', query: new URLSearchParams(queryString || '') };
}

function render() {
  window.__shotReady = false;
  const { path, query } = currentRoute();
  const state = getState();
  let html;
  if (path === 'transactions') html = transactionsView(state, query, editingId);
  else if (path === 'planner') html = plannerView(state);
  else if (path === 'goals') html = goalsView(state);
  else if (path === 'rule') html = ruleView(state);
  else if (path === 'forecast') html = forecastView(state);
  else html = dashboardView(state);
  app.innerHTML = html;
  document.querySelectorAll('.site-nav a').forEach((link) => {
    link.classList.toggle('active', link.dataset.route === path);
  });
  document.title = `${path ? path[0].toUpperCase() + path.slice(1) : 'Dashboard'} | RumahKas — Household Budget`;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function formValues(form) {
  const values = {};
  for (const [key, value] of new FormData(form).entries()) values[key] = value;
  return values;
}

app.addEventListener('submit', (event) => {
  const form = event.target;
  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  const values = formValues(form);
  if (kind === 'save-transaction') {
    const fields = {
      date: values.date,
      description: values.description,
      category: values.category,
      type: values.type,
      amount: values.amount,
    };
    if (values.id) updateTransaction(values.id, fields);
    else addTransaction(fields);
    editingId = null;
  } else if (kind === 'filter-transactions') {
    location.hash = `#/transactions?type=${encodeURIComponent(values.type)}&category=${encodeURIComponent(values.category)}`;
    return;
  } else if (kind === 'set-budget') {
    setBudget(form.dataset.category, values.limit);
  } else if (kind === 'add-to-goal') {
    addToGoal(form.dataset.goal, values.amount);
  } else if (kind === 'set-monthly') {
    setGoalMonthly(form.dataset.goal, values.monthly);
  } else if (kind === 'add-goal') {
    addGoal(values);
  }
  render();
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'reset-sample') {
    if (window.confirm('Reset everything to the sample data? Your changes will be lost.')) {
      resetToSample();
      editingId = null;
      render();
    }
  } else if (action === 'edit-transaction') {
    editingId = button.dataset.id;
    render();
    app.querySelector('[data-form="save-transaction"]').scrollIntoView({ block: 'start' });
  } else if (action === 'delete-transaction') {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(button.dataset.id);
      if (editingId === button.dataset.id) editingId = null;
      render();
    }
  } else if (action === 'cancel-edit') {
    editingId = null;
    render();
  }
});

window.addEventListener('hashchange', () => {
  editingId = null;
  render();
});
render();
