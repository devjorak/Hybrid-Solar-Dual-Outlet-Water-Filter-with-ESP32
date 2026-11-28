import { useMemo, useState } from 'react';
import { Check, Download } from 'lucide-react';
import { BOM_ITEMS, BomItem } from '../data/systemData';

type ScopeFilter = 'thesis' | 'all';
type CategoryFilter = 'All' | BomItem['category'];

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Filtration Stages',
  'Smart Sensors & ESP32',
  'Hybrid Solar-AC & Battery',
  'Cabinet, V-Funnel & Mobility',
  'Lab Testing',
];

function formatPhp(amount: number): string {
  return `₱${amount.toLocaleString('en-PH')}`;
}

export function BomView() {
  const [scope, setScope] = useState<ScopeFilter>('all');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const scopedItems = useMemo(
    () => (scope === 'thesis' ? BOM_ITEMS.filter((i) => i.scope === 'thesis') : BOM_ITEMS),
    [scope],
  );

  const filtered = useMemo(
    () =>
      category === 'All'
        ? scopedItems
        : scopedItems.filter((i) => i.category === category),
    [scopedItems, category],
  );

  const totals = useMemo(() => {
    const scopeTotal = scopedItems.reduce((acc, i) => acc + i.estPricePhp, 0);
    const filteredTotal = filtered.reduce((acc, i) => acc + i.estPricePhp, 0);
    const acquiredCount = scopedItems.filter((i) => checkedIds[i.id]).length;
    const remainingTotal = scopedItems.reduce(
      (acc, i) => acc + (checkedIds[i.id] ? 0 : i.estPricePhp),
      0,
    );
    return { scopeTotal, filteredTotal, acquiredCount, remainingTotal };
  }, [scopedItems, filtered, checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDownloadCsv = () => {
    const header = [
      'Scope',
      'Category',
      'Component',
      'Specification',
      'Qty',
      'Unit',
      'Est. Price (PHP)',
      'Notes',
    ];
    const rows = scopedItems.map((item) => [
      item.scope === 'thesis' ? 'Thesis Spec' : 'Enclosure & Cart Upgrade',
      item.category,
      item.name,
      item.specification,
      String(item.qty),
      item.unit,
      String(item.estPricePhp),
      item.notes,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'solarfilter-12v-thesis-bom-php.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-8">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">
            STI College Legazpi Thesis Spec · {scopedItems.length} Line Items · Philippine Peso Budget
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            Bill of Materials &amp; Procurement Checklist
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg">
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scope === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Build Items ({BOM_ITEMS.length})
            </button>
            <button
              type="button"
              onClick={() => setScope('thesis')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scope === 'thesis'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Thesis Paper List (19)
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download CSV
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">
            {scope === 'thesis' ? 'Thesis Hardware & Lab Total' : 'Complete Cart Build Estimate'}
          </div>
          <div className="text-2xl font-bold font-mono-num text-slate-900">
            {formatPhp(totals.scopeTotal)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">Remaining To Acquire</div>
          <div className="text-2xl font-bold font-mono-num text-slate-900">
            {formatPhp(totals.remainingTotal)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">Items Checked Off</div>
          <div className="text-2xl font-bold font-mono-num text-slate-900">
            {totals.acquiredCount} / {scopedItems.length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">PNSDW Cutoff &amp; Filtration</div>
          <div className="text-2xl font-bold font-mono-num text-slate-900">
            5.0 NTU · 0.01µm
          </div>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1.5 mt-6 p-1 bg-slate-200/75 rounded-lg w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Parts Table */}
      <div className="mt-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 pl-5 pr-3 w-10">Done</th>
                <th className="py-3 px-4">Component &amp; Specification</th>
                <th className="py-3 px-4">Subsystem</th>
                <th className="py-3 px-4 text-right">Qty</th>
                <th className="py-3 pl-4 pr-5 text-right">Est. PHP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((item) => {
                const checked = Boolean(checkedIds[item.id]);
                return (
                  <tr
                    key={item.id}
                    onClick={() => toggleItem(item.id)}
                    className={`transition-colors cursor-pointer ${
                      checked ? 'bg-slate-50/80 text-slate-400' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="py-3.5 pl-5 pr-3 align-top">
                      <button
                        type="button"
                        aria-label={`Mark ${item.name} acquired`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleItem(item.id);
                        }}
                        className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                          checked
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-500'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div
                        className={`font-semibold ${
                          checked ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {item.name}
                      </div>
                      <div className="text-xs font-mono-num text-slate-500 mt-0.5">
                        {item.specification}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {item.scope === 'enclosure-addon' ? 'Cart & V-Funnel Upgrade · ' : 'Thesis Paper Spec · '}
                        {item.notes}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top text-xs text-slate-600 whitespace-nowrap">
                      {item.category}
                    </td>
                    <td className="py-3.5 px-4 align-top text-right font-mono-num text-xs text-slate-700 whitespace-nowrap">
                      {item.qty} {item.unit}
                    </td>
                    <td className="py-3.5 pl-4 pr-5 align-top text-right font-mono-num font-semibold text-slate-900 whitespace-nowrap">
                      {formatPhp(item.estPricePhp)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50">
                <td colSpan={4} className="py-3.5 px-5 text-xs font-semibold text-slate-600 text-right">
                  {category === 'All' ? 'Subtotal Listed' : `${category} Subtotal`}
                </td>
                <td className="py-3.5 pl-4 pr-5 text-right font-mono-num text-base font-bold text-slate-900">
                  {formatPhp(totals.filteredTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
