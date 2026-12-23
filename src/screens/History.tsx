import { LossPill, SampleTag } from '../components/Badges';
import { Icon } from '../components/Icon';
import { SAMPLE_RATES, WEATHER_OPTIONS } from '../data/demo';
import {
  formatCurrency,
  formatPercent,
  formatQuantity,
  formatReportDate,
  formatSubmittedAt,
  formatUnitQty,
  formatWeather,
  isLossValue,
  sortedReports,
  summarizeReport,
} from '../lib/costing';
import type { DailyReport, Weather } from '../types';

type ReportHistoryProps = {
  reports: DailyReport[];
  selectedReportId: string | null;
  onSelectReport: (reportId: string | null) => void;
  onGoReport: () => void;
};

function WeatherIcon({ weather, size = 22 }: { weather: Weather; size?: number }) {
  const icon = WEATHER_OPTIONS.find((option) => option.value === weather)?.icon ?? 'cloud';
  return <Icon name={icon} size={size} />;
}

function ReportDetail({
  report,
  onBack,
}: {
  report: DailyReport;
  onBack: () => void;
}) {
  const breakdown = summarizeReport(report);

  return (
    <main className="page-shell history-page" data-testid="report-detail">
      <button type="button" className="btn btn-back" onClick={onBack} data-testid="back-to-reports">
        <Icon name="arrowLeft" size={20} />
        All reports
      </button>

      <div className="page-head detail-head">
        <div>
          <p className="eyebrow">Report history · Cost breakdown</p>
          <h2>{formatReportDate(report.date)}</h2>
          <p className="page-sub">
            Daily report · {report.lines.length} {report.lines.length === 1 ? 'pay item' : 'pay items'} · submitted{' '}
            {formatSubmittedAt(report.submittedAt)}
          </p>
        </div>
        {breakdown.isLoss ? <LossPill /> : null}
      </div>

      <section className="card report-info-card" aria-label="Daily report details">
        <div className="report-info-grid">
          <div className="report-info-item">
            <span className="report-info-icon">
              <WeatherIcon weather={report.weather} size={24} />
            </span>
            <div>
              <span className="report-info-label">Weather</span>
              <strong>{report.weather}</strong>
            </div>
          </div>
          <div className="report-info-item">
            <span className="report-info-icon">
              <Icon name="rain" size={24} />
            </span>
            <div>
              <span className="report-info-label">Rain</span>
              <strong>{formatQuantity(report.rainInches)} in</strong>
            </div>
          </div>
          <div className="report-info-item">
            <span className="report-info-icon">
              <Icon name="clipboard" size={24} />
            </span>
            <div>
              <span className="report-info-label">Submitted</span>
              <strong>{formatSubmittedAt(report.submittedAt)}</strong>
            </div>
          </div>
        </div>
        <div className="report-notes">
          <span className="report-info-label">Notes</span>
          <p>{report.notes ? report.notes : 'No notes entered for this report.'}</p>
        </div>
      </section>

      <div className="breakdown-list">
        {breakdown.lines.map(({ item, line, cost }, index) => {
          const lineIsLoss = isLossValue(cost.margin);
          return (
            <article
              key={item.id}
              className={`card breakdown-card${lineIsLoss ? ' is-loss' : ''}`}
              data-testid={`breakdown-${item.id}`}
            >
              <header className="breakdown-head">
                <div>
                  <span className="line-index">Pay item {String(index + 1).padStart(2, '0')}</span>
                  <h3>{item.name}</h3>
                  <p>
                    Installed {formatUnitQty(line.installedQty, item.unit)} · Material{' '}
                    {formatUnitQty(line.materialQty, item.unit)}
                  </p>
                </div>
                {lineIsLoss ? <LossPill /> : null}
              </header>

              <div className="breakdown-grid">
                <section className="breakdown-part" aria-label={`${item.name} labor cost`}>
                  <h4>
                    Labor <SampleTag />
                  </h4>
                  <dl className="breakdown-rows">
                    <div>
                      <dt>
                        Operator <span>{formatQuantity(line.operatorHours)} hr × ${SAMPLE_RATES.operatorHourly}/hr</span>
                      </dt>
                      <dd>{formatCurrency(cost.operatorCost)}</dd>
                    </div>
                    <div>
                      <dt>
                        Laborer <span>{formatQuantity(line.laborerHours)} hr × ${SAMPLE_RATES.laborerHourly}/hr</span>
                      </dt>
                      <dd>{formatCurrency(cost.laborerCost)}</dd>
                    </div>
                    <div className="breakdown-subtotal">
                      <dt>Labor subtotal</dt>
                      <dd>{formatCurrency(cost.laborCost)}</dd>
                    </div>
                  </dl>
                </section>

                <section className="breakdown-part" aria-label={`${item.name} equipment cost`}>
                  <h4>
                    Equipment <SampleTag />
                  </h4>
                  <dl className="breakdown-rows">
                    <div>
                      <dt>
                        Excavator run <span>{formatQuantity(line.excavatorRunHours)} hr × ${SAMPLE_RATES.excavatorRunHourly}/hr</span>
                      </dt>
                      <dd>{formatCurrency(cost.excavatorRunCost)}</dd>
                    </div>
                    <div>
                      <dt>
                        Excavator idle <span>{formatQuantity(line.excavatorIdleHours)} hr × ${SAMPLE_RATES.excavatorIdleHourly}/hr</span>
                      </dt>
                      <dd>{formatCurrency(cost.excavatorIdleCost)}</dd>
                    </div>
                    <div>
                      <dt>
                        Dozer run <span>{formatQuantity(line.dozerRunHours)} hr × ${SAMPLE_RATES.dozerRunHourly}/hr</span>
                      </dt>
                      <dd>{formatCurrency(cost.dozerRunCost)}</dd>
                    </div>
                    <div>
                      <dt>
                        Dozer idle <span>{formatQuantity(line.dozerIdleHours)} hr × ${SAMPLE_RATES.dozerIdleHourly}/hr</span>
                      </dt>
                      <dd>{formatCurrency(cost.dozerIdleCost)}</dd>
                    </div>
                    <div className="breakdown-subtotal">
                      <dt>Equipment subtotal</dt>
                      <dd>{formatCurrency(cost.equipmentCost)}</dd>
                    </div>
                  </dl>
                </section>

                <section className="breakdown-part" aria-label={`${item.name} material cost`}>
                  <h4>
                    Material <SampleTag />
                  </h4>
                  <dl className="breakdown-rows">
                    <div>
                      <dt>
                        Material used <span>{formatUnitQty(line.materialQty, item.unit)} × {formatCurrency(item.materialRate)}/{item.unit}</span>
                      </dt>
                      <dd>{formatCurrency(cost.materialCost)}</dd>
                    </div>
                    <div className="breakdown-subtotal">
                      <dt>Material subtotal</dt>
                      <dd>{formatCurrency(cost.materialCost)}</dd>
                    </div>
                  </dl>
                  <p className="breakdown-note">
                    Earned value uses the bid price of {formatCurrency(item.bidUnitPrice)}/{item.unit}.
                  </p>
                </section>
              </div>

              <footer className={`breakdown-foot${lineIsLoss ? ' is-loss' : ''}`}>
                <div>
                  <span>Earned value</span>
                  <strong>{formatCurrency(cost.earnedValue)}</strong>
                  <small>
                    {formatUnitQty(line.installedQty, item.unit)} × {formatCurrency(item.bidUnitPrice)} bid
                  </small>
                </div>
                <div>
                  <span>Actual cost</span>
                  <strong>{formatCurrency(cost.actualCost)}</strong>
                  <small>Labor + equipment + material</small>
                </div>
                <div className={`breakdown-margin${lineIsLoss ? ' is-loss' : ''}`}>
                  <span>
                    Margin {lineIsLoss ? <LossPill small /> : null}
                  </span>
                  <strong>
                    {formatCurrency(cost.margin)} <small>({formatPercent(cost.marginPct)})</small>
                  </strong>
                  <small>{formatPercent(cost.marginPct)} of earned value</small>
                </div>
              </footer>
            </article>
          );
        })}
      </div>

      <section className={`card report-total-card${breakdown.isLoss ? ' is-loss' : ''}`} aria-label="Report totals">
        <div className="report-total-head">
          <div>
            <span className="line-index">All pay items</span>
            <h3>Report totals</h3>
          </div>
          {breakdown.isLoss ? <LossPill /> : null}
        </div>
        <div className="report-total-costs">
          <div>
            <span>Labor</span>
            <strong>{formatCurrency(breakdown.laborCost)}</strong>
          </div>
          <div>
            <span>Equipment</span>
            <strong>{formatCurrency(breakdown.equipmentCost)}</strong>
          </div>
          <div>
            <span>Material</span>
            <strong>{formatCurrency(breakdown.materialCost)}</strong>
          </div>
        </div>
        <div className="report-total-main">
          <div>
            <span>Earned value</span>
            <strong>{formatCurrency(breakdown.earnedValue)}</strong>
          </div>
          <div>
            <span>Actual cost</span>
            <strong>{formatCurrency(breakdown.actualCost)}</strong>
          </div>
          <div className={`report-total-margin${breakdown.isLoss ? ' is-loss' : ''}`}>
            <span>
              Margin {breakdown.isLoss ? <LossPill small /> : null}
            </span>
            <strong>
              {formatCurrency(breakdown.margin)} <small>({formatPercent(breakdown.marginPct)})</small>
            </strong>
          </div>
        </div>
      </section>

      <div className="detail-actions">
        <button type="button" className="btn btn-outline" onClick={onBack}>
          <Icon name="arrowLeft" size={20} />
          Back to all reports
        </button>
      </div>
    </main>
  );
}

