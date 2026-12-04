import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import type { CategorySummary } from '../types/expense';
import { formatINR } from '../utils/expenseLogic';

interface CategoryChartProps {
  breakdown: CategorySummary[];
}

type ChartMode = 'pie' | 'bar';

interface TooltipPayloadItem {
  payload?: CategorySummary;
}

function CustomChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm">
      <p className="font-semibold text-slate-900">{item.category}</p>
      <p className="mt-0.5 font-mono text-slate-700 tabular-nums">
        {formatINR(item.total)} ({item.percentage}%)
      </p>
      <p className="text-slate-500">
        {item.count} {item.count === 1 ? 'expense' : 'expenses'}
      </p>
    </div>
  );
}

export function CategoryChart({ breakdown }: CategoryChartProps) {
  const [chartMode, setChartMode] = useState<ChartMode>('pie');

  return (
    <section
      id="analytics"
      aria-label="Spending by category"
      className="scroll-mt-20 rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            Spending by Category
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Distribution across all recorded expense categories
          </p>
        </div>

        <div
          role="group"
          aria-label="Chart view type"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          <button
            type="button"
            onClick={() => setChartMode('pie')}
            aria-pressed={chartMode === 'pie'}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              chartMode === 'pie'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PieChartIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pie</span>
          </button>
          <button
            type="button"
            onClick={() => setChartMode('bar')}
            aria-pressed={chartMode === 'bar'}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              chartMode === 'bar'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bar</span>
          </button>
        </div>
      </div>

      {breakdown.length === 0 ? (
        <div className="mt-6 flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">
          <p className="text-sm font-medium text-slate-700">No category data yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Add an expense to visualize your spending breakdown by category.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="h-[260px] w-full min-w-0 lg:col-span-7" data-testid="category-chart">
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === 'pie' ? (
                <PieChart>
                  <Pie
                    data={breakdown}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={98}
                    paddingAngle={2}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {breakdown.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomChartTooltip />} />
                </PieChart>
              ) : (
                <BarChart
                  data={breakdown}
                  margin={{ top: 10, right: 12, left: 0, bottom: 16 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="category"
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    height={52}
                    tick={{ fill: '#475569', fontSize: 11 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val: number) =>
                      val >= 1000 ? `₹${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k` : `₹${val}`
                    }
                    width={56}
                  />
                  <Tooltip content={<CustomChartTooltip />} cursor={{ fill: '#f1f5f9' }} />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={44}>
                    {breakdown.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="lg:col-span-5">
            <ul className="divide-y divide-slate-100">
              {breakdown.map((item) => (
                <li
                  key={item.category}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded-xs"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate text-sm font-medium text-slate-700">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5 shrink-0">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {item.percentage}%
                    </span>
                    <span className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                      {formatINR(item.total)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
