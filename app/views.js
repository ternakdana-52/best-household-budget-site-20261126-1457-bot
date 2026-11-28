// Page renderers for RumahKas. Each view is a function of the state that
// returns HTML; main.js puts it on screen and wires the controls.
// Every figure here is computed from the state via calc.js.

import { CATEGORIES, SAMPLE_MONTH } from './data.js';
import { balance, categoryBreakdown, fiftyThirtyTwenty, goalProjection, goalProgress, monthForecast, savingsRate, totalBudget, totalExpenses, totalIncome } from './calc.js';
import { donutChart, progressBar, splitBar } from './charts.js';
import { escapeHtml, formatDate, formatMonthKey, formatPercent, formatRupiah, formatRupiahShort } from './format.js';

function pageHead(title, intro) {
  return `<div class="page-head"><h1>${title}</h1><p>${intro}</p></div>`;
}

function sampleBanner() {
  return `<p class="sample-banner">Sample data — ${escapeHtml(SAMPLE_MONTH.household)}, ${escapeHtml(SAMPLE_MONTH.label)}, figures through ${SAMPLE_MONTH.asOfDay} November 2026. <button class="linklike" data-action="reset-sample" type="button">Reset to sample data</button></p>`;
}

function statCard(label, value, note, tone = '') {
  return `<div class="stat ${tone}"><span class="stat-label">${label}</span><span class="stat-value">${value}</span><span class="stat-note">${note}</span></div>`;
}

