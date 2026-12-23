import type { AppState, DailyReport, PayItem, ReportLine, Weather } from '../types';

export const PROJECT_NAME = 'Summerland Farms - Phase 1 (Demo)';
export const STORAGE_KEY = 'siteledger.summerland-demo.v1';

export const SAMPLE_RATES = {
  operatorHourly: 30,
  laborerHourly: 20,
  excavatorRunHourly: 80,
  excavatorIdleHourly: 60,
  dozerRunHourly: 70,
  dozerIdleHourly: 50,
} as const;

export const PAY_ITEMS: PayItem[] = [
  { id: 'rcp-18', name: '18" RCP, Class 3', unit: 'LF', bidQty: 642, bidUnitPrice: 49.5, materialRate: 20 },
  { id: 'rcp-24', name: '24" RCP, Class 3', unit: 'LF', bidQty: 113, bidUnitPrice: 65.8, materialRate: 30 },
  { id: 'weir-inlet', name: 'Weir inlet', unit: 'EACH', bidQty: 12, bidUnitPrice: 7800, materialRate: 3500 },
  { id: 'junction-box', name: 'Drainage junction box', unit: 'EACH', bidQty: 6, bidUnitPrice: 7200, materialRate: 3200 },
  { id: 'water-line', name: '8" C900 water line', unit: 'LF', bidQty: 11200, bidUnitPrice: 49, materialRate: 18 },
  { id: 'water-service', name: 'Water service', unit: 'EACH', bidQty: 133, bidUnitPrice: 1250, materialRate: 500 },
];

export const PAY_ITEM_BY_ID = new Map(PAY_ITEMS.map((item) => [item.id, item]));

export const WEATHER_OPTIONS: { value: Weather; icon: 'sun' | 'cloud' | 'rain' | 'storm' }[] = [
  { value: 'Sunny', icon: 'sun' },
  { value: 'Cloudy', icon: 'cloud' },
  { value: 'Rain', icon: 'rain' },
  { value: 'Storms', icon: 'storm' },
];

type LineSeed = Partial<Omit<ReportLine, 'payItemId'>> & { payItemId: string };

function seedLine(values: LineSeed): ReportLine {
  return {
    installedQty: 0,
    operatorHours: 0,
    laborerHours: 0,
    excavatorRunHours: 0,
    excavatorIdleHours: 0,
    dozerRunHours: 0,
    dozerIdleHours: 0,
    materialQty: 0,
    ...values,
  };
}

export function createSeedReports(): DailyReport[] {
  return [
    {
      id: 'seed-001',
      date: '2026-12-18',
      weather: 'Cloudy',
      rainInches: 0,
      notes: 'Installed lower water main and set 14 service taps. Road crossing complete. Inspection passed.',
      submittedAt: '2026-12-18T16:40:00',
      source: 'seed',
      lines: [
        seedLine({
          payItemId: 'water-line',
          installedQty: 1200,
          operatorHours: 40,
          laborerHours: 80,
          excavatorRunHours: 24,
          excavatorIdleHours: 4,
          materialQty: 1200,
        }),
        seedLine({
          payItemId: 'water-service',
          installedQty: 14,
          operatorHours: 8,
          laborerHours: 16,
          materialQty: 14,
        }),
      ],
    },
    {
      id: 'seed-002',
      date: '2026-12-19',
      weather: 'Rain',
      rainInches: 0.4,
      notes: 'Set weir inlet and junction box in the morning. 24-inch RCP crew hit a saturated trench; excavator idled during pump setup.',
      submittedAt: '2026-12-19T17:05:00',
      source: 'seed',
      lines: [
        seedLine({
          payItemId: 'rcp-24',
          installedQty: 35,
          operatorHours: 10,
          laborerHours: 22,
          excavatorRunHours: 8,
          excavatorIdleHours: 5,
          materialQty: 35,
        }),
        seedLine({
          payItemId: 'weir-inlet',
          installedQty: 1,
          operatorHours: 6,
          laborerHours: 12,
          excavatorRunHours: 5,
          excavatorIdleHours: 2,
          materialQty: 1,
        }),
        seedLine({
          payItemId: 'junction-box',
          installedQty: 1,
          operatorHours: 5,
          laborerHours: 10,
          excavatorRunHours: 6,
          excavatorIdleHours: 1,
          materialQty: 1,
        }),
      ],
    },
  ];
}

export function createSeedState(): AppState {
  return { version: 1, reports: createSeedReports(), alerts: [] };
}

export function createEmptyState(): AppState {
  return { version: 1, reports: [], alerts: [] };
}

export function alertMessage(): string {
  return `Daily report submitted for ${PROJECT_NAME}`;
}
