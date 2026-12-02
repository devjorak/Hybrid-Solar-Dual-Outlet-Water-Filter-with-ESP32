import PptxGenJS from 'pptxgenjs';
import {
  BOM_ITEMS,
  EVALUATION_METRICS,
  MONTHLY_RAINFALL,
  SPECIFIC_OBJECTIVES,
  THESIS_INFO,
} from '../data/systemData';
import {
  buildSpeakerNotesText,
  DEFENSE_SLIDES,
  getBudgetCategorySummaries,
  SHORT_ANTI_SEEPAGE,
  SHORT_ROADMAP,
} from '../data/presentationDeck';
import { SimulationState } from '../components/Viewport3D';
import { captureAllDefenseVisuals, CapturedVisuals } from './captureVisuals';

const C = {
  ink: '0F172A',
  darkCard: '1E293B',
  slate: '334155',
  muted: '64748B',
  subtle: '94A3B8',
  bg: 'F8FAFC',
  surface: 'F1F5F9',
  white: 'FFFFFF',
  blue: '0284C7',
  sky: '38BDF8',
  skySoft: 'E0F2FE',
  teal: '0F766E',
  tealSoft: 'CCFBF1',
  amber: 'B45309',
  amberBg: 'FEF3C7',
  red: 'B91C1C',
  redBg: 'FEE2E2',
  border: 'CBD5E1',
};

function addChrome(
  slide: PptxGenJS.Slide,
  slideIdx: number,
  total: number
) {
  const meta = DEFENSE_SLIDES[slideIdx];
  slide.background = { color: C.bg };

  // Crisp top accent + clean header band
  slide.addShape('rect', { x: 0, y: 0, w: 13.33, h: 1.06, fill: { color: C.white } });
  slide.addShape('rect', { x: 0, y: 0, w: 13.33, h: 0.07, fill: { color: C.blue } });
  slide.addShape('line', {
    x: 0,
    y: 1.06,
    w: 13.33,
    h: 0,
    line: { color: C.border, width: 0.75 },
  });

  slide.addText(meta.kicker, {
    x: 0.6,
    y: 0.16,
    w: 9.8,
    h: 0.24,
    fontSize: 10,
    bold: true,
    color: C.blue,
    fontFace: 'Calibri',
  });

  slide.addText(meta.title, {
    x: 0.6,
    y: 0.42,
    w: 12.1,
    h: 0.5,
    fontSize: 22,
    bold: true,
    color: C.ink,
    fontFace: 'Calibri',
  });

  // Quiet bottom hairline footer
  slide.addShape('line', {
    x: 0.6,
    y: 7.06,
    w: 12.13,
    h: 0,
    line: { color: C.border, width: 0.6 },
  });
  slide.addText(
    `${THESIS_INFO.institution} · BS Computer Engineering · Non-Potable Domestic Rainwater Collector`,
    {
      x: 0.6,
      y: 7.12,
      w: 10.2,
      h: 0.26,
      fontSize: 8.8,
      color: C.muted,
      fontFace: 'Calibri',
    }
  );
  slide.addText(`${slideIdx + 1} / ${total}`, {
    x: 11.4,
    y: 7.12,
    w: 1.33,
    h: 0.26,
    fontSize: 9.5,
    bold: true,
    align: 'right',
    color: C.ink,
    fontFace: 'Calibri',
  });

  // Attach full presenter script directly to PowerPoint Speaker Notes
  slide.addNotes(buildSpeakerNotesText(meta));
}