/** Dashboard: the month at a glance. */
export function dashboardView(state) {
  const { transactions, budgets, goals } = state;
  const income = totalIncome(transactions);
  const spent = totalExpenses(transactions);
  const left = balance(transactions);
  const rate = savingsRate(transactions);
  const breakdown = categoryBreakdown(transactions, budgets);
  const over = breakdown.filter((row) => row.over);
  const forecast = monthForecast(transactions);
  const recent = [...transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const goalsDone = goals.filter((g) => g.saved >= g.target).length;

  const legend = breakdown
    .filter((row) => row.spent > 0)
    .map((row) => `<li><span class="dot" style="background:${row.color}"></span>${row.name}<strong>${formatRupiah(row.spent)}</strong></li>`)
    .join('');

  const alerts = over.length === 0
    ? `<p class="ok-note">Every category is inside its monthly limit. Nice work.</p>`
    : `<ul class="alert-list">${over.map((row) => `<li><strong>${row.name}</strong> is over budget by ${formatRupiah(row.spent - row.limit)} — <a href="#/planner">open the planner</a></li>`).join('')}</ul>`;

  const recentRows = recent
    .map((t) => `<li><span class="tx-date">${formatDate(t.date)}</span><span class="tx-desc">${escapeHtml(t.description)}</span><span class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '−'} ${formatRupiah(t.amount)}</span></li>`)
    .join('');

  return `${pageHead('Dashboard', `${escapeHtml(SAMPLE_MONTH.household)} — ${escapeHtml(SAMPLE_MONTH.label)}. Income, spending, savings and what is left, all from the same figures.`)}
  ${sampleBanner()}
  <section class="stats">
    ${statCard('Income this month', formatRupiah(income), 'Salary + freelance', 'good')}
    ${statCard('Spent so far', formatRupiah(spent), `Through ${SAMPLE_MONTH.asOfDay} November`, 'spent')}
    ${statCard('Left to spend', formatRupiah(left), `Savings rate ${formatPercent(rate)}`, left < 0 ? 'bad' : 'good')}
    ${statCard('Projected month-end', formatRupiah(forecast.projectedBalance), `At today's pace, ${formatRupiah(forecast.dailyRate)}/day`, forecast.projectedBalance < 0 ? 'bad' : '')}
  </section>
  <div class="grid-2">
    <section class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(breakdown, spent)}<ul class="legend">${legend}</ul></div>
    </section>
    <section class="card">
      <h2>Budget watch</h2>
      ${alerts}
      <p class="card-link"><a href="#/planner">See every category limit →</a></p>
      <h2 class="sub">Savings goals</h2>
      <p>${goalsDone} of ${goals.length} goals fully funded. ${goals.map((g) => `${escapeHtml(g.name)}: ${formatPercent(goalProgress(g), 0)}`).join(' · ')}</p>
      <p class="card-link"><a href="#/goals">Open savings goals →</a></p>
    </section>
  </div>
  <section class="card">
    <h2>Recent transactions</h2>
    <ul class="tx-list">${recentRows}</ul>
    <p class="card-link"><a href="#/transactions">All ${transactions.length} transactions →</a></p>
  </section>`;
}

/** Transactions: the full ledger, filterable, with add / edit / delete. */
export function transactionsView(state, query, editingId) {
  const { transactions } = state;
  const filterType = query.get('type') || 'all';
  const filterCat = query.get('category') || 'all';
  const filtered = transactions.filter((t) => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (filterCat !== 'all' && t.category !== filterCat) return false;
    return true;
  });
  const shownSpent = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const shownIncome = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const editing = editingId ? transactions.find((t) => t.id === editingId) : null;

  const catOptions = CATEGORIES.map((c) => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${c.name}</option>`).join('');
  const formCatOptions = CATEGORIES.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('');

  const rows = filtered.length === 0
    ? `<tr><td colspan="5" class="empty">No transactions match this filter.</td></tr>`
    : [...filtered].sort((a, b) => (a.date < b.date ? 1 : -1)).map((t) => {
      const cat = CATEGORIES.find((c) => c.id === t.category);
      return `<tr>
        <td>${formatDate(t.date)}</td>
        <td>${escapeHtml(t.description)}</td>
        <td>${t.type === 'income' ? 'Income' : (cat ? cat.name : t.category)}</td>
        <td class="amount ${t.type}">${t.type === 'income' ? '+' : '−'} ${formatRupiah(t.amount)}</td>
        <td class="row-actions"><button type="button" data-action="edit-transaction" data-id="${t.id}">Edit</button> <button type="button" data-action="delete-transaction" data-id="${t.id}">Delete</button></td>
      </tr>`;
    }).join('');

  return `${pageHead('Transactions', 'Every rupiah in and out, in one ledger. Add a row, fix a mistake, or remove one — the dashboard, planner and forecast all recompute from this list.')}
  ${sampleBanner()}
  <section class="card">
    <h2>${editing ? 'Edit transaction' : 'Add a transaction'}</h2>
    <form data-form="save-transaction" class="form-grid">
      <input type="hidden" name="id" value="${editing ? editing.id : ''}">
      <label>Date <input type="date" name="date" value="${editing ? editing.date : '2026-11-27'}" required></label>
      <label>Description <input type="text" name="description" value="${editing ? escapeHtml(editing.description) : ''}" placeholder="e.g. Weekly groceries" required maxlength="80"></label>
      <label>Type <select name="type"><option value="expense" ${!editing || editing.type === 'expense' ? 'selected' : ''}>Expense</option><option value="income" ${editing && editing.type === 'income' ? 'selected' : ''}>Income</option></select></label>
      <label>Category <select name="category">${formCatOptions}</select></label>
      <label>Amount (Rp) <input type="number" name="amount" min="0" step="1000" value="${editing ? editing.amount : ''}" placeholder="250000" required></label>
      <div class="form-actions"><button class="btn" type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>${editing ? ' <button class="btn ghost" type="button" data-action="cancel-edit">Cancel</button>' : ''}</div>
    </form>
  </section>
  <section class="card">
    <h2>Ledger — ${filtered.length} of ${transactions.length} rows</h2>
    <form data-form="filter-transactions" class="filter-row">
      <label>Type <select name="type"><option value="all" ${filterType === 'all' ? 'selected' : ''}>All</option><option value="income" ${filterType === 'income' ? 'selected' : ''}>Income</option><option value="expense" ${filterType === 'expense' ? 'selected' : ''}>Expenses</option></select></label>
      <label>Category <select name="category"><option value="all">All categories</option>${catOptions}</select></label>
      <button class="btn ghost" type="submit">Filter</button>
    </form>
    <p class="filter-totals">Showing: income <strong>${formatRupiah(shownIncome)}</strong> · expenses <strong>${formatRupiah(shownSpent)}</strong></p>
    <div class="table-wrap"><table class="ledger">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
  </section>`;
}

