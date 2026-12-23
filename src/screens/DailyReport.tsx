import { useMemo, useState } from 'react';
import { LossPill, SampleTag } from '../components/Badges';
import { Icon } from '../components/Icon';
import { NumberField } from '../components/NumberField';
import { PAY_ITEMS, WEATHER_OPTIONS } from '../data/demo';
import {
  calculateLine,
  draftToLine,
  formatCurrency,
  formatPercent,
  formatQuantity,
  isLossValue,
  marginPercent,
  parseInputNumber,
  todayLocalISO,
} from '../lib/costing';
import type { LineDraft, PayItem, ReportInput, Weather } from '../types';

type DailyReportProps = {
  onSubmit: (input: ReportInput) => void;
};

type DraftTotals = {
  earnedValue: number;
  actualCost: number;
  laborCost: number;
  equipmentCost: number;
  materialCost: number;
  margin: number;
  marginPct: number | null;
};

const LINE_FIELDS = [
  'installedQty',
  'operatorHours',
  'laborerHours',
  'excavatorRunHours',
  'excavatorIdleHours',
  'dozerRunHours',
  'dozerIdleHours',
  'materialQty',
] as const;

type LineField = (typeof LINE_FIELDS)[number];

function makeEmptyLine(payItemId: string): LineDraft {
  return {
    payItemId,
    installedQty: '',
    operatorHours: '',
    laborerHours: '',
    excavatorRunHours: '',
    excavatorIdleHours: '',
    dozerRunHours: '',
    dozerIdleHours: '',
    materialQty: '',
  };
}

