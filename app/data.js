// Sample household dataset for RumahKas.
//
// The Hartono family of four (Budi and Sari, with Aya, 9, and Dimas, 6), Jepara.
// Month: November 2026. Figures are labelled sample data on the site; every
// total, chart and verdict on every page is computed from these rows, never
// typed in per widget. Amounts are Indonesian rupiah (IDR).

export const SAMPLE_MONTH = {
  label: 'November 2026',
  year: 2026,
  month: 11, // 1-based
  daysInMonth: 30,
  asOfDay: 27, // figures run through 27 November 2026
  household: 'The Hartono family — Budi & Sari, Aya (9) and Dimas (6)',
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', kind: 'need', color: '#1e5c46' },
  { id: 'food', name: 'Food & Groceries', kind: 'need', color: '#d96c3f' },
  { id: 'transport', name: 'Transport', kind: 'need', color: '#2f7fb8' },
  { id: 'utilities', name: 'Utilities', kind: 'need', color: '#7a5fb8' },
  { id: 'education', name: 'Education', kind: 'need', color: '#c9a227' },
  { id: 'health', name: 'Health', kind: 'need', color: '#3d9970' },
  { id: 'entertainment', name: 'Entertainment', kind: 'want', color: '#e07a9a' },
  { id: 'shopping', name: 'Shopping', kind: 'want', color: '#8a6d3b' },
];

export const SAMPLE_TRANSACTIONS = [
  // Income
  { id: 't01', date: '2026-11-01', description: 'Salary — Budi (office)', category: 'income', type: 'income', amount: 10000000 },
  { id: 't02', date: '2026-11-10', description: 'Freelance design — Sari', category: 'income', type: 'income', amount: 2000000 },
  // Housing — budget 2,500,000
  { id: 't03', date: '2026-11-02', description: 'Monthly rent', category: 'housing', type: 'expense', amount: 2000000 },
  { id: 't04', date: '2026-11-15', description: 'Plumbing repair', category: 'housing', type: 'expense', amount: 250000 },
  // Food & Groceries — budget 3,000,000
  { id: 't05', date: '2026-11-02', description: 'Weekly groceries — Pasar Jepara', category: 'food', type: 'expense', amount: 650000 },
  { id: 't06', date: '2026-11-05', description: 'Supermarket run', category: 'food', type: 'expense', amount: 480000 },
  { id: 't07', date: '2026-11-09', description: 'Weekly groceries', category: 'food', type: 'expense', amount: 620000 },
  { id: 't08', date: '2026-11-12', description: 'Rice & cooking oil', category: 'food', type: 'expense', amount: 320000 },
  { id: 't09', date: '2026-11-16', description: 'Weekly groceries', category: 'food', type: 'expense', amount: 590000 },
  { id: 't10', date: '2026-11-19', description: 'Snacks & drinks', category: 'food', type: 'expense', amount: 150000 },
  { id: 't11', date: '2026-11-23', description: 'Weekly groceries', category: 'food', type: 'expense', amount: 610000 },
  { id: 't12', date: '2026-11-26', description: 'Groceries top-up', category: 'food', type: 'expense', amount: 240000 },
  // Transport — budget 800,000
  { id: 't13', date: '2026-11-03', description: 'Fuel — Pertalite', category: 'transport', type: 'expense', amount: 200000 },
  { id: 't14', date: '2026-11-08', description: 'Fuel', category: 'transport', type: 'expense', amount: 180000 },
  { id: 't15', date: '2026-11-14', description: 'Fuel', category: 'transport', type: 'expense', amount: 200000 },
  { id: 't16', date: '2026-11-20', description: 'Fuel', category: 'transport', type: 'expense', amount: 190000 },
  { id: 't17', date: '2026-11-25', description: 'Parking & toll', category: 'transport', type: 'expense', amount: 85000 },
  // Utilities — budget 1,100,000
  { id: 't18', date: '2026-11-05', description: 'Electricity (PLN)', category: 'utilities', type: 'expense', amount: 420000 },
  { id: 't19', date: '2026-11-07', description: 'Water (PDAM)', category: 'utilities', type: 'expense', amount: 150000 },
  { id: 't20', date: '2026-11-10', description: 'Internet', category: 'utilities', type: 'expense', amount: 350000 },
  { id: 't21', date: '2026-11-18', description: 'Mobile top-up', category: 'utilities', type: 'expense', amount: 100000 },
  // Education — budget 1,200,000
  { id: 't22', date: '2026-11-04', description: 'School fees — Aya & Dimas', category: 'education', type: 'expense', amount: 800000 },
  { id: 't23', date: '2026-11-11', description: 'Books & stationery', category: 'education', type: 'expense', amount: 220000 },
  { id: 't24', date: '2026-11-21', description: 'Maths tutoring — Dimas', category: 'education', type: 'expense', amount: 150000 },
  // Health — budget 500,000
  { id: 't25', date: '2026-11-06', description: 'Pharmacy — vitamins', category: 'health', type: 'expense', amount: 120000 },
  { id: 't26', date: '2026-11-17', description: 'Dental check-up — Sari', category: 'health', type: 'expense', amount: 250000 },
  // Entertainment — budget 600,000
  { id: 't27', date: '2026-11-08', description: 'Family movie night', category: 'entertainment', type: 'expense', amount: 180000 },
  { id: 't28', date: '2026-11-22', description: 'Streaming subscription', category: 'entertainment', type: 'expense', amount: 149000 },
  { id: 't29', date: '2026-11-24', description: 'Board game', category: 'entertainment', type: 'expense', amount: 120000 },
  // Shopping — budget 500,000
  { id: 't30', date: '2026-11-13', description: "Kids' clothes", category: 'shopping', type: 'expense', amount: 350000 },
  { id: 't31', date: '2026-11-27', description: 'Household items', category: 'shopping', type: 'expense', amount: 145000 },
];

export const SAMPLE_BUDGETS = {
  housing: 2500000,
  food: 3000000,
  transport: 800000,
  utilities: 1100000,
  education: 1200000,
  health: 500000,
  entertainment: 600000,
  shopping: 500000,
};

export const SAMPLE_GOALS = [
  { id: 'g1', name: 'Emergency fund', note: 'Six months of essentials, for a bad month.', target: 20000000, saved: 8500000, monthly: 1500000 },
  { id: 'g2', name: 'Family holiday — Bali', note: 'Flights, a guesthouse and meals for four.', target: 6000000, saved: 2250000, monthly: 750000 },
  { id: 'g3', name: 'New motorbike', note: 'Replace the old bike before it gives up.', target: 18000000, saved: 4000000, monthly: 1000000 },
];

export function sampleState() {
  return {
    transactions: SAMPLE_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...SAMPLE_BUDGETS },
    goals: SAMPLE_GOALS.map((g) => ({ ...g })),
  };
}