/** Budget planner: monthly limits per category with progress bars. */
export function plannerView(state) {
  const { transactions, budgets } = state;
  const breakdown = categoryBreakdown(transactions, budgets);
  const totalLimit = totalBudget(budgets);
  const spent = totalExpenses(transactions);
  const over = breakdown.filter((row) => row.over);
  const headroom = totalLimit - spent;

  const rows = breakdown.map((row) => `<article class="plan-row">
    <div class="plan-head">
      <h3><span class="dot" style="background:${row.color}"></span>${row.name}</h3>
      <span class="plan-kind">${row.kind === 'need' ? 'Need' : 'Want'}</span>
    </div>
    ${progressBar({ label: 'Spent vs limit', value: row.spent, limit: row.limit, format: formatRupiah })}
    <form data-form="set-budget" data-category="${row.id}" class="limit-form">
      <label>Monthly limit (Rp) <input type="number" name="limit" min="0" step="10000" value="${row.limit}" required></label>
      <button class="btn small" type="submit">Update limit</button>
    </form>
  </article>`).join('');

  const food = breakdown.find((r) => r.id === 'food');
  const foodOver = Math.max(0, food.spent - food.limit);
  return `${pageHead('Budget Planner', 'Set a monthly limit for each category and watch the bars fill. A bar past 100% turns red and tells you by how much — change a limit and the warning updates at once.')}
  ${sampleBanner()}
  <section class="stats">
    ${statCard('Total planned', formatRupiah(totalLimit), 'All category limits together')}
    ${statCard('Spent so far', formatRupiah(spent), `Through ${SAMPLE_MONTH.asOfDay} November`, 'spent')}
    ${statCard('Headroom', formatRupiah(headroom), over.length === 0 ? 'Inside the plan' : `${over.length} categor${over.length === 1 ? 'y' : 'ies'} over budget`, headroom < 0 ? 'bad' : 'good')}
  </section>
  <section class="plan-grid">${rows}</section>
  <section class="card tip">
    <h2>How to set a limit that holds</h2>
    <p>Start from last month's real spending in each category, not from a wish. Food is this household's leak: ${formatRupiah(food.spent)} spent against a ${formatRupiah(food.limit)} limit${foodOver > 0 ? `, ${formatRupiah(foodOver)} over` : ''}. One fewer supermarket run a week closes most of that gap.</p>
  </section>`;
}