export async function exportDefensePptx(
  liveSim?: SimulationState,
  preCaptured?: CapturedVisuals | null,
  surveyPhotos?: (string | null)[]
): Promise<void> {
  const visuals = preCaptured ?? (await captureAllDefenseVisuals(liveSim));

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.33" × 7.5"
  pptx.author = THESIS_INFO.team.map((t) => t.name).join(', ');
  pptx.company = THESIS_INFO.institution;
  pptx.title = THESIS_INFO.fullTitle;

  const totalSlides = DEFENSE_SLIDES.length;
  const sumMin = BOM_ITEMS.reduce((a, b) => a + b.minPricePhp, 0);
  const sumMax = BOM_ITEMS.reduce((a, b) => a + b.maxPricePhp, 0);
  const budgetCats = getBudgetCategorySummaries();
  const maxCatMax = Math.max(...budgetCats.map((b) => b.maxPhp), 1);

  // =========================================================================
  // SLIDE 1 — Visual Hero Cover
  // =========================================================================
  const s1 = pptx.addSlide();
  s1.background = { color: C.ink };
  s1.addShape('rect', { x: 0, y: 0, w: 13.33, h: 0.08, fill: { color: C.blue } });

  s1.addText(`${THESIS_INFO.institution}  ·  ${THESIS_INFO.degree}`, {
    x: 0.65,
    y: 0.65,
    w: 6.2,
    h: 0.3,
    fontSize: 11,
    bold: true,
    color: C.sky,
    fontFace: 'Calibri',
  });

  s1.addText(THESIS_INFO.fullTitle, {
    x: 0.65,
    y: 1.12,
    w: 6.25,
    h: 2.95,
    fontSize: 22,
    bold: true,
    color: C.white,
    fontFace: 'Calibri',
    lineSpacingMultiple: 1.22,
  });

  // Strict scope strip
  s1.addShape('rect', {
    x: 0.65,
    y: 4.3,
    w: 6.15,
    h: 0.66,
    fill: { color: C.darkCard },
    line: { color: 'F59E0B', width: 1.2 },
  });
  s1.addText('STRICTLY NON-POTABLE · ≤ 5.0 NTU\nToilet Flushing & Low-Contact Cleaning Only', {
    x: 0.85,
    y: 4.37,
    w: 5.75,
    h: 0.52,
    fontSize: 10.5,
    bold: true,
    color: 'FCD34D',
    fontFace: 'Calibri',
    lineSpacingMultiple: 1.22,
  });

  s1.addShape('line', {
    x: 0.65,
    y: 5.26,
    w: 6.15,
    h: 0,
    line: { color: '334155', width: 0.8 },
  });

  s1.addText(
    `${THESIS_INFO.team.map((m) => m.name).join(' · ')}\nAdviser: ${THESIS_INFO.adviser}  ·  ${THESIS_INFO.site}  ·  ${THESIS_INFO.date}`,
    {
      x: 0.65,
      y: 5.45,
      w: 6.2,
      h: 1.35,
      fontSize: 10.2,
      color: 'CBD5E1',
      fontFace: 'Calibri',
      lineSpacingMultiple: 1.45,
    }
  );

  // Large 3D Hero Card on Right
  s1.addShape('rect', {
    x: 7.18,
    y: 0.65,
    w: 5.55,
    h: 6.2,
    fill: { color: C.white },
    line: { color: C.blue, width: 1.6 },
  });
  s1.addImage({
    data: visuals.exteriorPng,
    x: 7.34,
    y: 0.84,
    w: 5.23,
    h: 5.1,
    sizing: { type: 'contain', w: 5.23, h: 5.1 },
  });
  s1.addShape('line', {
    x: 7.42,
    y: 6.08,
    w: 5.07,
    h: 0,
    line: { color: C.border, width: 0.6 },
  });
  s1.addText('1.44 m Blue Catcher  ·  10° Pitched Roof  ·  Separate 50W Solar', {
    x: 7.34,
    y: 6.22,
    w: 5.23,
    h: 0.36,
    fontSize: 10.2,
    bold: true,
    color: C.slate,
    align: 'center',
    fontFace: 'Calibri',
  });
  s1.addNotes(buildSpeakerNotesText(DEFENSE_SLIDES[0]));

  // =========================================================================
  // SLIDE 2 — Community Need (Brgy. 25 Survey, n = 63)
  // =========================================================================
  const s2 = pptx.addSlide();
  addChrome(s2, 1, totalSlides);

  const s2Kpis = [
    { v: '82.5%', label: 'Frequent Outages', sub: '54.0% daily · 28.6% sev.×/wk', col: C.blue },
    { v: '100%', label: 'Toilet & Cleaning Hit', sub: '63 / 63 surveyed households', col: C.teal },
    { v: '84.1%', label: "Don't Use Rainwater", sub: 'Only 15.9% (10/63) collect', col: C.ink },
    { v: '20.6%', label: 'Brownout Overlap', sub: '3.2% often · 17.5% sometimes', col: C.amber },
  ];
  s2Kpis.forEach((k, idx) => {
    const x = 0.6 + idx * 3.08;
    s2.addShape('rect', {
      x,
      y: 1.28,
      w: 2.88,
      h: 1.44,
      fill: { color: C.white },
      line: { color: C.border, width: 0.9 },
    });
    s2.addShape('rect', { x, y: 1.28, w: 2.88, h: 0.07, fill: { color: k.col } });
    s2.addText(k.v, {
      x: x + 0.16,
      y: 1.44,
      w: 2.56,
      h: 0.48,
      fontSize: 26,
      bold: true,
      color: k.col,
      fontFace: 'Calibri',
    });
    s2.addText(k.label, {
      x: x + 0.16,
      y: 1.98,
      w: 2.56,
      h: 0.28,
      fontSize: 11.5,
      bold: true,
      color: C.ink,
      fontFace: 'Calibri',
    });
    s2.addText(k.sub, {
      x: x + 0.16,
      y: 2.28,
      w: 2.56,
      h: 0.28,
      fontSize: 9.4,
      color: C.muted,
      fontFace: 'Calibri',
    });
  });

  // Bottom 3-Panel Row: Disrupted Chores | Why Avoid Rainwater | Survey Documentation (4 Photos)
  const panelY = 2.92;
  const panelH = 3.92;

  // Panel 1: Disrupted Household Chores
  s2.addShape('rect', {
    x: 0.6,
    y: panelY,
    w: 3.88,
    h: panelH,
    fill: { color: C.white },
    line: { color: C.border, width: 0.9 },
  });
  s2.addText('Disrupted Chores', {
    x: 0.8,
    y: panelY + 0.16,
    w: 2.35,
    h: 0.28,
    fontSize: 12.2,
    bold: true,
    color: C.ink,
    fontFace: 'Calibri',
  });
  s2.addText('Avg 3.90/HH', {
    x: 3.15,
    y: panelY + 0.18,
    w: 1.13,
    h: 0.24,
    fontSize: 9.2,
    bold: true,
    align: 'right',
    color: C.muted,
    fontFace: 'Consolas',
  });

  THESIS_INFO.survey.chores.forEach((ch, idx) => {
    const cy = panelY + 0.64 + idx * 0.72;
    const isTarget = idx === 0;
    s2.addText(isTarget ? `${ch.label} (Target)` : ch.label, {
      x: 0.8,
      y: cy,
      w: 2.62,
      h: 0.24,
      fontSize: 9.6,
      bold: isTarget,
      color: isTarget ? C.teal : C.slate,
      fontFace: 'Calibri',
    });
    s2.addText(`${ch.pct.toFixed(1)}%`, {
      x: 3.44,
      y: cy,
      w: 0.84,
      h: 0.24,
      fontSize: 9.6,
      bold: true,
      align: 'right',
      color: isTarget ? C.teal : C.ink,
      fontFace: 'Consolas',
    });
    s2.addShape('rect', { x: 0.8, y: cy + 0.28, w: 3.48, h: 0.15, fill: { color: 'E2E8F0' } });
    s2.addShape('rect', {
      x: 0.8,
      y: cy + 0.28,
      w: 3.48 * (ch.pct / 100),
      h: 0.15,
      fill: { color: isTarget ? C.teal : '94A3B8' },
    });
  });

  s2.addShape('line', {
    x: 0.8,
    y: panelY + 3.46,
    w: 3.48,
    h: 0,
    line: { color: C.border, width: 0.6 },
  });
  s2.addText('n = 63 of 333 Barangay 25 Households', {
    x: 0.8,
    y: panelY + 3.54,
    w: 3.48,
    h: 0.26,
    fontSize: 8.8,
    bold: true,
    color: C.muted,
    fontFace: 'Consolas',
  });

  // Panel 2: Why Residents Avoid Rainwater
  s2.addShape('rect', {
    x: 4.68,
    y: panelY,
    w: 3.88,
    h: panelH,
    fill: { color: C.white },
    line: { color: C.border, width: 0.9 },
  });
  s2.addText('Why Avoid Rainwater', {
    x: 4.88,
    y: panelY + 0.16,
    w: 2.45,
    h: 0.28,
    fontSize: 12.2,
    bold: true,
    color: C.ink,
    fontFace: 'Calibri',
  });
  s2.addText('84.1% Non-Use', {
    x: 7.22,
    y: panelY + 0.18,
    w: 1.14,
    h: 0.24,
    fontSize: 8.8,
    bold: true,
    align: 'right',
    color: C.muted,
    fontFace: 'Consolas',
  });

  THESIS_INFO.survey.barriers.forEach((b, idx) => {
    const by = panelY + 0.7 + idx * 0.82;
    s2.addText(b.label, {
      x: 4.88,
      y: by,
      w: 2.38,
      h: 0.24,
      fontSize: 9.6,
      bold: true,
      color: C.slate,
      fontFace: 'Calibri',
    });
    s2.addText(`${b.count} (${b.pct.toFixed(1)}%)`, {
      x: 7.26,
      y: by,
      w: 1.1,
      h: 0.24,
      fontSize: 9.4,
      bold: true,
      align: 'right',
      color: C.blue,
      fontFace: 'Consolas',
    });
    s2.addShape('rect', { x: 4.88, y: by + 0.28, w: 3.48, h: 0.15, fill: { color: 'E2E8F0' } });
    s2.addShape('rect', {
      x: 4.88,
      y: by + 0.28,
      w: 3.48 * (b.pct / 35),
      h: 0.15,
      fill: { color: C.blue },
    });
  });

  s2.addShape('line', {
    x: 4.88,
    y: panelY + 3.46,
    w: 3.48,
    h: 0,
    line: { color: C.border, width: 0.6 },
  });
  s2.addText('87.3% Piped · 98.4% Buckets · 25.4% Cost', {
    x: 4.88,
    y: panelY + 3.54,
    w: 3.48,
    h: 0.26,
    fontSize: 8.6,
    bold: true,
    color: C.slate,
    fontFace: 'Consolas',
  });

  // Panel 3: Survey Documentation (4 Empty Photo Placeholders / Uploaded Photos)
  s2.addShape('rect', {
    x: 8.76,
    y: panelY,
    w: 3.97,
    h: panelH,
    fill: { color: C.white },
    line: { color: C.border, width: 0.9 },
  });
  s2.addText('Survey Documentation', {
    x: 8.96,
    y: panelY + 0.16,
    w: 2.6,
    h: 0.28,
    fontSize: 12.2,
    bold: true,
    color: C.ink,
    fontFace: 'Calibri',
  });
  s2.addText('4 Photos', {
    x: 11.6,
    y: panelY + 0.18,
    w: 0.93,
    h: 0.24,
    fontSize: 9.2,
    bold: true,
    align: 'right',
    color: C.muted,
    fontFace: 'Consolas',
  });

  const photoSlots = [0, 1, 2, 3];
  photoSlots.forEach((slotIdx) => {
    const col = slotIdx % 2;
    const row = Math.floor(slotIdx / 2);
    const px = 8.96 + col * 1.84;
    const py = panelY + 0.58 + row * 1.62;
    const pw = 1.72;
    const ph = 1.5;
    const uploaded = surveyPhotos?.[slotIdx];

    if (uploaded) {
      s2.addShape('rect', {
        x: px,
        y: py,
        w: pw,
        h: ph,
        fill: { color: C.surface },
        line: { color: C.border, width: 0.8 },
      });
      s2.addImage({
        data: uploaded,
        x: px,
        y: py,
        w: pw,
        h: ph,
        sizing: { type: 'cover', w: pw, h: ph },
      });
    } else {
      s2.addShape('rect', {
        x: px,
        y: py,
        w: pw,
        h: ph,
        fill: { color: C.surface },
        line: { color: C.subtle, width: 1.1, dashType: 'dash' },
      });
      s2.addText(`PHOTO ${slotIdx + 1}\nInsert Image`, {
        x: px + 0.08,
        y: py + 0.44,
        w: pw - 0.16,
        h: 0.62,
        fontSize: 9.5,
        bold: true,
        align: 'center',
        color: C.muted,
        fontFace: 'Consolas',
        lineSpacingMultiple: 1.25,
      });
    }
  });

  // =========================================================================
  // SLIDE 3 — Year-Round Rainfall Proof (PAGASA 12-Month Vertical Bar Chart)
  // =========================================================================
  const s3 = pptx.addSlide();
  addChrome(s3, 2, totalSlides);

  // Top 3 KPI strip
  const s3Kpis = [
    { v: '3,593.1 mm', l: 'Annual Rainfall (PAGASA 1991–2020)', c: C.blue },
    { v: '195 Days / Yr', l: 'Average Annual Rainy Days', c: C.ink },
    { v: '152.0 mm · 12d', l: 'Driest Month: April (No True Dry Season)', c: C.teal },
  ];
  s3Kpis.forEach((k, idx) => {
    const x = 0.6 + idx * 4.14;
    s3.addShape('rect', {
      x,
      y: 1.24,
      w: 3.86,
      h: 1.06,
      fill: { color: C.white },
      line: { color: C.border, width: 0.9 },
    });
    s3.addShape('rect', { x, y: 1.24, w: 3.86, h: 0.06, fill: { color: k.c } });
    s3.addText(k.v, {
      x: x + 0.18,
      y: 1.38,
      w: 3.5,
      h: 0.42,
      fontSize: 21,
      bold: true,
      color: k.c,
      fontFace: 'Calibri',
    });
    s3.addText(k.l, {
      x: x + 0.18,
      y: 1.86,
      w: 3.5,
      h: 0.3,
      fontSize: 9.8,
      color: C.slate,
      fontFace: 'Calibri',
    });
  });

  // 12-Month Vertical Vector Bar Chart Container
  s3.addShape('rect', {
    x: 0.6,
    y: 2.5,
    w: 12.13,
    h: 3.92,
    fill: { color: C.white },
    line: { color: C.border, width: 0.9 },
  });
  s3.addText('Legaspi City Monthly Normal Rainfall (mm) & Rainy Days', {
    x: 0.86,
    y: 2.66,
    w: 6.5,
    h: 0.3,
    fontSize: 12.5,
    bold: true,
    color: C.ink,
    fontFace: 'Calibri',
  });
  s3.addText('■ Driest: Apr (152 mm)     ■ Peak: Dec (642 mm)', {
    x: 7.6,
    y: 2.68,
    w: 4.86,
    h: 0.26,
    fontSize: 9.8,
    bold: true,
    align: 'right',
    color: C.teal,
    fontFace: 'Calibri',
  });

  const chartBaseY = 5.72;
  const maxBarH = 2.42;
  const maxMm = 650;

  // 150 mm dashed reference line
  const ref150Y = chartBaseY - (150 / maxMm) * maxBarH;
  s3.addShape('line', {
    x: 0.86,
    y: ref150Y,
    w: 11.6,
    h: 0,
    line: { color: C.teal, width: 1, dashType: 'dash' },
  });
  s3.addText('Every month > 150 mm', {
    x: 10.2,
    y: ref150Y - 0.24,
    w: 2.26,
    h: 0.22,
    fontSize: 8.8,
    bold: true,
    align: 'right',
    color: C.teal,
    fontFace: 'Consolas',
  });

  // Baseline axis
  s3.addShape('line', {
    x: 0.86,
    y: chartBaseY,
    w: 11.6,
    h: 0,
    line: { color: C.border, width: 1 },
  });

  MONTHLY_RAINFALL.forEach((m, idx) => {
    const barW = 0.68;
    const slotW = 11.6 / 12;
    const bx = 0.86 + idx * slotW + (slotW - barW) / 2;
    const bh = Math.max(0.32, (m.mm / maxMm) * maxBarH);
    const by = chartBaseY - bh;
    const isApr = m.month === 'Apr';
    const isDec = m.month === 'Dec';
    const fillCol = isApr ? C.teal : isDec ? C.blue : '94A3B8';

    s3.addShape('rect', { x: bx, y: by, w: barW, h: bh, fill: { color: fillCol } });
    s3.addText(`${Math.round(m.mm)}`, {
      x: bx - 0.08,
      y: by - 0.24,
      w: barW + 0.16,
      h: 0.22,
      fontSize: 9.2,
      bold: isApr || isDec,
      align: 'center',
      color: isApr ? C.teal : isDec ? C.blue : C.slate,
      fontFace: 'Consolas',
    });
    s3.addText(m.month, {
      x: bx - 0.08,
      y: chartBaseY + 0.08,
      w: barW + 0.16,
      h: 0.22,
      fontSize: 10,
      bold: true,
      align: 'center',
      color: C.ink,
      fontFace: 'Calibri',
    });
    s3.addText(`${m.days}d`, {
      x: bx - 0.08,
      y: chartBaseY + 0.3,
      w: barW + 0.16,
      h: 0.2,
      fontSize: 8.6,
      align: 'center',
      color: C.muted,
      fontFace: 'Consolas',
    });
  });

  // Compact APA citation
  s3.addText(`Source: ${THESIS_INFO.climate.citation}`, {
    x: 0.6,
    y: 6.54,
    w: 12.13,
    h: 0.44,
    fontSize: 8.4,
    italic: true,
    color: C.muted,
    fontFace: 'Calibri',
  });

  // =========================================================================
  // SLIDE 4 — 5 Specific Objectives & Strict Scope
  // =========================================================================
  const s4 = pptx.addSlide();
  addChrome(s4, 3, totalSlides);

  // Left: 5 Specific Objective Tiles
  SPECIFIC_OBJECTIVES.forEach((obj, idx) => {
    const y = 1.28 + idx * 1.12;
    s4.addShape('rect', {
      x: 0.6,
      y,
      w: 7.05,
      h: 0.96,
      fill: { color: C.white },
      line: { color: C.border, width: 0.9 },
    });
    s4.addShape('rect', { x: 0.6, y, w: 0.72, h: 0.96, fill: { color: C.surface } });
    s4.addText(obj.num, {
      x: 0.6,
      y: y + 0.26,
      w: 0.72,
      h: 0.42,
      fontSize: 16,
      bold: true,
      align: 'center',
      color: C.blue,
      fontFace: 'Consolas',
    });
    s4.addText(obj.title, {
      x: 1.5,
      y: y + 0.14,
      w: 5.95,
      h: 0.3,
      fontSize: 13.5,
      bold: true,
      color: C.ink,
      fontFace: 'Calibri',
    });
    s4.addText(obj.cue, {
      x: 1.5,
      y: y + 0.5,
      w: 5.95,
      h: 0.34,
      fontSize: 10.5,
      color: C.slate,
      fontFace: 'Calibri',
    });
  });

  // Right: In Scope vs Out of Scope
  s4.addShape('rect', {
    x: 7.95,
    y: 1.28,
    w: 4.78,
    h: 2.66,
    fill: { color: C.white },
    line: { color: C.teal, width: 1.4 },
  });
  s4.addShape('rect', { x: 7.95, y: 1.28, w: 4.78, h: 0.44, fill: { color: C.teal } });
  s4.addText('✓  IN SCOPE · PROTOTYPE TARGET', {
    x: 8.18,
    y: 1.35,
    w: 4.32,
    h: 0.3,
    fontSize: 11.5,
    bold: true,
    color: C.white,
    fontFace: 'Calibri',
  });
  s4.addText(
    '• Toilet flushing & low-contact cleaning ONLY\n\n' +
      '• Physical clarity target: ≤ 5.0 NTU\n\n' +
      '• Dual 45 L tanks (90 L) · Hybrid 12V power\n\n' +
      '• Offline 16×2 LCD & 1,000 L NVS alert',
    {
      x: 8.18,
      y: 1.88,
      w: 4.35,
      h: 1.92,
      fontSize: 11.2,
      bold: true,
      color: C.slate,
      fontFace: 'Calibri',
      lineSpacingMultiple: 1.15,
    }
  );

  s4.addShape('rect', {
    x: 7.95,
    y: 4.14,
    w: 4.78,
    h: 2.6,
    fill: { color: C.amberBg },
    line: { color: C.amber, width: 1.4 },
  });
  s4.addShape('rect', { x: 7.95, y: 4.14, w: 4.78, h: 0.44, fill: { color: C.amber } });
  s4.addText('✕  OUT OF SCOPE · STRICT LIMIT', {
    x: 8.18,
    y: 4.21,
    w: 4.32,
    h: 0.3,
    fontSize: 11.5,
    bold: true,
    color: C.white,
    fontFace: 'Calibri',
  });
  s4.addText(
    '• Drinking, cooking, bathing, laundry, dishes\n\n' +
      '• UV-C sterilization or chemical dosing\n\n' +
      '• pH, TDS, or microbiological lab sensors\n\n' +
      '• Cloud / Wi-Fi remote app dependency',
    {
      x: 8.18,
      y: 4.74,
      w: 4.35,
      h: 1.88,
      fontSize: 11.2,
      bold: true,
      color: '78350F',
      fontFace: 'Calibri',
      lineSpacingMultiple: 1.15,
    }
  );

  // =========================================================================
  // SLIDE 5 — 3D Prototype Exterior & 5-Layer Anti-Seepage Defense
  // =========================================================================
  const s5 = pptx.addSlide();
  addChrome(s5, 4, totalSlides);

  // Left: Large 3D Exterior Render
  s5.addShape('rect', {
    x: 0.6,
    y: 1.28,
    w: 7.65,
    h: 5.52,
    fill: { color: C.white },
    line: { color: C.border, width: 1 },
  });
  s5.addImage({
    data: visuals.exteriorPng,
    x: 0.72,
    y: 1.4,
    w: 7.41,
    h: 4.78,
    sizing: { type: 'contain', w: 7.41, h: 4.78 },
  });
  s5.addText('1.44 m Blue Tarp (2.07 m²)  ·  Open Tank 1 Cradle  ·  Separate 50W Solar Stand', {
    x: 0.75,
    y: 6.32,
    w: 7.35,
    h: 0.32,
    fontSize: 10,
    bold: true,
    align: 'center',
    color: C.slate,
    fontFace: 'Consolas',
  });

  // Right: 5 Ultra-Crisp Anti-Seepage Layer Tiles
  s5.addText('5-Layer Anti-Seepage Defense', {
    x: 8.5,
    y: 1.28,
    w: 4.2,
    h: 0.34,
    fontSize: 13.5,
    bold: true,
    color: C.ink,
    fontFace: 'Calibri',
  });

  SHORT_ANTI_SEEPAGE.forEach((layer, idx) => {
    const y = 1.72 + idx * 1.02;
    s5.addShape('rect', {
      x: 8.5,
      y,
      w: 4.23,
      h: 0.88,
      fill: { color: C.white },
      line: { color: C.border, width: 0.9 },
    });
    s5.addShape('rect', { x: 8.5, y, w: 0.62, h: 0.88, fill: { color: idx % 2 === 0 ? C.blue : C.teal } });
    s5.addText(`L${layer.step}`, {
      x: 8.5,
      y: y + 0.24,
      w: 0.62,
      h: 0.38,
      fontSize: 11.5,
      bold: true,
      align: 'center',
      color: C.white,
      fontFace: 'Consolas',
    });
    s5.addText(layer.title, {
      x: 9.26,
      y: y + 0.12,
      w: 3.35,
      h: 0.3,
      fontSize: 12,
      bold: true,
      color: C.ink,
      fontFace: 'Calibri',
    });
    s5.addText(layer.cue, {
      x: 9.26,
      y: y + 0.45,
      w: 3.35,
      h: 0.3,
      fontSize: 10.2,
      color: C.slate,
      fontFace: 'Calibri',
    });
  });

  // =========================================================================
  // SLIDE 6 — 3D Open-Door Interior Hardware
  // =========================================================================
  const s6 = pptx.addSlide();
  addChrome(s6, 5, totalSlides);

  s6.addShape('rect', {
    x: 0.6,
    y: 1.28,
    w: 7.45,
    h: 5.52,
    fill: { color: C.white },
    line: { color: C.border, width: 1 },
  });
  s6.addImage({
    data: visuals.interiorPng,
    x: 0.72,
    y: 1.4,
    w: 7.21,
    h: 5.28,
    sizing: { type: 'contain', w: 7.21, h: 5.28 },
  });

  const interiorZones = [
    {
      zone: 'Dual 45L Barrels',
      ref: 'Fig. 19',
      detail: 'Top-Left gravity raw intake · Bottom-Left ≤ 5.0 NTU tap',
    },
    {
      zone: '2-Left + Pump + 2-Right',
      ref: 'Figs. 1–7',
      detail: 'Pleated & 5 µm PP → SEAFLO 12V → CTO & 0.01 µm UF',
    },
    {
      zone: 'IP65 Control Core',
      ref: 'Figs. 5, 10–17',
      detail: 'ESP32 · 16×2 LCD · 2-Ch relays · 3× LM2596 bucks · fuses',
    },
    {
      zone: 'Raised ⚡ Hybrid Bay',
      ref: 'Figs. 8–9b',
      detail: 'Motolite 12V 12Ah · 12V SCC · ZJW 12V 10A AC brick',
    },
  ];
  interiorZones.forEach((z, idx) => {
    const y = 1.28 + idx * 1.41;
    s6.addShape('rect', {
      x: 8.3,
      y,
      w: 4.43,
      h: 1.26,
      fill: { color: C.white },
      line: { color: C.border, width: 0.9 },
    });
    s6.addText(z.zone, {
      x: 8.52,
      y: y + 0.16,
      w: 2.9,
      h: 0.3,
      fontSize: 13,
      bold: true,
      color: C.ink,
      fontFace: 'Calibri',
    });
    s6.addText(z.ref, {
      x: 11.4,
      y: y + 0.18,
      w: 1.12,
      h: 0.26,
      fontSize: 9.6,
      bold: true,
      align: 'right',
      color: C.blue,
      fontFace: 'Consolas',
    });
    s6.addText(z.detail, {
      x: 8.52,
      y: y + 0.56,
      w: 4.0,
      h: 0.56,
      fontSize: 10.6,
      color: C.slate,
      fontFace: 'Calibri',
      lineSpacingMultiple: 1.25,
    });
  });

  // =========================================================================
  // SLIDE 7 — 3D Exploded Cutaway & 7-Node Flow Strip
  // =========================================================================
  const s7 = pptx.addSlide();
  addChrome(s7, 6, totalSlides);

  s7.addShape('rect', {
    x: 0.6,
    y: 1.26,
    w: 12.13,
    h: 3.92,
    fill: { color: C.white },
    line: { color: C.border, width: 1 },
  });
  s7.addImage({
    data: visuals.explodedPng,
    x: 0.78,
    y: 1.36,
    w: 11.77,
    h: 3.72,
    sizing: { type: 'contain', w: 11.77, h: 3.72 },
  });

  const flowNodes = [
    { k: 'T1', n: '45L Raw', s: 'Blue Catcher', c: C.blue },
    { k: 'S1', n: 'Pleated', s: 'Coarse Mesh', c: C.darkCard },
    { k: 'S2', n: '5 µm PP', s: 'Pre-Filter', c: C.darkCard },
    { k: 'S3', n: 'SEAFLO', s: '12V Pump', c: 'D97706' },
    { k: 'S4', n: 'CTO Block', s: 'Odor/Color', c: C.darkCard },
    { k: 'S5', n: '0.01 µm UF', s: 'Polishing', c: C.blue },
    { k: 'T2', n: '45L Clean', s: '≤ 5.0 NTU', c: C.teal },
  ];
  flowNodes.forEach((st, idx) => {
    const x = 0.6 + idx * 1.755;
    s7.addShape('rect', {
      x,
      y: 5.38,
      w: 1.6,
      h: 1.44,
      fill: { color: C.white },
      line: { color: C.border, width: 1 },
    });
    s7.addShape('rect', { x, y: 5.38, w: 1.6, h: 0.36, fill: { color: st.c } });
    s7.addText(st.k, {
      x,
      y: 5.42,
      w: 1.6,
      h: 0.28,
      fontSize: 11,
      bold: true,
      align: 'center',
      color: C.white,
      fontFace: 'Consolas',
    });
    s7.addText(st.n, {
      x: x + 0.06,
      y: 5.84,
      w: 1.48,
      h: 0.34,
      fontSize: 11.5,
      bold: true,
      align: 'center',
      color: C.ink,
      fontFace: 'Calibri',
    });
    s7.addText(st.s, {
      x: x + 0.06,
      y: 6.24,
      w: 1.48,
      h: 0.36,
      fontSize: 9.5,
      align: 'center',
      color: C.muted,
      fontFace: 'Calibri',
    });
  });

  // =========================================================================
  // SLIDE 8 — Full-Stage 2D Engineering Fabrication Blueprint (Scale 1:10)
  // =========================================================================
  const s8 = pptx.addSlide();
  addChrome(s8, 7, totalSlides);

  s8.addShape('rect', {
    x: 0.6,
    y: 1.22,
    w: 12.13,
    h: 5.34,
    fill: { color: C.white },
    line: { color: C.ink, width: 1.2 },
  });
  s8.addImage({
    data: visuals.blueprintPng,
    x: 0.72,
    y: 1.3,
    w: 11.89,
    h: 5.18,
    sizing: { type: 'contain', w: 11.89, h: 5.18 },
  });
  s8.addText(
    'Tower: 960 × 580 × 2,520 mm   ·   Blue Tarp: 1,440 × 1,440 mm (2.07 m²)   ·   Solar Stand: 720 × 560 mm   ·   10° Pitched Shed Roof',
    {
      x: 0.6,
      y: 6.66,
      w: 12.13,
      h: 0.3,
      fontSize: 9.8,
      bold: true,
      align: 'center',
      color: C.slate,
      fontFace: 'Consolas',
    }
  );

  // =========================================================================
  // SLIDE 9 — Smart ESP32 Decision Flowcharts & Live Connected LCD
  // =========================================================================
  const s9 = pptx.addSlide();
  addChrome(s9, 8, totalSlides);

  // Loop 1 Card: Clarity Guard Flowchart
  s9.addShape('rect', {
    x: 0.6,
    y: 1.28,
    w: 7.25,
    h: 2.38,
    fill: { color: C.white },
    line: { color: C.border, width: 0.9 },
  });
  s9.addText('LOOP 1 · CLARITY GUARD (FAIL-SAFE N/C VALVE)', {
    x: 0.85,
    y: 1.44,
    w: 6.7,
    h: 0.28,
    fontSize: 10.5,
    bold: true,
    color: C.blue,
    fontFace: 'Consolas',
  });

  // Flowchart boxes for Loop 1
  s9.addShape('rect', {
    x: 0.85,
    y: 2.02,
    w: 1.68,
    h: 0.96,
    fill: { color: C.surface },
    line: { color: C.border, width: 1 },
  });
  s9.addText('Optical\nTurbidity Probe', {
    x: 0.88,
    y: 2.16,
    w: 1.62,
    h: 0.68,
    fontSize: 10.5,
    bold: true,
    align: 'center',
    color: C.ink,
    fontFace: 'Calibri',
  });

  s9.addText('→', { x: 2.55, y: 2.26, w: 0.36, h: 0.44, fontSize: 18, bold: true, align: 'center', color: C.muted });

  s9.addShape('rect', {
    x: 2.93,
    y: 2.02,
    w: 1.56,
    h: 0.96,
    fill: { color: C.skySoft },
    line: { color: C.blue, width: 1.2 },
  });
  s9.addText('ESP32 Avg\n≤ 5.0 NTU?', {
    x: 2.96,
    y: 2.16,
    w: 1.5,
    h: 0.68,
    fontSize: 10.5,
    bold: true,
    align: 'center',
    color: C.ink,
    fontFace: 'Consolas',
  });

  s9.addText('→', { x: 4.51, y: 2.26, w: 0.36, h: 0.44, fontSize: 18, bold: true, align: 'center', color: C.muted });

  s9.addShape('rect', {
    x: 4.9,
    y: 1.86,
    w: 2.7,
    h: 0.64,
    fill: { color: C.tealSoft },
    line: { color: C.teal, width: 1.1 },
  });
  s9.addText('YES → Open Valve → Tank 2', {
    x: 5.0,
    y: 2.02,
    w: 2.5,
    h: 0.32,
    fontSize: 10.2,
    bold: true,
    color: C.teal,
    fontFace: 'Calibri',
  });

  s9.addShape('rect', {
    x: 4.9,
    y: 2.66,
    w: 2.7,
    h: 0.64,
    fill: { color: C.redBg },
    line: { color: C.red, width: 1.1 },
  });
  s9.addText('NO / FAULT → Close + Alert', {
    x: 5.0,
    y: 2.82,
    w: 2.5,
    h: 0.32,
    fontSize: 10.2,
    bold: true,
    color: C.red,
    fontFace: 'Calibri',
  });

  // Loop 2 Card: 1,000 L Maintenance Flowchart
  s9.addShape('rect', {
    x: 0.6,
    y: 3.86,
    w: 7.25,
    h: 1.98,
    fill: { color: C.white },
    line: { color: C.border, width: 0.9 },
  });
  s9.addText('LOOP 2 · FILTER LIFETIME TRACKER (NVS FLASH)', {
    x: 0.85,
    y: 4.02,
    w: 6.7,
    h: 0.28,
    fontSize: 10.5,
    bold: true,
    color: C.teal,
    fontFace: 'Consolas',
  });

  s9.addShape('rect', {
    x: 0.85,
    y: 4.52,
    w: 1.76,
    h: 0.92,
    fill: { color: C.surface },
    line: { color: C.border, width: 1 },
  });
  s9.addText('YF-S201\nFlow Pulses', {
    x: 0.88,
    y: 4.66,
    w: 1.7,
    h: 0.64,
    fontSize: 10.5,
    bold: true,
    align: 'center',
    color: C.ink,
    fontFace: 'Calibri',
  });

  s9.addText('→', { x: 2.65, y: 4.74, w: 0.36, h: 0.44, fontSize: 18, bold: true, align: 'center', color: C.muted });

  s9.addShape('rect', {
    x: 3.05,
    y: 4.52,
    w: 1.76,
    h: 0.92,
    fill: { color: C.surface },
    line: { color: C.border, width: 1 },
  });
  s9.addText('ESP32 NVS\nΣ(Q·Δt) Saved', {
    x: 3.08,
    y: 4.66,
    w: 1.7,
    h: 0.64,
    fontSize: 10.2,
    bold: true,
    align: 'center',
    color: C.ink,
    fontFace: 'Consolas',
  });

  s9.addText('→', { x: 4.85, y: 4.74, w: 0.36, h: 0.44, fontSize: 18, bold: true, align: 'center', color: C.muted });

  s9.addShape('rect', {
    x: 5.25,
    y: 4.52,
    w: 2.35,
    h: 0.92,
    fill: { color: C.amberBg },
    line: { color: C.amber, width: 1.1 },
  });
  s9.addText('1,000 L Reached\nReplace Alert', {
    x: 5.3,
    y: 4.66,
    w: 2.25,
    h: 0.64,
    fontSize: 10.5,
    bold: true,
    align: 'center',
    color: '78350F',
    fontFace: 'Calibri',
  });

  // Hybrid 12V Power Summary Strip
  s9.addShape('rect', {
    x: 0.6,
    y: 6.04,
    w: 7.25,
    h: 0.76,
    fill: { color: C.white },
    line: { color: C.border, width: 0.9 },
  });
  s9.addText('Hybrid 12V Supply', {
    x: 0.85,
    y: 6.22,
    w: 2.1,
    h: 0.34,
    fontSize: 11.2,
    bold: true,
    color: C.ink,
    fontFace: 'Calibri',
  });
  s9.addText('50W Solar · Motolite 12Ah · ZJW 10A AC · 3× LM2596', {
    x: 2.95,
    y: 6.24,
    w: 4.68,
    h: 0.32,
    fontSize: 10,
    align: 'right',
    color: C.slate,
    fontFace: 'Consolas',
  });

  // Right: Connected Live 16×2 LCD Panel
  const snapNtu = liveSim ? liveSim.turbidityNtu.toFixed(1) : '1.8';
  const snapRem = liveSim ? Math.max(0, Math.round(1000 - liveSim.totalLiters)) : 842;
  const snapBat = liveSim ? `${Math.round(liveSim.batteryPct)}%` : '88%';
  const snapMode = liveSim ? liveSim.powerMode.toUpperCase() : 'SOLAR';
  const isAlert = !!liveSim && liveSim.turbidityNtu > 5.0;

  s9.addShape('rect', {
    x: 8.1,
    y: 1.28,
    w: 4.63,
    h: 5.52,
    fill: { color: C.ink },
    line: { color: C.blue, width: 1.5 },
  });
  s9.addText('LIVE 16×2 LCD (100% OFFLINE)', {
    x: 8.36,
    y: 1.54,
    w: 4.1,
    h: 0.28,
    fontSize: 10.5,
    bold: true,
    color: C.sky,
    fontFace: 'Consolas',
  });

  s9.addShape('rect', {
    x: 8.36,
    y: 2.0,
    w: 4.1,
    h: 1.22,
    fill: { color: isAlert ? '991B1B' : '0B4FA3' },
    line: { color: C.subtle, width: 1.8 },
  });
  s9.addText(
    `NTU:${snapNtu}  Q:${liveSim?.filtrationActive && !isAlert ? '2.4' : '0.0'}L\nREM:${snapRem}L  ${isAlert ? 'SHUT' : 'SAFE'}`,
    {
      x: 8.5,
      y: 2.18,
      w: 3.82,
      h: 0.88,
      fontSize: 16,
      bold: true,
      fontFace: 'Consolas',
      color: C.white,
    }
  );

  s9.addText(
    `N/C Solenoid:     ${isAlert ? 'CLOSED (CUTOFF)' : 'OPEN (SAFE)'}\n` +
      `Power Rail:       ${snapMode}\n` +
      `Motolite 12Ah:    ${snapBat}\n` +
      `Optical Clarity:  ${snapNtu} NTU (Max 5.0)\n` +
      `Filter Remaining: ${snapRem} / 1,000 L`,
    {
      x: 8.36,
      y: 3.6,
      w: 4.12,
      h: 2.8,
      fontSize: 11.2,
      fontFace: 'Consolas',
      color: 'E2E8F0',
      lineSpacingMultiple: 1.65,
    }
  );

  // =========================================================================
  // SLIDE 10 — Prototype Evaluation Plan (Page 16)
  // =========================================================================
  const s10 = pptx.addSlide();
  addChrome(s10, 9, totalSlides);

  EVALUATION_METRICS.forEach((ev, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 0.6 + col * 6.2;
    const y = 1.32 + row * 2.8;

    s10.addShape('rect', {
      x,
      y,
      w: 5.93,
      h: 2.54,
      fill: { color: C.white },
      line: { color: C.border, width: 0.9 },
    });
    s10.addShape('rect', {
      x,
      y,
      w: 5.93,
      h: 0.08,
      fill: { color: idx % 2 === 0 ? C.blue : C.teal },
    });

    s10.addText(`TEST 0${idx + 1}`, {
      x: x + 0.24,
      y: y + 0.24,
      w: 1.2,
      h: 0.26,
      fontSize: 10.5,
      bold: true,
      color: C.blue,
      fontFace: 'Consolas',
    });
    s10.addText(ev.area, {
      x: x + 1.5,
      y: y + 0.22,
      w: 4.18,
      h: 0.3,
      fontSize: 13.5,
      bold: true,
      align: 'right',
      color: C.ink,
      fontFace: 'Calibri',
    });

    s10.addShape('rect', {
      x: x + 0.24,
      y: y + 0.68,
      w: 5.45,
      h: 0.62,
      fill: { color: C.surface },
      line: { color: C.border, width: 0.8 },
    });
    s10.addText(ev.metric, {
      x: x + 0.38,
      y: y + 0.8,
      w: 5.18,
      h: 0.38,
      fontSize: 14,
      bold: true,
      color: C.ink,
      fontFace: 'Consolas',
    });

    s10.addText(ev.method, {
      x: x + 0.24,
      y: y + 1.48,
      w: 5.45,
      h: 0.86,
      fontSize: 11.2,
      color: C.slate,
      fontFace: 'Calibri',
      lineSpacingMultiple: 1.32,
    });
  });

  // =========================================================================
  // SLIDE 11 — Budget Breakdown (4 Category Bars) & 8-Month Roadmap
  // =========================================================================
  const s11 = pptx.addSlide();
  addChrome(s11, 10, totalSlides);

  // Hero Budget Banner
  s11.addShape('rect', {
    x: 0.6,
    y: 1.24,
    w: 12.13,
    h: 0.86,
    fill: { color: C.ink },
  });
  s11.addText('20-ITEM PROTOTYPE SUBTOTAL (PAGES 28–29)', {
    x: 0.88,
    y: 1.46,
    w: 6.2,
    h: 0.38,
    fontSize: 11.5,
    bold: true,
    color: 'CBD5E1',
    fontFace: 'Consolas',
  });
  s11.addText(`₱${sumMin.toLocaleString()} – ₱${sumMax.toLocaleString()}`, {
    x: 7.2,
    y: 1.38,
    w: 5.25,
    h: 0.56,
    fontSize: 22,
    bold: true,
    align: 'right',
    color: C.sky,
    fontFace: 'Consolas',
  });

  // 4 Clean Category Cost Bars (2×2 grid)
  budgetCats.forEach((cat, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 0.6 + col * 6.2;
    const y = 2.3 + row * 1.18;

    s11.addShape('rect', {
      x,
      y,
      w: 5.93,
      h: 1.02,
      fill: { color: C.white },
      line: { color: C.border, width: 0.9 },
    });
    s11.addText(`${cat.shortLabel} (${cat.count} items)`, {
      x: x + 0.2,
      y: y + 0.14,
      w: 3.45,
      h: 0.28,
      fontSize: 11.5,
      bold: true,
      color: C.ink,
      fontFace: 'Calibri',
    });
    s11.addText(`₱${cat.minPhp.toLocaleString()}–₱${cat.maxPhp.toLocaleString()}`, {
      x: x + 3.65,
      y: y + 0.14,
      w: 2.08,
      h: 0.28,
      fontSize: 11.5,
      bold: true,
      align: 'right',
      color: C.slate,
      fontFace: 'Consolas',
    });

    s11.addShape('rect', { x: x + 0.2, y: y + 0.56, w: 5.53, h: 0.2, fill: { color: 'E2E8F0' } });
    s11.addShape('rect', {
      x: x + 0.2,
      y: y + 0.56,
      w: 5.53 * (cat.maxPhp / maxCatMax),
      h: 0.2,
      fill: { color: cat.colorHex },
    });
  });

  // Compact 8-Month Horizontal Timeline (Bottom Section)
  s11.addText('8-Month Build & Validation Roadmap', {
    x: 0.6,
    y: 4.82,
    w: 8.0,
    h: 0.32,
    fontSize: 13,
    bold: true,
    color: C.ink,
    fontFace: 'Calibri',
  });

  SHORT_ROADMAP.forEach((step, idx) => {
    const x = 0.6 + idx * 1.535;
    const w = 1.42;
    const y = 5.24;
    s11.addShape('rect', {
      x,
      y,
      w,
      h: 1.52,
      fill: { color: C.white },
      line: { color: C.border, width: 0.9 },
    });
    s11.addShape('rect', {
      x,
      y,
      w,
      h: 0.38,
      fill: { color: idx < 4 ? C.blue : C.teal },
    });
    s11.addText(step.m, {
      x,
      y: y + 0.05,
      w,
      h: 0.28,
      fontSize: 10.5,
      bold: true,
      align: 'center',
      color: C.white,
      fontFace: 'Consolas',
    });
    s11.addText(step.label, {
      x: x + 0.06,
      y: y + 0.5,
      w: w - 0.12,
      h: 0.32,
      fontSize: 11,
      bold: true,
      align: 'center',
      color: C.ink,
      fontFace: 'Calibri',
    });
    s11.addText(step.sub, {
      x: x + 0.06,
      y: y + 0.88,
      w: w - 0.12,
      h: 0.52,
      fontSize: 9.2,
      align: 'center',
      color: C.muted,
      fontFace: 'Calibri',
    });
  });

  // =========================================================================
  // SLIDE 12 — Research Team, Panel & Key Standards
  // =========================================================================
  const s12 = pptx.addSlide();
  addChrome(s12, 11, totalSlides);

  const focusTags = [
    'Catchment · Tanks · 4-Stage Rack · Seals',
    '50W PV · 12V SCC · Motolite · ZJW AC',
    'ESP32 C++ · 5.0 NTU Cutoff · NVS · LCD',
    'Survey · EPA 180.1 Trials · Manuscript',
  ];

  THESIS_INFO.team.forEach((member, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 0.6 + col * 6.2;
    const y = 1.34 + row * 1.62;

    s12.addShape('rect', {
      x,
      y,
      w: 5.93,
      h: 1.42,
      fill: { color: C.white },
      line: { color: C.border, width: 0.9 },
    });
    s12.addText(member.name, {
      x: x + 0.24,
      y: y + 0.18,
      w: 5.45,
      h: 0.34,
      fontSize: 14.5,
      bold: true,
      color: C.ink,
      fontFace: 'Calibri',
    });
    s12.addText(member.role, {
      x: x + 0.24,
      y: y + 0.54,
      w: 5.45,
      h: 0.26,
      fontSize: 10.5,
      bold: true,
      color: C.blue,
      fontFace: 'Calibri',
    });
    s12.addText(focusTags[idx], {
      x: x + 0.24,
      y: y + 0.9,
      w: 5.45,
      h: 0.3,
      fontSize: 10,
      color: C.muted,
      fontFace: 'Consolas',
    });
  });

  // Adviser & Panel Dark Closing Banner
  s12.addShape('rect', { x: 0.6, y: 4.78, w: 12.13, h: 1.56, fill: { color: C.ink } });
  s12.addText('Thank You — Open for Panel Questions & Live 3D Demo', {
    x: 0.9,
    y: 4.94,
    w: 11.53,
    h: 0.4,
    fontSize: 16,
    bold: true,
    align: 'center',
    color: C.white,
    fontFace: 'Calibri',
  });
  s12.addText(
    `Adviser: ${THESIS_INFO.adviser}   ·   Program Head: ${THESIS_INFO.coordinator}\n` +
      `Panelists: ${THESIS_INFO.panelists.join('  |  ')}`,
    {
      x: 0.9,
      y: 5.44,
      w: 11.53,
      h: 0.72,
      fontSize: 11,
      align: 'center',
      color: 'CBD5E1',
      fontFace: 'Calibri',
      lineSpacingMultiple: 1.38,
    }
  );

  // Compact Standards Strip
  s12.addText(
    'RA 6716 (1989)   ·   PAGASA (1991–2020)   ·   DOH AO 2017-0010   ·   WHO (2017)   ·   EPA Method 180.1   ·   CDC (2026)',
    {
      x: 0.6,
      y: 6.52,
      w: 12.13,
      h: 0.34,
      fontSize: 9.8,
      bold: true,
      align: 'center',
      color: C.muted,
      fontFace: 'Consolas',
    }
  );

  await pptx.writeFile({ fileName: 'STI-Legazpi-Rainwater-NonPotable-Defense.pptx' });
}
