// Charts for RumahKas, drawn as plain SVG and HTML bars — no library, no
// network. Every slice and bar length is computed from the figures passed in.

import { formatRupiah, formatRupiahShort } from './format.js';

/**
 * Donut chart of spending by category. `rows` are { name, color, spent }
 * entries; the centre shows the total spent. Returns an SVG string.
 */
export function donutChart(rows, total) {
  const size = 220;
  const radius = 88;
  const stroke = 30;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const slices = rows
    .filter((row) => row.spent > 0)
    .map((row) => {
      const share = total === 0 ? 0 : row.spent / total;
      const length = share * circumference;
      const slice = `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="${row.color}" stroke-width="${stroke}" stroke-dasharray="${length.toFixed(1)} ${(circumference - length).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
      offset += length;
      return slice;
    })
    .join('');
  return `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category, total ${formatRupiah(total)}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="#eee7d8" stroke-width="${stroke}" />
    ${slices}
    <text x="50%" y="47%" text-anchor="middle" class="donut-total">${formatRupiahShort(total)}</text>
    <text x="50%" y="58%" text-anchor="middle" class="donut-label">spent</text>
  </svg>`;
}

/**
 * Horizontal bar list: each row has a label, a value and a share (0..1) of
 * the largest value. Returns HTML; the bar width is the share in percent.
 */
export function barList(rows, valueLabel) {
  const max = Math.max(0, ...rows.map((row) => row.value));
  return rows
    .map((row) => {
      const width = max === 0 ? 0 : (row.value / max) * 100;
      return `<div class="bar-row">
        <div class="bar-head"><span class="bar-name"><span class="dot" style="background:${row.color}"></span>${row.name}</span><span class="bar-value">${valueLabel(row.value)}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${width.toFixed(1)}%;background:${row.color}"></div></div>
      </div>`;
    })
    .join('');
}

/**
 * One progress bar: value against a limit, with a label line. Over the
 * limit the bar turns terracotta and the line says so.
 */
export function progressBar({ label, value, limit, format }) {
  const share = limit === 0 ? 0 : value / limit;
  const pct = Math.min(100, share * 100);
  const over = share > 1;
  const cls = over ? 'bar-fill over' : 'bar-fill';
  const status = over
    ? `Over budget by ${format(value - limit)}`
    : `${format(limit - value)} left of ${format(limit)}`;
  return `<div class="bar-row">
    <div class="bar-head"><span class="bar-name">${label}</span><span class="bar-value">${format(value)} · ${Math.round(share * 100)}%</span></div>
    <div class="bar-track"><div class="${cls}" style="width:${pct.toFixed(1)}%"></div></div>
    <div class="bar-note ${over ? 'warn' : ''}">${status}</div>
  </div>`;
}

/**
 * A stacked bar showing the 50/30/20 split: needs, wants, saved.
 * `parts` are { name, color, share } with shares that add to about 1.
 */
export function splitBar(parts) {
  const segments = parts
    .map((part) => `<div class="split-seg" style="width:${(part.share * 100).toFixed(1)}%;background:${part.color}" title="${part.name} ${(part.share * 100).toFixed(1)}%"></div>`)
    .join('');
  return `<div class="split-bar" role="img" aria-label="Needs, wants and savings split">${segments}</div>`;
}