/** Savings goals: targets, progress, monthly contributions, finish dates. */
export function goalsView(state) {
  const { goals } = state;
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const totalMonthly = goals.reduce((s, g) => s + g.monthly, 0);

  const cards = goals.map((goal) => {
    const proj = goalProjection(goal);
    const pct = goalProgress(goal);
    const finish = proj.done
      ? 'Fully funded — well done.'
      : proj.monthsLeft === null
        ? 'Set a monthly contribution to see a finish date.'
        : `At ${formatRupiah(goal.monthly)}/month, done in ${proj.monthsLeft} month${proj.monthsLeft === 1 ? '' : 's'} — ${formatMonthKey(proj.finishKey)}.`;
    return `<article class="card goal-card">
      <h2>${escapeHtml(goal.name)}</h2>
      <p class="goal-note">${escapeHtml(goal.note)}</p>
      <p class="goal-amounts"><strong>${formatRupiah(goal.saved)}</strong> saved of ${formatRupiah(goal.target)} · ${formatPercent(pct, 0)}</p>
      <div class="bar-track goal-bar"><div class="bar-fill" style="width:${(pct * 100).toFixed(1)}%"></div></div>
      <p class="goal-finish">${finish}</p>
      <form data-form="add-to-goal" data-goal="${goal.id}" class="inline-form">
        <label>Add funds (Rp) <input type="number" name="amount" min="0" step="50000" placeholder="100000" required></label>
        <button class="btn small" type="submit">Add to goal</button>
      </form>
      <form data-form="set-monthly" data-goal="${goal.id}" class="inline-form">
        <label>Monthly contribution (Rp) <input type="number" name="monthly" min="0" step="50000" value="${goal.monthly}" required></label>
        <button class="btn small ghost" type="submit">Update</button>
      </form>
    </article>`;
  }).join('');

  return `${pageHead('Savings Goals', 'Give every saved rupiah a destination. Add funds when money lands, set a monthly contribution, and the finish date moves with it.')}
  ${sampleBanner()}
  <section class="stats">
    ${statCard('Saved across goals', formatRupiah(totalSaved), `of ${formatRupiah(totalTarget)} in targets`, 'good')}
    ${statCard('Monthly contributions', formatRupiah(totalMonthly), 'Across all goals')}
    ${statCard('Still to save', formatRupiah(totalTarget - totalSaved), `${goals.filter((g) => g.saved < g.target).length} goals open`)}
  </section>
  <div class="grid-2">${cards}</div>
  <section class="card">
    <h2>Start a new goal</h2>
    <form data-form="add-goal" class="form-grid">
      <label>Goal name <input type="text" name="name" placeholder="e.g. New fridge" required maxlength="60"></label>
      <label>What is it for? <input type="text" name="note" placeholder="e.g. The old one leaks" maxlength="120"></label>
      <label>Target (Rp) <input type="number" name="target" min="0" step="50000" placeholder="5000000" required></label>
      <label>Already saved (Rp) <input type="number" name="saved" min="0" step="50000" value="0" required></label>
      <label>Monthly contribution (Rp) <input type="number" name="monthly" min="0" step="50000" placeholder="500000" required></label>
      <div class="form-actions"><button class="btn" type="submit">Add goal</button></div>
    </form>
  </section>`;
}

/** 50/30/20 rule checker: needs, wants, savings against the rule. */
export function ruleView(state) {
  const split = fiftyThirtyTwenty(state.transactions);
  const parts = [
    { key: 'needs', name: 'Needs', color: '#1e5c46', ...split.needs },
    { key: 'wants', name: 'Wants', color: '#d96c3f', ...split.wants },
    { key: 'saved', name: 'Saved', color: '#c9a227', ...split.saved },
  ];
  const verdicts = parts.map((part) => {
    const diff = part.share - part.target;
    const words = diff > 0.005
      ? `${formatPercent(diff, 1)} over the ${formatPercent(part.target, 0)} target — ${formatRupiah(part.amount - part.target * split.income)} too much`
      : diff < -0.005
        ? `${formatPercent(-diff, 1)} under the ${formatPercent(part.target, 0)} target — ${formatRupiah(part.target * split.income - part.amount)} of room`
        : `Right on the ${formatPercent(part.target, 0)} target`;
    return `<div class="rule-part"><h3><span class="dot" style="background:${part.color}"></span>${part.name}</h3>
      <p class="rule-big">${formatPercent(part.share)}</p>
      <p>${formatRupiah(part.amount)} of ${formatRupiah(split.income)} income</p>
      <p class="rule-verdict">${words}.</p></div>`;
  }).join('');

  const needsOver = split.needs.amount - 0.5 * split.income;
  const foodRow = categoryBreakdown(state.transactions, state.budgets).find((r) => r.id === 'food');
  const foodOver = Math.max(0, foodRow.spent - foodRow.limit);
  const advice = needsOver > 0
    ? `Needs eat ${formatPercent(split.needs.share)} of income, ${formatRupiah(needsOver)} above the 50% line. For this household that is rent and groceries — the two biggest needs. The fix is not cutting food, it is the planner: food is already ${formatRupiah(foodOver)} over its limit this month, and closing that gap alone moves needs to ${formatPercent((split.needs.amount - foodOver) / split.income)}.`
    : 'Needs sit inside the 50% line — the rule holds this month.';

  return `${pageHead('50/30/20 Check', 'The classic rule: 50% of income for needs, 30% for wants, 20% saved. Here is this household against it, computed from the same ledger as every other page.')}
  ${sampleBanner()}
  <section class="card">
    <h2>This month's split — ${formatRupiah(split.income)} income</h2>
    ${splitBar(parts)}
    <div class="split-legend">${parts.map((p) => `<span><span class="dot" style="background:${p.color}"></span>${p.name} ${formatPercent(p.share)}</span>`).join('')}</div>
  </section>
  <div class="grid-3">${verdicts}</div>
  <section class="card tip">
    <h2>What to do about it</h2>
    <p>${advice}</p>
    <p>Wants are only ${formatPercent(split.wants.share)} — well under 30% — so there is little to squeeze there. Savings land at ${formatPercent(split.saved.share)} against the 20% target; every rupiah pulled back from an over-budget need goes straight here.</p>
    <p class="card-link"><a href="#/planner">Fix it in the budget planner →</a></p>
  </section>`;
}

