import { useMemo } from 'react';
import { LossPill } from '../components/Badges';
import { Icon } from '../components/Icon';
import {
  formatCurrency,
  formatPercent,
  formatQuantity,
  formatUnitQty,
  summarizeCosts,
  type ItemSummary,
  type UnitTotals,
} from '../lib/costing';
import type { DailyReport } from '../types';

type DashboardProps = {
  reports: DailyReport[];
  onStartEmpty: () => void;
  onGoReport: () => void;
};

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function UnitStack({ totals }: { totals: UnitTotals }) {
  return (
    <span className="unit-stack">
      <span>{formatUnitQty(totals.LF, 'LF')}</span>
      <span>{formatUnitQty(totals.EACH, 'EACH')}</span>
    </span>
  );
}

function CostCard({ summary }: { summary: ItemSummary }) {
  const { item, isLoss } = summary;
  return (
    <article className={`card cost-card${isLoss ? ' is-loss' : ''}`} data-testid={`cost-card-${item.id}`}>
      <header className="cost-card-head">
        <div>
          <span className="line-index">Pay item</span>
          <h3>{item.name}</h3>
          <p>
            Bid {formatQuantity(item.bidQty)} {item.unit} at {formatCurrency(item.bidUnitPrice)}/{item.unit}
          </p>
        </div>
        {isLoss ? <LossPill /> : null}
      </header>

      <div className="cost-progress">
        <div className="cost-progress-head">
          <span>% complete</span>
          <strong>{formatPercent(summary.percentComplete)}</strong>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label={`${item.name} percent complete`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clampPercent(summary.percentComplete) * 10) / 10}
        >
          <span style={{ width: `${clampPercent(summary.percentComplete)}%` }} />
        </div>
      </div>

      <dl className="cost-card-grid">
        <div>
          <dt>Bid qty</dt>
          <dd>{formatUnitQty(item.bidQty, item.unit)}</dd>
        </div>
        <div>
          <dt>Installed qty</dt>
          <dd>{formatUnitQty(summary.installedQty, item.unit)}</dd>
        </div>
        <div>
          <dt>Earned value</dt>
          <dd>{formatCurrency(summary.earnedValue)}</dd>
        </div>
        <div>
          <dt>Actual cost</dt>
          <dd>{formatCurrency(summary.actualCost)}</dd>
        </div>
        <div className={isLoss ? 'is-loss-text' : ''}>
          <dt>Margin</dt>
          <dd>{formatCurrency(summary.margin)}</dd>
        </div>
        <div className={isLoss ? 'is-loss-text' : ''}>
          <dt>Margin %</dt>
          <dd>{formatPercent(summary.marginPct)}</dd>
        </div>
      </dl>
    </article>
  );
}

