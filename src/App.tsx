import { useEffect, useState } from 'react';
import { Icon, type IconName } from './components/Icon';
import {
  PROJECT_NAME,
  alertMessage,
  createEmptyState,
  createSeedState,
} from './data/demo';
import { loadState, makeId, saveState } from './lib/storage';
import { Alerts } from './screens/Alerts';
import { DailyReport } from './screens/DailyReport';
import { Dashboard } from './screens/Dashboard';
import { ReportHistory } from './screens/History';
import type {
  AlertAudience,
  AppAlert,
  AppState,
  DailyReport as DailyReportType,
  ReportInput,
} from './types';

type View = 'report' | 'dashboard' | 'history' | 'alerts';

type Toast = {
  id: number;
  message: string;
  previous: AppState;
};

const TABS: { view: View; label: string; icon: IconName }[] = [
  { view: 'report', label: 'Daily Report', icon: 'clipboard' },
  { view: 'dashboard', label: 'Job Cost', icon: 'chart' },
  { view: 'history', label: 'Report History', icon: 'history' },
  { view: 'alerts', label: 'Alerts', icon: 'bell' },
];

const ALERT_AUDIENCES: AlertAudience[] = ['Project Manager', 'Field Manager'];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [view, setView] = useState<View>('report');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [lastSubmittedReportId, setLastSubmittedReportId] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view, selectedReportId]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 7000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const unreadCount = state.alerts.filter((alert) => !alert.read).length;

  const navigate = (nextView: View) => {
    setSelectedReportId(null);
    setView(nextView);
  };

  const replaceData = (nextState: AppState, message: string) => {
    setToast({ id: Date.now(), message, previous: state });
    setState(nextState);
    setSelectedReportId(null);
    setLastSubmittedReportId(null);
  };

  const handleResetDemo = () => {
    replaceData(createSeedState(), 'Demo data reset. Two sample reports are back.');
  };

  const handleStartEmpty = () => {
    if (state.reports.length === 0) return;
    replaceData(createEmptyState(), 'All reports and alerts cleared.');
  };

  const handleUndo = () => {
    if (!toast) return;
    setState(toast.previous);
    setSelectedReportId(null);
    setLastSubmittedReportId(null);
    setToast(null);
  };

  const handleSubmitReport = (input: ReportInput) => {
    const now = new Date().toISOString();
    const reportId = makeId('report');
    const report: DailyReportType = {
      id: reportId,
      date: input.date,
      weather: input.weather,
      rainInches: input.rainInches,
      notes: input.notes,
      lines: input.lines,
      submittedAt: now,
      source: 'user',
    };
    const message = alertMessage();
    const newAlerts: AppAlert[] = ALERT_AUDIENCES.map((audience) => ({
      id: makeId('alert'),
      audience,
      reportId,
      message,
      createdAt: now,
      read: false,
    }));

    setState((previous) => ({
      ...previous,
      reports: [...previous.reports, report],
      alerts: [...newAlerts, ...previous.alerts],
    }));
    setToast(null);
    setLastSubmittedReportId(reportId);
    setSelectedReportId(null);
    setView('alerts');
  };

  const handleOpenAlert = (alert: AppAlert) => {
    setToast(null);
    setState((previous) => ({
      ...previous,
      alerts: previous.alerts.map((item) =>
        item.id === alert.id ? { ...item, read: true } : item,
      ),
    }));
    const reportExists = state.reports.some((report) => report.id === alert.reportId);
    if (!reportExists) {
      setView('alerts');
      return;
    }
    if (alert.audience === 'Project Manager') {
      setView('dashboard');
    } else {
      setSelectedReportId(alert.reportId);
      setView('history');
    }
  };

  const handleMarkAllRead = () => {
    setToast(null);
    setState((previous) => ({
      ...previous,
      alerts: previous.alerts.map((alert) => (alert.read ? alert : { ...alert, read: true })),
    }));
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="hazard-stripe" aria-hidden="true" />
        <div className="header-top">
          <div className="header-inner">
            <div className="brand">
              <span className="brand-mark" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <div className="brand-text">
                <span className="brand-name">SiteLedger</span>
                <span className="brand-sub">Daily reports + job costing</span>
              </div>
            </div>
            <div className="header-actions">
              <button
                type="button"
                className="header-action"
                onClick={handleStartEmpty}
                disabled={state.reports.length === 0}
              >
                <Icon name="empty" size={18} />
                <span>Start with no reports</span>
              </button>
              <button
                type="button"
                className="header-action header-action--reset"
                onClick={handleResetDemo}
              >
                <Icon name="reset" size={18} />
                <span>Reset demo data</span>
              </button>
            </div>
          </div>
        </div>

        <div className="project-strip">
          <div className="header-inner project-strip-inner">
            <span className="project-eyebrow">Project</span>
            <span className="project-name">{PROJECT_NAME}</span>
            <span className="demo-badge">Demo</span>
          </div>
        </div>

        <nav className="main-nav" aria-label="Main navigation">
          <div className="header-inner main-nav-inner">
            {TABS.map((tab) => {
              const active = view === tab.view;
              return (
                <button
                  key={tab.view}
                  type="button"
                  className={`nav-tab${active ? ' is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigate(tab.view)}
                >
                  <Icon name={tab.icon} size={20} />
                  <span>{tab.label}</span>
                  {tab.view === 'alerts' && unreadCount > 0 ? (
                    <span className="nav-badge">
                      <span className="sr-only">Unread: </span>
                      {unreadCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {view === 'report' ? <DailyReport onSubmit={handleSubmitReport} /> : null}

      {view === 'dashboard' ? (
        <Dashboard
          reports={state.reports}
          onStartEmpty={handleStartEmpty}
          onGoReport={() => navigate('report')}
        />
      ) : null}

      {view === 'history' ? (
        <ReportHistory
          reports={state.reports}
          selectedReportId={selectedReportId}
          onSelectReport={setSelectedReportId}
          onGoReport={() => navigate('report')}
        />
      ) : null}

      {view === 'alerts' ? (
        <Alerts
          alerts={state.alerts}
          reports={state.reports}
          lastSubmittedReportId={lastSubmittedReportId}
          onOpenAlert={handleOpenAlert}
          onMarkAllRead={handleMarkAllRead}
          onGoReport={() => navigate('report')}
        />
      ) : null}

      {toast ? (
        <div className="toast" role="status" aria-live="polite">
          <Icon name="checkCircle" size={20} />
          <span>{toast.message}</span>
          <button type="button" className="toast-undo" onClick={handleUndo}>
            Undo
          </button>
        </div>
      ) : null}
    </div>
  );
}
