// Formatting helpers: rupiah, dates and percentages. Every figure on the
// site passes through these, so the whole site speaks one number language.

const idr = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

/** 12000000 -> "Rp12.000.000" (no decimals, Indonesian grouping). */
export function formatRupiah(amount) {
  return idr.format(Math.round(amount));
}

/** 12000000 -> "Rp 12 jt" — the short form used inside small bars. */
export function formatRupiahShort(amount) {
  if (Math.abs(amount) >= 1000000) {
    const jt = amount / 1000000;
    return `Rp ${Number.isInteger(jt) ? jt : jt.toFixed(1)} jt`;
  }
  if (Math.abs(amount) >= 1000) return `Rp ${Math.round(amount / 1000)} rb`;
  return formatRupiah(amount);
}

/** "2026-11-05" -> "5 Nov 2026". */
export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${names[m - 1]} ${y}`;
}

/** 0.144 -> "14.4%". */
export function formatPercent(ratio, digits = 1) {
  return `${(ratio * 100).toFixed(digits)}%`;
}

/** "2027-07" -> "July 2027" (projected finish month for a goal). */
export function formatMonthKey(key) {
  const [y, m] = key.split('-').map(Number);
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${names[m - 1]} ${y}`;
}

/** Escape text before it is inserted into HTML. */
export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