export function Dashboard({ reports, onStartEmpty, onGoReport }: DashboardProps) {
  const summary = useMemo(() => summarizeCosts(reports), [reports]);
  const { items, totals, lossCount } = summary;

  const seedCount = reports.filter((report) => report.source === 'seed').length;
  const userCount = reports.length - seedCount;

  let dataNote = 'No reports loaded. The dashboard starts at zero.';
  if (seedCount === 2 && userCount === 0) {
    dataNote = 'Two sample reports are loaded, including one loss item.';
  } else if (seedCount === 2 && userCount > 0) {
    dataNote = `Two sample reports plus ${userCount} submitted ${userCount === 1 ? 'report' : 'reports'}.`;
  } else if (reports.length > 0) {
    dataNote = `${reports.length} submitted ${reports.length === 1 ? 'report' : 'reports'}. No sample reports are loaded.`;
  }

  const lossNames = items
    .filter((entry) => entry.isLoss)
    .map((entry) => entry.item.name)
    .join(', ');

  return (
    <main className="page-shell dashboard-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Project Manager</p>
          <h2>Job Cost Dashboard</h2>
          <p className="page-sub">Bid against actual cost for every pay item, updated from submitted daily reports.</p>
        </div>
        <div className="page-head-tip">
          <Icon name="chart" size={20} />
          <span>
            {reports.length} {reports.length === 1 ? 'report' : 'reports'} on file
          </span>
        </div>
      </div>

      <div className="demo-strip">
        <div className="demo-strip-text">
          <span className="demo-strip-label">Demo data</span>
          <span>{dataNote}</span>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={onStartEmpty}
          disabled={reports.length === 0}
        >
          <Icon name="empty" size={18} />
          Start with no reports
        </button>
      </div>

      {reports.length === 0 ? (
        <div className="dash-empty">
          <span className="inline-empty-icon">
            <Icon name="clipboard" size={24} />
          </span>
          <div>
            <strong>No daily reports yet</strong>
            <p>Every number below is zero until the first report is submitted.</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={onGoReport}>
            Open Daily Report
          </button>
        </div>
      ) : null}

      {lossCount > 0 ? (
        <div className="loss-banner" role="status">
          <span className="loss-banner-icon">
            <Icon name="warning" size={24} />
          </span>
          <div>
            <strong>
              {lossCount} pay {lossCount === 1 ? 'item is' : 'items are'} running at a loss
            </strong>
            <p>
              Margin is below zero on {lossNames}. Look for the red rows and the Loss label.
            </p>
          </div>
        </div>
      ) : null}

      <section className="summary-grid" aria-label="Project cost summary">
        <div className="card summary-tile">
          <span className="summary-tile-label">Bid value</span>
          <strong className="summary-tile-value">{formatCurrency(totals.bidValue)}</strong>
          <span className="summary-tile-sub">{items.length} pay items in the contract</span>
        </div>
        <div className="card summary-tile">
          <span className="summary-tile-label">Earned value</span>
          <strong className="summary-tile-value">{formatCurrency(totals.earnedValue)}</strong>
          <span className="summary-tile-sub">Installed quantity at bid price</span>
        </div>
        <div className="card summary-tile">
          <span className="summary-tile-label">Actual cost</span>
          <strong className="summary-tile-value">{formatCurrency(totals.actualCost)}</strong>
          <span className="summary-tile-sub">Labor + equipment + material</span>
        </div>
        <div className={`card summary-tile summary-tile--margin${totals.isLoss ? ' is-loss' : ''}`}>
          <span className="summary-tile-label">
            Project margin {totals.isLoss ? <LossPill small /> : null}
          </span>
          <strong className="summary-tile-value">{formatCurrency(totals.margin)}</strong>
          <span className="summary-tile-sub">
            {formatPercent(totals.marginPct)} of earned value
          </span>
        </div>
      </section>

      <section className="overall-progress" aria-label="Overall project completion">
        <div className="overall-progress-head">
          <div>
            <span>Overall project completion</span>
            <strong>{formatPercent(totals.percentComplete)}</strong>
          </div>
          <p>Weighted by bid value: earned value ÷ bid value</p>
        </div>
        <div
          className="progress-track progress-track--lg"
          role="progressbar"
          aria-label="Overall project completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clampPercent(totals.percentComplete) * 10) / 10}
        >
          <span style={{ width: `${clampPercent(totals.percentComplete)}%` }} />
        </div>
      </section>

      <section className="costs-section" aria-labelledby="cost-by-item-title">
        <div className="costs-section-head">
          <div>
            <h3 id="cost-by-item-title">Cost by pay item</h3>
            <p>Installed work earns value at the bid unit price. Actual cost is labor, equipment and material.</p>
          </div>
        </div>

        <div className="desktop-costs">
          <div className="card table-card">
            <table className="cost-table">
              <caption className="sr-only">Job cost by pay item and project total</caption>
              <thead>
                <tr>
                  <th scope="col">Pay item</th>
                  <th scope="col" className="num">
                    Bid qty
                  </th>
                  <th scope="col" className="num">
                    Installed qty
                  </th>
                  <th scope="col" className="num">
                    % complete
                  </th>
                  <th scope="col" className="num">
                    Earned value
                  </th>
                  <th scope="col" className="num">
                    Actual cost
                  </th>
                  <th scope="col" className="num">
                    Margin
                  </th>
                  <th scope="col" className="num">
                    Margin %
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((entry) => {
                  const { item, isLoss } = entry;
                  return (
                    <tr
                      key={item.id}
                      className={isLoss ? 'is-loss' : ''}
                      data-testid={`cost-row-${item.id}`}
                    >
                      <th scope="row">
                        <span className="cost-item-name">
                          <span>{item.name}</span>
                          {isLoss ? <LossPill small /> : null}
                        </span>
                        <span className="cost-item-meta">
                          Bid {formatQuantity(item.bidQty)} {item.unit} at {formatCurrency(item.bidUnitPrice)}/{item.unit}
                        </span>
                      </th>
                      <td className="num">{formatUnitQty(item.bidQty, item.unit)}</td>
                      <td className="num">{formatUnitQty(entry.installedQty, item.unit)}</td>
                      <td className="num">{formatPercent(entry.percentComplete)}</td>
                      <td className="num">{formatCurrency(entry.earnedValue)}</td>
                      <td className="num">{formatCurrency(entry.actualCost)}</td>
                      <td className={`num margin-cell${isLoss ? ' is-loss' : ''}`}>
                        {formatCurrency(entry.margin)}
                      </td>
                      <td className={`num margin-cell${isLoss ? ' is-loss' : ''}`}>
                        {formatPercent(entry.marginPct)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className={`total-row${totals.isLoss ? ' is-loss' : ''}`} data-testid="cost-row-total">
                  <th scope="row">
                    <span className="cost-item-name">
                      <span>Project total</span>
                      {totals.isLoss ? <LossPill small /> : null}
                    </span>
                    <span className="cost-item-meta">{items.length} pay items · {reports.length} {reports.length === 1 ? 'report' : 'reports'}</span>
                  </th>
                  <td className="num">
                    <UnitStack totals={totals.bidQtyByUnit} />
                  </td>
                  <td className="num">
                    <UnitStack totals={totals.installedQtyByUnit} />
                  </td>
                  <td className="num">{formatPercent(totals.percentComplete)}</td>
                  <td className="num">{formatCurrency(totals.earnedValue)}</td>
                  <td className="num">{formatCurrency(totals.actualCost)}</td>
                  <td className={`num margin-cell${totals.isLoss ? ' is-loss' : ''}`}>
                    {formatCurrency(totals.margin)}
                  </td>
                  <td className={`num margin-cell${totals.isLoss ? ' is-loss' : ''}`}>
                    {formatPercent(totals.marginPct)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="table-note">
            Project quantities add LF and EACH separately. Project % complete is earned value ÷ bid value.
          </p>
        </div>

        <div className="mobile-costs">
          {items.map((entry) => (
            <CostCard key={entry.item.id} summary={entry} />
          ))}
          <article
            className={`card total-card${totals.isLoss ? ' is-loss' : ''}`}
            data-testid="cost-card-total"
          >
            <header className="cost-card-head">
              <div>
                <span className="line-index">All pay items</span>
                <h3>Project total</h3>
                <p>
                  {items.length} pay items · {reports.length} {reports.length === 1 ? 'report' : 'reports'}
                </p>
              </div>
              {totals.isLoss ? <LossPill /> : null}
            </header>
            <div className="cost-progress">
              <div className="cost-progress-head">
                <span>Overall complete (weighted by bid value)</span>
                <strong>{formatPercent(totals.percentComplete)}</strong>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="Overall project completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(clampPercent(totals.percentComplete) * 10) / 10}
              >
                <span style={{ width: `${clampPercent(totals.percentComplete)}%` }} />
              </div>
            </div>
            <dl className="cost-card-grid">
              <div>
                <dt>Bid qty</dt>
                <dd>
                  <UnitStack totals={totals.bidQtyByUnit} />
                </dd>
              </div>
              <div>
                <dt>Installed qty</dt>
                <dd>
                  <UnitStack totals={totals.installedQtyByUnit} />
                </dd>
              </div>
              <div>
                <dt>Earned value</dt>
                <dd>{formatCurrency(totals.earnedValue)}</dd>
              </div>
              <div>
                <dt>Actual cost</dt>
                <dd>{formatCurrency(totals.actualCost)}</dd>
              </div>
              <div className={totals.isLoss ? 'is-loss-text' : ''}>
                <dt>Margin</dt>
                <dd>{formatCurrency(totals.margin)}</dd>
              </div>
              <div className={totals.isLoss ? 'is-loss-text' : ''}>
                <dt>Margin %</dt>
                <dd>{formatPercent(totals.marginPct)}</dd>
              </div>
            </dl>
          </article>
          <p className="table-note">
            Project quantities add LF and EACH separately. Project % complete is earned value ÷ bid value.
          </p>
        </div>
      </section>
    </main>
  );
}
