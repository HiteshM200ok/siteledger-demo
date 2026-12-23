import { PAY_ITEM_BY_ID, PAY_ITEMS, SAMPLE_RATES } from '../data/demo';
import type {
  DailyReport,
  LineDraft,
  PayItem,
  PayItemUnit,
  ReportLine,
} from '../types';

export type LineCost = {
  operatorCost: number;
  laborerCost: number;
  laborCost: number;
  excavatorRunCost: number;
  excavatorIdleCost: number;
  dozerRunCost: number;
  dozerIdleCost: number;
  equipmentCost: number;
  materialCost: number;
  actualCost: number;
  earnedValue: number;
  margin: number;
  marginPct: number | null;
};

export type ItemSummary = {
  item: PayItem;
  bidValue: number;
  installedQty: number;
  percentComplete: number;
  earnedValue: number;
  actualCost: number;
  margin: number;
  marginPct: number | null;
  isLoss: boolean;
};

export type UnitTotals = Record<PayItemUnit, number>;

export type ProjectTotals = {
  bidValue: number;
  earnedValue: number;
  actualCost: number;
  margin: number;
  marginPct: number | null;
  percentComplete: number;
  isLoss: boolean;
  bidQtyByUnit: UnitTotals;
  installedQtyByUnit: UnitTotals;
};

export type CostSummary = {
  items: ItemSummary[];
  totals: ProjectTotals;
  lossCount: number;
};

export type LineBreakdown = {
  item: PayItem;
  line: ReportLine;
  cost: LineCost;
};

export type ReportBreakdown = {
  lines: LineBreakdown[];
  earnedValue: number;
  actualCost: number;
  laborCost: number;
  equipmentCost: number;
  materialCost: number;
  margin: number;
  marginPct: number | null;
  isLoss: boolean;
};

const moneyWhole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});
const moneyCents = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const qtyFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

const longDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
const dateTime = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function safeNumber(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function parseInputNumber(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function formatNumberInput(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = round2(Math.max(0, value));
  return Number(rounded.toFixed(2)).toString();
}

export function draftToLine(draft: LineDraft): ReportLine {
  return {
    payItemId: draft.payItemId,
    installedQty: parseInputNumber(draft.installedQty),
    operatorHours: parseInputNumber(draft.operatorHours),
    laborerHours: parseInputNumber(draft.laborerHours),
    excavatorRunHours: parseInputNumber(draft.excavatorRunHours),
    excavatorIdleHours: parseInputNumber(draft.excavatorIdleHours),
    dozerRunHours: parseInputNumber(draft.dozerRunHours),
    dozerIdleHours: parseInputNumber(draft.dozerIdleHours),
    materialQty: parseInputNumber(draft.materialQty),
  };
}

export function marginPercent(earnedValue: number, actualCost: number): number | null {
  if (earnedValue === 0) return actualCost === 0 ? 0 : null;
  return ((earnedValue - actualCost) / earnedValue) * 100;
}

export function isLossValue(margin: number): boolean {
  return Math.round(safeNumber(margin) * 100) < 0;
}

export function calculateLine(item: PayItem, line: ReportLine): LineCost {
  const operatorCost = line.operatorHours * SAMPLE_RATES.operatorHourly;
  const laborerCost = line.laborerHours * SAMPLE_RATES.laborerHourly;
  const laborCost = operatorCost + laborerCost;

  const excavatorRunCost = line.excavatorRunHours * SAMPLE_RATES.excavatorRunHourly;
  const excavatorIdleCost = line.excavatorIdleHours * SAMPLE_RATES.excavatorIdleHourly;
  const dozerRunCost = line.dozerRunHours * SAMPLE_RATES.dozerRunHourly;
  const dozerIdleCost = line.dozerIdleHours * SAMPLE_RATES.dozerIdleHourly;
  const equipmentCost = excavatorRunCost + excavatorIdleCost + dozerRunCost + dozerIdleCost;

  const materialCost = line.materialQty * item.materialRate;
  const actualCost = laborCost + equipmentCost + materialCost;
  const earnedValue = line.installedQty * item.bidUnitPrice;
  const margin = earnedValue - actualCost;

  return {
    operatorCost,
    laborerCost,
    laborCost,
    excavatorRunCost,
    excavatorIdleCost,
    dozerRunCost,
    dozerIdleCost,
    equipmentCost,
    materialCost,
    actualCost,
    earnedValue,
    margin,
    marginPct: marginPercent(earnedValue, actualCost),
  };
}

export function summarizeReport(report: DailyReport): ReportBreakdown {
  const lines: LineBreakdown[] = [];
  let earnedValue = 0;
  let actualCost = 0;
  let laborCost = 0;
  let equipmentCost = 0;
  let materialCost = 0;

  for (const line of report.lines) {
    const item = PAY_ITEM_BY_ID.get(line.payItemId);
    if (!item) continue;
    const cost = calculateLine(item, line);
    lines.push({ item, line, cost });
    earnedValue += cost.earnedValue;
    actualCost += cost.actualCost;
    laborCost += cost.laborCost;
    equipmentCost += cost.equipmentCost;
    materialCost += cost.materialCost;
  }

  const margin = earnedValue - actualCost;
  return {
    lines,
    earnedValue,
    actualCost,
    laborCost,
    equipmentCost,
    materialCost,
    margin,
    marginPct: marginPercent(earnedValue, actualCost),
    isLoss: isLossValue(margin),
  };
}

export function summarizeCosts(reports: DailyReport[]): CostSummary {
  const installedById = new Map<string, number>();
  const costById = new Map<string, number>();
  const earnedById = new Map<string, number>();

  for (const report of reports) {
    for (const line of report.lines) {
      const item = PAY_ITEM_BY_ID.get(line.payItemId);
      if (!item) continue;
      const cost = calculateLine(item, line);
      installedById.set(item.id, (installedById.get(item.id) ?? 0) + line.installedQty);
      costById.set(item.id, (costById.get(item.id) ?? 0) + cost.actualCost);
      earnedById.set(item.id, (earnedById.get(item.id) ?? 0) + cost.earnedValue);
    }
  }

  const items: ItemSummary[] = PAY_ITEMS.map((item) => {
    const installedQty = installedById.get(item.id) ?? 0;
    const earnedValue = earnedById.get(item.id) ?? 0;
    const actualCost = costById.get(item.id) ?? 0;
    const margin = earnedValue - actualCost;
    const bidValue = item.bidQty * item.bidUnitPrice;
    return {
      item,
      bidValue,
      installedQty,
      percentComplete: item.bidQty > 0 ? (installedQty / item.bidQty) * 100 : 0,
      earnedValue,
      actualCost,
      margin,
      marginPct: marginPercent(earnedValue, actualCost),
      isLoss: isLossValue(margin),
    };
  });

  const bidQtyByUnit: UnitTotals = { LF: 0, EACH: 0 };
  const installedQtyByUnit: UnitTotals = { LF: 0, EACH: 0 };
  let bidValue = 0;
  let earnedValue = 0;
  let actualCost = 0;

  for (const summary of items) {
    bidValue += summary.item.bidQty * summary.item.bidUnitPrice;
    bidQtyByUnit[summary.item.unit] += summary.item.bidQty;
    installedQtyByUnit[summary.item.unit] += summary.installedQty;
    earnedValue += summary.earnedValue;
    actualCost += summary.actualCost;
  }

  const margin = earnedValue - actualCost;
  const totals: ProjectTotals = {
    bidValue,
    earnedValue,
    actualCost,
    margin,
    marginPct: marginPercent(earnedValue, actualCost),
    percentComplete: bidValue > 0 ? (earnedValue / bidValue) * 100 : 0,
    isLoss: isLossValue(margin),
    bidQtyByUnit,
    installedQtyByUnit,
  };

  return {
    items,
    totals,
    lossCount: items.filter((summary) => summary.isLoss).length,
  };
}

export function formatCurrency(value: number): string {
  const safe = round2(safeNumber(value));
  if (safe === 0) return moneyWhole.format(0);
  if (Math.abs(safe - Math.round(safe)) < 0.005) return moneyWhole.format(Math.round(safe));
  return moneyCents.format(safe);
}

export function formatPercent(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return `${value.toFixed(1)}%`;
}

export function formatQuantity(value: number): string {
  return qtyFormat.format(safeNumber(value));
}

export function formatUnitQty(value: number, unit: string): string {
  return `${formatQuantity(value)} ${unit}`;
}

export function parseISODate(date: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return new Date(date);
  return new Date(year, month - 1, day, 12, 0, 0);
}

export function formatReportDate(date: string): string {
  const parsed = parseISODate(date);
  return Number.isNaN(parsed.getTime()) ? date : longDate.format(parsed);
}

export function formatShortDate(date: string): string {
  const parsed = parseISODate(date);
  return Number.isNaN(parsed.getTime()) ? date : shortDate.format(parsed);
}

export function formatSubmittedAt(iso: string): string {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? '—' : dateTime.format(parsed);
}

export function formatWeather(weather: string, rainInches: number): string {
  const rain = safeNumber(rainInches);
  const rainText = rain > 0 ? `${formatQuantity(rain)} in rain` : 'no rain';
  return `${weather} · ${rainText}`;
}

export function todayLocalISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function sortedReports(reports: DailyReport[]): DailyReport[] {
  return [...reports].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.submittedAt < b.submittedAt ? 1 : a.submittedAt > b.submittedAt ? -1 : 0;
  });
}

export { PAY_ITEMS, PAY_ITEM_BY_ID };
