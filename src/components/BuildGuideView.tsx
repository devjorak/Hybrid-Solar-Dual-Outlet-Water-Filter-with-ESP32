import { BUILD_STEPS } from '../data/systemData';

export function BuildGuideView() {
  return (
    <div className="max-w-[1040px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs font-medium text-slate-500 mb-1">
          12-Week Fabrication &amp; Validation Plan · STI College Legazpi Thesis Methodology
        </p>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
          Step-by-Step Construction &amp; PNSDW 2017 Commissioning Guide
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
          Follow these six phases in order to weld the rolling thin-metal cabinet, seal the internal V-funnel drum, snap in the modular quick-connect filter train, wire the hybrid Solar-AC 12V bus, and validate the ESP32 5.0 NTU safety shutoff.
        </p>
      </div>

      {/* Steps List */}
      <div className="mt-8 space-y-6">
        {BUILD_STEPS.map((step) => (
          <section
            key={step.number}
            className="bg-white border border-slate-200 rounded-xl p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">
                {step.number}. {step.title}
              </h2>
              <span className="text-xs font-mono-num text-slate-500 whitespace-nowrap shrink-0">
                {step.weeks}
              </span>
            </div>

            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              {step.summary}
            </p>

            <ol className="mt-4 space-y-2.5 text-sm text-slate-800 list-decimal list-inside">
              {step.instructions.map((line, idx) => (
                <li key={idx} className="leading-relaxed">
                  {line}
                </li>
              ))}
            </ol>

            <div className="mt-5 p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900">Engineering Note: </span>
              {step.criticalNote}
            </div>
          </section>
        ))}
      </div>

      {/* Maintenance Schedule Table */}
      <div className="mt-10 bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-1">
          Routine Maintenance &amp; ESP32 Service Schedule
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Keep flow rates between 3.8–4.5 L/min and maintain PNSDW 2017 potable clarity below 5.0 NTU.
        </p>
        <div className="divide-y divide-slate-100 text-sm">
          {[
            {
              interval: 'Weekly',
              task: 'Brush dry leaves off the crowned 4 mm leaf guard and check front caster brake locks.',
            },
            {
              interval: 'Every 2–4 Weeks',
              task: 'Swing open the front sheet-metal door and rinse the reusable 20–50 µm pleated polyester pre-filter.',
            },
            {
              interval: 'Monthly',
              task: 'Unclamp and back-rinse the 400 µm top mesh screen; wipe the optical turbidity sensor lens and test >5.0 NTU solenoid cutoff.',
            },
            {
              interval: 'Every 1,000 Liters',
              task: 'When the ESP32 16×2 LCD triggers the 1,000 L filter service alert, snap out and replace the 5 µm PP and Coconut CTO cartridges.',
            },
            {
              interval: 'Every 6–12 Months',
              task: 'Flush the 35° internal V-funnel center tee, replace the inline 0.01 µm UF membrane if flow drops, and inspect 10A/5A fuses.',
            },
          ].map((row) => (
            <div
              key={row.interval}
              className="py-3 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8"
            >
              <span className="font-mono-num text-xs font-semibold text-slate-900 sm:w-40 shrink-0">
                {row.interval}
              </span>
              <span className="text-slate-600 text-sm">{row.task}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
