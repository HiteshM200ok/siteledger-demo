import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { formatReportDate, formatShortDate, formatSubmittedAt } from '../lib/costing';
import type { AlertAudience, AppAlert, DailyReport } from '../types';

type AlertsProps = {
  alerts: AppAlert[];
  reports: DailyReport[];
  lastSubmittedReportId: string | null;
  onOpenAlert: (alert: AppAlert) => void;
  onMarkAllRead: () => void;
  onGoReport: () => void;
};

type AlertFilter = 'all' | AlertAudience;

function formatAlertTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  const elapsed = Date.now() - parsed.getTime();
  if (elapsed >= 0 && elapsed < 5 * 60 * 1000) return 'Just now';
  return formatSubmittedAt(iso);
}

function roleClass(audience: AlertAudience): string {
  return audience === 'Project Manager' ? 'role-tag--pm' : 'role-tag--fm';
}

export function Alerts({
  alerts,
  reports,
  lastSubmittedReportId,
  onOpenAlert,
  onMarkAllRead,
  onGoReport,
}: AlertsProps) {
  const [filter, setFilter] = useState<AlertFilter>('all');

  const unreadCount = alerts.filter((alert) => !alert.read).length;
  const pmCount = alerts.filter((alert) => alert.audience === 'Project Manager').length;
  const fmCount = alerts.filter((alert) => alert.audience === 'Field Manager').length;
  const filtered = alerts.filter((alert) => filter === 'all' || alert.audience === filter);

  const lastSubmitted = useMemo(
    () =>
      lastSubmittedReportId
        ? reports.find((report) => report.id === lastSubmittedReportId) ?? null
        : null,
    [lastSubmittedReportId, reports],
  );

  const filters: { value: AlertFilter; label: string; count: number }[] = [
    { value: 'all', label: 'All', count: alerts.length },
    { value: 'Project Manager', label: 'Project Manager', count: pmCount },
    { value: 'Field Manager', label: 'Field Manager', count: fmCount },
  ];

  return (
    <main className="page-shell alerts-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Notifications</p>
          <h2>Alerts</h2>
          <p className="page-sub">In-app alerts for the Project Manager and Field Manager. No approval step.</p>
        </div>
        <div className={`page-head-tip${unreadCount > 0 ? ' page-head-tip--unread' : ''}`}>
          <Icon name="bell" size={20} />
          <span>
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </span>
        </div>
      </div>

      {lastSubmitted ? (
        <div className="submitted-banner" role="status" data-testid="submitted-banner">
          <span className="submitted-banner-icon">
            <Icon name="checkCircle" size={28} />
          </span>
          <div>
            <strong>Daily report submitted</strong>
            <p>
              The {formatShortDate(lastSubmitted.date)} daily report is saved and costed. The Project Manager and
              Field Manager alerts are below.
            </p>
          </div>
        </div>
      ) : null}

      {alerts.length === 0 ? (
        <div className="card big-empty">
          <span className="big-empty-icon">
            <Icon name="bell" size={30} />
          </span>
          <h3>No alerts yet</h3>
          <p>Submit a daily report and an in-app alert goes to the Project Manager and Field Manager right away.</p>
          <div className="big-empty-actions">
            <button type="button" className="btn btn-primary" onClick={onGoReport}>
              <Icon name="clipboard" size={20} />
              Open Daily Report
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="alerts-toolbar">
            <div className="filter-group" role="group" aria-label="Filter alerts by role">
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`filter-btn${filter === item.value ? ' is-selected' : ''}`}
                  aria-pressed={filter === item.value}
                  onClick={() => setFilter(item.value)}
                >
                  {item.label}
                  <span className="filter-count">{item.count}</span>
                </button>
              ))}
            </div>
            {unreadCount > 0 ? (
              <button type="button" className="btn btn-outline btn-small" onClick={onMarkAllRead}>
                <Icon name="check" size={18} />
                Mark all as read
              </button>
            ) : null}
          </div>

          <div className="alert-list">
            {filtered.length === 0 ? (
              <p className="inline-note">No alerts for this role.</p>
            ) : (
              filtered.map((alert) => {
                const report = reports.find((candidate) => candidate.id === alert.reportId);
                const isPm = alert.audience === 'Project Manager';
                return (
                  <article
                    key={alert.id}
                    className={`card alert-card${alert.read ? '' : ' is-unread'}`}
                    data-testid={`alert-card-${isPm ? 'pm' : 'fm'}`}
                  >
                    <span className="alert-icon" aria-hidden="true">
                      <Icon name="bell" size={24} />
                    </span>
                    <div className="alert-main">
                      <div className="alert-top">
                        <span className={`role-tag ${roleClass(alert.audience)}`}>To: {alert.audience}</span>
                        {!alert.read ? <span className="new-tag">New</span> : null}
                        <span className="alert-time">{formatAlertTime(alert.createdAt)}</span>
                      </div>
                      <p className="alert-message">{alert.message}</p>
                      {report ? (
                        <p className="alert-meta">
                          Daily report · {formatReportDate(report.date)} · {report.lines.length}{' '}
                          {report.lines.length === 1 ? 'pay item' : 'pay items'}
                        </p>
                      ) : null}
                      <div className="alert-actions">
                        <button
                          type="button"
                          className="btn btn-ink btn-small"
                          onClick={() => onOpenAlert(alert)}
                        >
                          {isPm ? 'Open job cost dashboard' : 'Open report'}
                          <Icon name="arrowRight" size={18} />
                        </button>
                        {alert.read ? (
                          <span className="read-note">
                            <Icon name="check" size={16} />
                            Read
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </>
      )}
    </main>
  );
}
