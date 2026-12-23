export type PayItemUnit = 'LF' | 'EACH';

export type PayItem = {
  id: string;
  name: string;
  unit: PayItemUnit;
  bidQty: number;
  bidUnitPrice: number;
  materialRate: number;
};

export type ReportLine = {
  payItemId: string;
  installedQty: number;
  operatorHours: number;
  laborerHours: number;
  excavatorRunHours: number;
  excavatorIdleHours: number;
  dozerRunHours: number;
  dozerIdleHours: number;
  materialQty: number;
};

export type Weather = 'Sunny' | 'Cloudy' | 'Rain' | 'Storms';

export type DailyReport = {
  id: string;
  date: string;
  weather: Weather;
  rainInches: number;
  notes: string;
  lines: ReportLine[];
  submittedAt: string;
  source: 'seed' | 'user';
};

export type AlertAudience = 'Project Manager' | 'Field Manager';

export type AppAlert = {
  id: string;
  audience: AlertAudience;
  reportId: string;
  message: string;
  createdAt: string;
  read: boolean;
};

export type AppState = {
  version: 1;
  reports: DailyReport[];
  alerts: AppAlert[];
};

export type ReportInput = {
  date: string;
  weather: Weather;
  rainInches: number;
  notes: string;
  lines: ReportLine[];
};

export type LineDraft = {
  payItemId: string;
  installedQty: string;
  operatorHours: string;
  laborerHours: string;
  excavatorRunHours: string;
  excavatorIdleHours: string;
  dozerRunHours: string;
  dozerIdleHours: string;
  materialQty: string;
};