export function ReportHistory({ reports, selectedReportId, onSelectReport, onGoReport }: ReportHistoryProps) {
  const selected = selectedReportId
    ? reports.find((report) => report.id === selectedReportId) ?? null
    : null;

  if (selected) {
    return <ReportDetail report={selected} onBack={() => onSelectReport(null)} />;
  }

  const ordered = sortedReports(reports);

  return (
    <main className="page-shell history-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Report history</p>
          <h2>Submitted Reports</h2>
          <p className="page-sub">Open any daily report to see its cost breakdown, line by line.</p>
        </div>
        <div className="page-head-tip">
          <Icon name="history" size={20} />
          <span>
            {ordered.length} {ordered.length === 1 ? 'report' : 'reports'}
          </span>
        </div>
      </div>

      {ordered.length === 0 ? (
        <div className="card big-empty">
          <span className="big-empty-icon">
            <Icon name="history" size={30} />
          </span>
          <h3>No reports yet</h3>
          <p>Submitted daily reports appear here with a full cost breakdown. Start with a daily report.</p>
          <div className="big-empty-actions">
            <button type="button" className="btn btn-primary" onClick={onGoReport}>
              <Icon name="clipboard" size={20} />
              Open Daily Report
            </button>
          </div>
        </div>
      ) : (
        <div className="report-list">
          {ordered.map((report) => {
            const summary = summarizeReport(report);
            const lineLossCount = summary.lines.filter((entry) => isLossValue(entry.cost.margin)).length;
            return (
              <article
                key={report.id}
                className={`card report-card${summary.isLoss ? ' is-loss' : ''}`}
                data-testid={`report-card-${report.id}`}
              >
                <header className="report-card-head">
                  <div>
                    <span className="line-index">Daily report</span>
                    <h3>{formatReportDate(report.date)}</h3>
                    <p className="report-card-weather">
                      <WeatherIcon weather={report.weather} size={18} />
                      {formatWeather(report.weather, report.rainInches)}
                    </p>
                  </div>
                  {summary.isLoss ? <LossPill /> : null}
                </header>

                {report.notes ? <p className="report-card-notes">{report.notes}</p> : null}

                <div className="report-card-items">
                  <span className="report-info-label">Pay items worked</span>
                  <p>{summary.lines.map((entry) => entry.item.name).join(' · ')}</p>
                </div>

                <div className="report-card-stats">
                  <div>
                    <span>Earned value</span>
                    <strong>{formatCurrency(summary.earnedValue)}</strong>
                  </div>
                  <div>
                    <span>Actual cost</span>
                    <strong>{formatCurrency(summary.actualCost)}</strong>
                  </div>
                  <div className={summary.isLoss ? 'is-loss-text' : ''}>
                    <span>
                      Margin {summary.isLoss ? <LossPill small /> : null}
                    </span>
                    <strong>
                      {formatCurrency(summary.margin)}{' '}
                      <small>({formatPercent(summary.marginPct)})</small>
                    </strong>
                  </div>
                </div>

                <footer className="report-card-foot">
                  <div className="report-card-meta">
                    <span>
                      Submitted {formatSubmittedAt(report.submittedAt)}
                    </span>
                    {lineLossCount > 0 ? (
                      <span className="loss-line-note">
                        {lineLossCount} {lineLossCount === 1 ? 'line' : 'lines'} at a loss
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="btn btn-ink btn-small"
                    onClick={() => onSelectReport(report.id)}
                    data-testid={`open-report-${report.id}`}
                  >
                    Open cost breakdown
                    <Icon name="arrowRight" size={18} />
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