/** Forecast: if this month continues, where the household lands. */
export function forecastView(state) {
  const f = monthForecast(state.transactions);
  const rows = f.byCategory
    .map((row) => {
      const limit = state.budgets[row.id] ?? 0;
      const willOver = row.projected > limit;
      return `<tr>
        <td><span class="dot" style="background:${row.color}"></span>${row.name}</td>
        <td class="amount">${formatRupiah(row.soFar)}</td>
        <td class="amount">${formatRupiah(row.projected)}</td>
        <td class="amount">${formatRupiah(limit)}</td>
        <td class="${willOver ? 'warn-text' : ''}">${willOver ? `Over by ${formatRupiah(row.projected - limit)}` : 'Inside limit'}</td>
      </tr>`;
    }).join('');

  const verdict = f.projectedBalance >= 0
    ? `At ${formatRupiah(f.dailyRate)} a day, the month closes with ${formatRupiah(f.projectedBalance)} left — the household stays in the black, but only just. Three days remain: every unplanned shop skipped adds straight to that landing figure.`
    : `At the current pace the month closes ${formatRupiah(-f.projectedBalance)} in the red. With ${f.daysLeft} days left, spending must drop to ${formatRupiah(Math.max(0, (f.income - f.spent) / Math.max(1, f.daysLeft)))} a day to break even.`;

  return `${pageHead('Forecast', `November has ${f.daysInMonth} days; ${f.daysElapsed} are gone and ${f.daysLeft} remain. This page extends today's spending pace to the end of the month — no guesses, just the daily rate times the days left.`)}
  ${sampleBanner()}
  <section class="stats">
    ${statCard('Daily spend so far', formatRupiah(f.dailyRate), `${formatRupiah(f.spent)} over ${f.daysElapsed} days`, 'spent')}
    ${statCard('Projected month spend', formatRupiah(f.projectedSpent), `${f.daysLeft} days left at this pace`)}
    ${statCard('Projected month-end', formatRupiah(f.projectedBalance), f.projectedBalance >= 0 ? 'Left over' : 'Shortfall', f.projectedBalance < 0 ? 'bad' : 'good')}
  </section>
  <section class="card">
    <h2>Projected spend by category</h2>
    <div class="table-wrap"><table class="ledger">
      <thead><tr><th>Category</th><th>Spent so far</th><th>Projected</th><th>Monthly limit</th><th>Verdict</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
  </section>
  <section class="card tip">
    <h2>What the pace says</h2>
    <p>${verdict}</p>
    <p class="card-link"><a href="#/transactions">Review the last few days →</a></p>
  </section>`;
}