export function DailyReport({ onSubmit }: DailyReportProps) {
  const [date, setDate] = useState(todayLocalISO);
  const [weather, setWeather] = useState<Weather>('Sunny');
  const [rain, setRain] = useState('');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<LineDraft[]>([]);

  const lineMetrics = useMemo(
    () =>
      lines.flatMap((draft) => {
        const item = PAY_ITEMS.find((candidate) => candidate.id === draft.payItemId);
        if (!item) return [];
        return [{ draft, item, cost: calculateLine(item, draftToLine(draft)) }];
      }),
    [lines],
  );

  const totals: DraftTotals = useMemo(() => {
    let earnedValue = 0;
    let actualCost = 0;
    let laborCost = 0;
    let equipmentCost = 0;
    let materialCost = 0;
    for (const { cost } of lineMetrics) {
      earnedValue += cost.earnedValue;
      actualCost += cost.actualCost;
      laborCost += cost.laborCost;
      equipmentCost += cost.equipmentCost;
      materialCost += cost.materialCost;
    }
    return {
      earnedValue,
      actualCost,
      laborCost,
      equipmentCost,
      materialCost,
      margin: earnedValue - actualCost,
      marginPct: marginPercent(earnedValue, actualCost),
    };
  }, [lineMetrics]);

  const missingInstalled = lineMetrics.filter(
    ({ draft }) => parseInputNumber(draft.installedQty) <= 0,
  );
  const hasLines = lines.length > 0;
  const canSubmit = hasLines && date !== '' && missingInstalled.length === 0;

  let submitHint = '';
  if (!date) submitHint = 'Choose a report date.';
  else if (!hasLines) submitHint = 'Add at least one pay item.';
  else if (missingInstalled.length > 0) {
    submitHint = `Enter installed qty for ${missingInstalled[0]?.item.name ?? 'each item'}.`;
  }

  const isLoss = isLossValue(totals.margin);

  const addItem = (item: PayItem) => {
    if (lines.some((line) => line.payItemId === item.id)) {
      document
        .getElementById(`line-${item.id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setLines((previous) => [...previous, makeEmptyLine(item.id)]);
  };

  const removeItem = (payItemId: string) => {
    setLines((previous) => previous.filter((line) => line.payItemId !== payItemId));
  };

  const updateLine = (payItemId: string, field: LineField, value: string) => {
    setLines((previous) =>
      previous.map((line) =>
        line.payItemId === payItemId ? { ...line, [field]: value } : line,
      ),
    );
  };

  const handleSubmit = () => {
    if (!hasLines || !date) return;
    const reportLines = lines.map(draftToLine).filter((line) => line.installedQty > 0);
    if (reportLines.length === 0) return;
    onSubmit({
      date,
      weather,
      rainInches: parseInputNumber(rain),
      notes: notes.trim(),
      lines: reportLines,
    });
  };

  const summaryCard = (
    <div className="summary-card">
      <p className="summary-eyebrow">This report</p>
      <div className="summary-margin-head">
        <span>Projected margin</span>
        {isLoss ? <LossPill /> : null}
      </div>
      <div className={`summary-margin-value${isLoss ? ' is-loss' : ''}`}>
        {formatCurrency(totals.margin)}
      </div>
      <p className="summary-margin-sub">
        {formatPercent(totals.marginPct)} margin · {lines.length} {lines.length === 1 ? 'pay item' : 'pay items'}
      </p>

      <div className="summary-divider" />

      <div className="summary-row">
        <span>Earned value</span>
        <strong>{formatCurrency(totals.earnedValue)}</strong>
      </div>
      <div className="summary-row summary-row--total">
        <span>Actual cost</span>
        <strong>{formatCurrency(totals.actualCost)}</strong>
      </div>
      <div className="summary-subrows">
        <div>
          <span>Labor</span>
          <span>{formatCurrency(totals.laborCost)}</span>
        </div>
        <div>
          <span>Equipment</span>
          <span>{formatCurrency(totals.equipmentCost)}</span>
        </div>
        <div>
          <span>Material</span>
          <span>{formatCurrency(totals.materialCost)}</span>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary btn-submit"
        onClick={handleSubmit}
        disabled={!canSubmit}
        data-testid="submit-report"
      >
        Submit daily report
        <Icon name="arrowRight" size={22} />
      </button>
      {!canSubmit ? <p className="summary-hint">{submitHint}</p> : null}
      <p className="summary-note">
        Sends an alert to the Project Manager and Field Manager right away. No approval step.
      </p>
    </div>
  );

  return (
    <main className="page-shell report-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Supervisor</p>
          <h2>Daily Report</h2>
          <p className="page-sub">Log work installed today. Job costs calculate as you enter quantities and hours.</p>
        </div>
        <div className="page-head-tip">
          <Icon name="checkCircle" size={20} />
          <span>Cost preview is live</span>
        </div>
      </div>

      <div className="report-layout">
        <div className="report-main">
          <section className="card meta-card" aria-labelledby="daily-info-title">
            <div className="section-head">
              <span className="step-badge">01</span>
              <div>
                <h3 id="daily-info-title">Daily info</h3>
                <p>Date, weather, rain and notes.</p>
              </div>
            </div>

            <div className="meta-top">
              <div className="date-field">
                <label className="field-label" htmlFor="report-date">
                  Report date
                </label>
                <input
                  id="report-date"
                  className="text-input date-input"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </div>
              <NumberField
                label="Rain"
                hint="Total for the day"
                unit="in"
                step={0.1}
                value={rain}
                onChange={setRain}
              />
            </div>

            <div className="weather-block">
              <span className="field-label" id="weather-label">
                Weather
              </span>
              <div className="weather-options" role="group" aria-labelledby="weather-label">
                {WEATHER_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`weather-btn${weather === option.value ? ' is-selected' : ''}`}
                    aria-pressed={weather === option.value}
                    onClick={() => setWeather(option.value)}
                  >
                    <Icon name={option.icon} size={22} />
                    {option.value}
                  </button>
                ))}
              </div>
            </div>

            <div className="notes-field">
              <label className="field-label" htmlFor="report-notes">
                Notes <span className="optional">optional</span>
              </label>
              <textarea
                id="report-notes"
                className="text-area"
                rows={3}
                value={notes}
                maxLength={1000}
                placeholder="Delays, inspections, site conditions…"
                onChange={(event) => setNotes(event.target.value)}
              />
            </div>
          </section>

          <section className="items-section" aria-labelledby="pay-items-title">
            <div className="section-head section-head--outside">
              <span className="step-badge">02</span>
              <div>
                <h3 id="pay-items-title">Pay items worked</h3>
                <p>Tap each pay item you worked on. Tap again to jump to its entry.</p>
              </div>
            </div>

            <div className="pay-picker">
              {PAY_ITEMS.map((item) => {
                const added = lines.some((line) => line.payItemId === item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`pay-pick${added ? ' is-added' : ''}`}
                    aria-pressed={added}
                    data-testid={`pick-${item.id}`}
                    onClick={() => addItem(item)}
                  >
                    <span className="pay-pick-top">
                      <span className="pay-pick-name">{item.name}</span>
                      <span className="pay-pick-state" aria-hidden="true">
                        {added ? <Icon name="check" size={18} /> : '+'}
                      </span>
                    </span>
                    <span className="pay-pick-meta">
                      Bid {formatQuantity(item.bidQty)} {item.unit} · {formatCurrency(item.bidUnitPrice)}/{item.unit}
                    </span>
                    <span className="pay-pick-action">{added ? 'On this report' : 'Add to report'}</span>
                  </button>
                );
              })}
            </div>

            {lineMetrics.length === 0 ? (
              <div className="inline-empty">
                <span className="inline-empty-icon">
                  <Icon name="clipboard" size={24} />
                </span>
                <div>
                  <strong>No pay items added yet</strong>
                  <p>Tap a pay item above to enter quantities, hours and equipment.</p>
                </div>
              </div>
            ) : (
              <div className="line-list">
                {lineMetrics.map(({ draft, item, cost }, index) => {
                  const lineIsLoss = isLossValue(cost.margin);
                  const unitStep = item.unit === 'LF' ? 10 : 1;
                  return (
                    <section
                      key={item.id}
                      id={`line-${item.id}`}
                      className={`card line-card${lineIsLoss ? ' is-loss' : ''}`}
                      aria-label={`${item.name} entry`}
                    >
                      <div className="line-head">
                        <div className="line-title">
                          <span className="line-index">Pay item {String(index + 1).padStart(2, '0')}</span>
                          <h4>{item.name}</h4>
                          <p>
                            Bid {formatQuantity(item.bidQty)} {item.unit} at {formatCurrency(item.bidUnitPrice)}/{item.unit}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn-remove"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name} from this report`}
                        >
                          <Icon name="x" size={18} />
                          Remove
                        </button>
                      </div>

                      <div className="line-grid">
                        <div className="field-group" role="group" aria-label={`${item.name} quantities`}>
                          <div className="group-head">
                            <span className="group-title">Quantities</span>
                          </div>
                          <NumberField
                            label="Installed qty"
                            unit={item.unit}
                            step={unitStep}
                            value={draft.installedQty}
                            onChange={(value) => updateLine(item.id, 'installedQty', value)}
                            testId={`input-${item.id}-installed`}
                          />
                          <NumberField
                            label="Material qty"
                            unit={item.unit}
                            step={unitStep}
                            hint={`Sample ${formatCurrency(item.materialRate)}/${item.unit}`}
                            value={draft.materialQty}
                            onChange={(value) => updateLine(item.id, 'materialQty', value)}
                            testId={`input-${item.id}-material`}
                          />
                        </div>

                        <div className="field-group" role="group" aria-label={`${item.name} labor`}>
                          <div className="group-head">
                            <span className="group-title">Labor</span>
                            <SampleTag />
                          </div>
                          <NumberField
                            label="Operator"
                            unit="hr"
                            step={1}
                            hint="$30/hr"
                            value={draft.operatorHours}
                            onChange={(value) => updateLine(item.id, 'operatorHours', value)}
                            testId={`input-${item.id}-operator`}
                          />
                          <NumberField
                            label="Laborer"
                            unit="hr"
                            step={1}
                            hint="$20/hr"
                            value={draft.laborerHours}
                            onChange={(value) => updateLine(item.id, 'laborerHours', value)}
                            testId={`input-${item.id}-laborer`}
                          />
                        </div>

                        <div className="field-group field-group--equipment" role="group" aria-label={`${item.name} equipment`}>
                          <div className="group-head">
                            <span className="group-title">Equipment</span>
                            <SampleTag />
                          </div>
                          <div className="equip-row">
                            <div className="equip-name">
                              <strong>Excavator</strong>
                              <span>$80/run hr · $60/idle hr</span>
                            </div>
                            <div className="equip-fields">
                              <NumberField
                                label="Run hours"
                                unit="hr"
                                step={1}
                                value={draft.excavatorRunHours}
                                onChange={(value) => updateLine(item.id, 'excavatorRunHours', value)}
                                testId={`input-${item.id}-exc-run`}
                              />
                              <NumberField
                                label="Idle hours"
                                unit="hr"
                                step={1}
                                value={draft.excavatorIdleHours}
                                onChange={(value) => updateLine(item.id, 'excavatorIdleHours', value)}
                                testId={`input-${item.id}-exc-idle`}
                              />
                            </div>
                          </div>
                          <div className="equip-row">
                            <div className="equip-name">
                              <strong>Dozer</strong>
                              <span>$70/run hr · $50/idle hr</span>
                            </div>
                            <div className="equip-fields">
                              <NumberField
                                label="Run hours"
                                unit="hr"
                                step={1}
                                value={draft.dozerRunHours}
                                onChange={(value) => updateLine(item.id, 'dozerRunHours', value)}
                                testId={`input-${item.id}-dozer-run`}
                              />
                              <NumberField
                                label="Idle hours"
                                unit="hr"
                                step={1}
                                value={draft.dozerIdleHours}
                                onChange={(value) => updateLine(item.id, 'dozerIdleHours', value)}
                                testId={`input-${item.id}-dozer-idle`}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className={`line-foot${lineIsLoss ? ' is-loss' : ''}`}>
                        <div className="line-foot-metric">
                          <span>Earned value</span>
                          <strong>{formatCurrency(cost.earnedValue)}</strong>
                        </div>
                        <div className="line-foot-metric">
                          <span>Actual cost</span>
                          <strong>{formatCurrency(cost.actualCost)}</strong>
                        </div>
                        <div className="line-foot-metric line-foot-margin">
                          <span>
                            Margin {lineIsLoss ? <LossPill small /> : null}
                          </span>
                          <strong>
                            {formatCurrency(cost.margin)}{' '}
                            <small>({formatPercent(cost.marginPct)})</small>
                          </strong>
                        </div>
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="report-sidebar" aria-label="Report totals">
          {summaryCard}
        </aside>
      </div>

      <div className="mobile-bar" role="region" aria-label="Submit daily report">
        <div className="mobile-bar-inner">
          <div className="mobile-total">
            <span className="mobile-total-label">
              Margin {isLoss ? <LossPill small /> : null}
            </span>
            <strong className={isLoss ? 'is-loss' : ''}>{formatCurrency(totals.margin)}</strong>
            <small>
              {canSubmit
                ? `Cost ${formatCurrency(totals.actualCost)} · Earned ${formatCurrency(totals.earnedValue)}`
                : submitHint}
            </small>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={!canSubmit}
            data-testid="submit-report-mobile"
          >
            Submit report
            <Icon name="arrowRight" size={22} />
          </button>
        </div>
      </div>
    </main>
  );
}
