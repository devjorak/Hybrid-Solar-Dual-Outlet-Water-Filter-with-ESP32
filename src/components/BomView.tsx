import React, { useMemo, useState } from 'react';
import { Calendar, Check, Download, FileSpreadsheet, Users } from 'lucide-react';
import { ACTIVITY_CALENDAR, BOM_ITEMS, BomItem, THESIS_INFO } from '../data/systemData';

type CategoryFilter = 'All' | BomItem['category'];

export const BomView: React.FC = () => {
  const [subView, setSubView] = useState<'budget' | 'schedule'>('budget');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [procured, setProcured] = useState<Record<string, boolean>>({});

  const categories: CategoryFilter[] = [
    'All',
    'Filtration & Plumbing',
    'Smart Control & Sensing',
    'Hybrid Solar-AC Power',
    'Storage, Frame & Lab',
  ];

  const filteredItems = useMemo(() => {
    if (category === 'All') return BOM_ITEMS;
    return BOM_ITEMS.filter((i) => i.category === category);
  }, [category]);

  const totals = useMemo(() => {
    const allMin = BOM_ITEMS.reduce((a, b) => a + b.minPricePhp, 0);
    const allMax = BOM_ITEMS.reduce((a, b) => a + b.maxPricePhp, 0);
    const viewMin = filteredItems.reduce((a, b) => a + b.minPricePhp, 0);
    const viewMax = filteredItems.reduce((a, b) => a + b.maxPricePhp, 0);
    const procuredCount = BOM_ITEMS.filter((i) => procured[i.id]).length;
    return { allMin, allMax, viewMin, viewMax, procuredCount };
  }, [filteredItems, procured]);

  const toggleProcured = (id: string) => {
    setProcured((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const exportCsv = () => {
    const header = [
      'Item #',
      'PDF Figure',
      'Category',
      'Component Name',
      'Specification',
      'Quantity',
      'Low Est (PHP)',
      'High Est (PHP)',
      'Notes',
    ];
    const rows = BOM_ITEMS.map((i) => [
      i.itemNo,
      i.figureRef,
      i.category,
      `"${i.name.replace(/"/g, '""')}"`,
      `"${i.spec.replace(/"/g, '""')}"`,
      `"${i.qtyLabel}"`,
      i.minPricePhp,
      i.maxPricePhp,
      `"${i.notes.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'STI-Legazpi-Rainwater-NonPotable-Budget.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-50 px-5 py-6 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Page Header + Segmented View Switch */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-700">
              Thesis Proposal Pages 28–32 · STI College Legazpi
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Updated Budgetary Estimate &amp; 8-Month Execution Plan
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Exact 20-item hardware, plumbing, and accredited PNSDW water lab testing budget for the non-potable prototype.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              onClick={() => setSubView('budget')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                subView === 'budget'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Budget (20 Items)</span>
            </button>
            <button
              onClick={() => setSubView('schedule')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                subView === 'schedule'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>8-Month Plan &amp; Team</span>
            </button>
          </div>
        </div>

        {subView === 'budget' ? (
          <>
            {/* KPI Summary Row */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold text-slate-500">PDF Proposal Budget Envelope</p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  ₱{THESIS_INFO.pdfBudgetEnvelope.min.toLocaleString()} – ₱{THESIS_INFO.pdfBudgetEnvelope.max.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-slate-500">Stated summary range (Pages 29–31)</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold text-slate-500">Exact 20-Item Line Sum</p>
                <p className="mt-1.5 font-mono text-2xl font-bold text-sky-700 tabular-nums">
                  ₱{totals.allMin.toLocaleString()} – ₱{totals.allMax.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-slate-500">Includes ₱2,500–₱4,500 accredited lab fees</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Procurement Checklist</p>
                  <p className="mt-1.5 font-mono text-2xl font-bold text-teal-700 tabular-nums">
                    {totals.procuredCount} / {BOM_ITEMS.length}
                  </p>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-teal-600 transition-all"
                    style={{ width: `${(totals.procuredCount / BOM_ITEMS.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Filter & CSV Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      category === cat
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <button
                onClick={exportCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Budget CSV</span>
              </button>
            </div>

            {/* Clean Budget Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="w-10 px-4 py-3 text-center">Got</th>
                      <th className="w-12 px-3 py-3 text-center">#</th>
                      <th className="w-24 px-3 py-3">Figure</th>
                      <th className="px-3 py-3">Component &amp; Exact Visual Spec</th>
                      <th className="w-24 px-3 py-3 text-center">Qty</th>
                      <th className="w-40 px-4 py-3 text-right">Est. Cost (PHP)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredItems.map((item) => {
                      const done = !!procured[item.id];
                      return (
                        <tr
                          key={item.id}
                          className={`transition-colors ${done ? 'bg-teal-50/40' : 'hover:bg-slate-50'}`}
                        >
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => toggleProcured(item.id)}
                              aria-label={`Mark ${item.name} procured`}
                              className={`inline-flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                                done
                                  ? 'border-teal-600 bg-teal-600 text-white'
                                  : 'border-slate-300 bg-white hover:border-slate-500'
                              }`}
                            >
                              {done && <Check className="h-3.5 w-3.5" />}
                            </button>
                          </td>
                          <td className="px-3 py-3 text-center font-mono text-slate-400">
                            {String(item.itemNo).padStart(2, '0')}
                          </td>
                          <td className="px-3 py-3 font-mono text-[11px] font-semibold text-sky-700 whitespace-nowrap">
                            {item.figureRef}
                          </td>
                          <td className="px-3 py-3">
                            <p className={`font-semibold text-slate-900 ${done ? 'line-through text-slate-400' : ''}`}>
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">{item.spec}</p>
                            <p className="mt-0.5 text-[11px] text-slate-400">{item.notes}</p>
                          </td>
                          <td className="px-3 py-3 text-center font-mono text-slate-600 whitespace-nowrap">
                            {item.qtyLabel}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                            ₱{item.minPricePhp.toLocaleString()} – ₱{item.maxPricePhp.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="border-t border-slate-200 bg-slate-900 text-white">
                    <tr>
                      <td colSpan={5} className="px-4 py-3 text-xs font-semibold">
                        {category === 'All'
                          ? 'Total Itemized Budget (All 20 Thesis Proposal Items)'
                          : `Subtotal — ${category} (${filteredItems.length} items)`}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-bold text-sky-300 tabular-nums whitespace-nowrap">
                        ₱{totals.viewMin.toLocaleString()} – ₱{totals.viewMax.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-6">
            {/* 8-Month Activity Calendar */}
            <div className="grid gap-4 md:grid-cols-2">
              {ACTIVITY_CALENDAR.map((m) => (
                <div key={m.month} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700">
                      Month {m.month}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">{m.lead}</span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900">{m.phase}</h3>
                  <p className="mt-1 text-xs font-medium text-teal-700">{m.deliverable}</p>
                  <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    {m.tasks.map((t) => (
                      <li key={t}>• {t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Research Team & Panel */}
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-sky-700" />
                <h2 className="text-base font-bold text-slate-900">
                  Proponents, Responsibilities &amp; Thesis Panel (Page 32)
                </h2>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {THESIS_INFO.team.map((member) => (
                  <div key={member.name} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-bold text-slate-900">{member.name}</p>
                    <p className="mt-0.5 font-mono text-[11px] font-bold uppercase text-sky-700">
                      {member.role}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{member.scope}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 text-xs text-slate-600">
                <div>
                  <span className="font-bold text-slate-900">Thesis Adviser:</span> {THESIS_INFO.adviser}
                </div>
                <div>
                  <span className="font-bold text-slate-900">Panelists:</span> {THESIS_INFO.panelists.join(' · ')}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
