import React, { useState } from 'react';
import './BacktestReport.css';

export default function BacktestReport({ strategy, period = '3 Months', onBack, onStartTrading }) {
  const [selectedPeriod, setSelectedPeriod] = useState(period || '3 Months');
  const [isEditingPeriod, setIsEditingPeriod] = useState(false);

  // Strategy Details
  const strategyTitle = strategy?.title || 'Expiry Day Backtest Report';
  const minAmount = strategy?.minAmount ? `₹${strategy.minAmount}` : '₹5,00,000';
  const contract = 'Nifty';
  const entryTime = '9:20 AM';
  const exitTime = '3:15 PM';

  // Period string calculation
  const getPeriodDateRange = (p) => {
    if (p === '3 Months') return '15 Feb 2025 - 15 May 2025';
    if (p === '6 Months') return '15 Nov 2024 - 15 May 2025';
    if (p === '12 Months') return '15 May 2024 - 15 May 2025';
    return '1 May 2025 - 15 May 2025';
  };

  const periodRange = getPeriodDateRange(selectedPeriod);

  // Stats data based on period
  const stats = selectedPeriod === '12 Months' ? {
    returns: '18.42%',
    alpha: '0.12',
    beta: '0.08',
    sharpe: '1.85',
    drawdown: '-3.10%',
    delta: '-1.80%'
  } : selectedPeriod === '6 Months' ? {
    returns: '8.65%',
    alpha: '0.07',
    beta: '0.06',
    sharpe: '1.42',
    drawdown: '-2.80%',
    delta: '-2.10%'
  } : {
    returns: '1.24%',
    alpha: '0.04',
    beta: '0.06',
    sharpe: '1.24',
    drawdown: '-2.51%',
    delta: '-2.51%'
  };

  // SVG Chart Dimensions
  // Width: 100%, viewBox based on 1000 x 360
  // Benchmark (gray) line points & Performance (orange) line points
  // Grid lines at 580k, 560k, 540k, 520k, 500k, 480k, 0
  const yLabels = ['580k', '560k', '540k', '520k', '500k', '480k', '0'];
  const xLabels = ['Mar 12', 'Mar 26', 'Apr 9', 'Apr 23', 'May 7', 'May 21', 'May 28'];

  // Data points matching the Figma graph in image 1:
  // Performance (orange line)
  const performancePoints = "60,165 95,148 130,158 175,162 195,218 225,206 255,140 295,152 330,140 375,168 405,148 440,158 480,138 520,148 560,212 590,230 635,145 675,155 710,148 750,152 790,204 835,204 880,152 925,145";

  // Benchmark (gray line)
  const benchmarkPoints = "60,182 95,168 130,174 175,182 195,270 225,264 255,202 295,232 330,204 375,174 405,190 440,218 480,224 520,202 560,165 590,158 635,254 675,274 710,172 750,162 790,182 835,165 880,150 925,172";

  return (
    <div className="backtest-report-page">
      <div className="backtest-report-container">
        {/* Top Header Row */}
        <div className="backtest-header-row">
          <div className="backtest-header-left">
            <button
              type="button"
              className="backtest-back-btn"
              onClick={onBack}
              title="Back"
              aria-label="Back"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
            </button>
            <h1 className="backtest-title">Expiry Day Backtest Report</h1>
          </div>
          <button
            type="button"
            className="backtest-start-trading-btn"
            onClick={onStartTrading}
          >
            Start Trading
          </button>
        </div>

        {/* Section 1: Parameter */}
        <div className="backtest-section">
          <h2 className="backtest-section-title">Parameter</h2>
          <div className="backtest-params-card">
            {/* Period Item */}
            <div className="param-item">
              <span className="param-item-label">Period</span>
              <div className="param-period-wrapper">
                {isEditingPeriod ? (
                  <div className="period-select-inline">
                    {['3 Months', '6 Months', '12 Months'].map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={`period-tag-btn ${selectedPeriod === p ? 'active' : ''}`}
                        onClick={() => {
                          setSelectedPeriod(p);
                          setIsEditingPeriod(false);
                        }}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div
                    className="param-period-display"
                    onClick={() => setIsEditingPeriod(true)}
                    title="Change period"
                  >
                    <span className="param-item-value">{periodRange}</span>
                    <svg className="param-edit-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E3530F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {/* Contract Item */}
            <div className="param-item">
              <span className="param-item-label">Contract</span>
              <span className="param-item-value">{contract}</span>
            </div>

            {/* Min Amount Item */}
            <div className="param-item">
              <span className="param-item-label">Min. Amount</span>
              <span className="param-item-value">{minAmount}</span>
            </div>

            {/* Entry Time Item */}
            <div className="param-item">
              <span className="param-item-label">Entry Time</span>
              <span className="param-item-value">{entryTime}</span>
            </div>

            {/* Exit Time Item */}
            <div className="param-item">
              <span className="param-item-label">Exit Time</span>
              <span className="param-item-value">{exitTime}</span>
            </div>
          </div>
        </div>

        {/* Section 2: Backtest Result */}
        <div className="backtest-section">
          <div className="backtest-result-header">
            <h2 className="backtest-section-title">Backtest Result</h2>
            <button
              type="button"
              className="backtest-download-btn"
              onClick={() => alert('Download Report')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E3530F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              <span>Download Report</span>
            </button>
          </div>

          {/* 6 Stat Metric Cards Row */}
          <div className="backtest-stats-grid">
            <div className="stat-card">
              <span className="stat-card-label">Returns</span>
              <span className="stat-card-value">{stats.returns}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card-label">Alpha</span>
              <span className="stat-card-value">{stats.alpha}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card-label">Beta</span>
              <span className="stat-card-value">{stats.beta}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card-label">Sharpe</span>
              <span className="stat-card-value">{stats.sharpe}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card-label">Drawdown</span>
              <span className="stat-card-value">{stats.drawdown}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card-label">Delta</span>
              <span className="stat-card-value">{stats.delta}</span>
            </div>
          </div>
        </div>

        {/* Section 3: Performance & Benchmark Chart Card */}
        <div className="backtest-chart-card">
          <div className="chart-header-row">
            <div className="chart-pnl-summary">
              <h3 className="chart-pnl-amount">₹50,0000</h3>
              <span className="chart-pnl-dates">(15 Sept - 20 Oct 2023)</span>
            </div>
            <div className="chart-legend-box">
              <div className="legend-item">
                <span className="legend-label">Benchmark</span>
                <span className="legend-dot dot-gray"></span>
              </div>
              <div className="legend-item">
                <span className="legend-label">Performance</span>
                <span className="legend-dot dot-orange"></span>
              </div>
            </div>
          </div>

          {/* Chart SVG Canvas */}
          <div className="chart-canvas-wrapper">
            <svg
              className="backtest-chart-svg"
              viewBox="0 0 960 330"
              preserveAspectRatio="none"
            >
              {/* Horizontal Grid lines */}
              <line x1="50" y1="40" x2="940" y2="40" className="chart-grid-line" />
              <line x1="50" y1="85" x2="940" y2="85" className="chart-grid-line" />
              <line x1="50" y1="130" x2="940" y2="130" className="chart-grid-line" />
              <line x1="50" y1="175" x2="940" y2="175" className="chart-grid-line" />
              <line x1="50" y1="220" x2="940" y2="220" className="chart-grid-line" />
              <line x1="50" y1="265" x2="940" y2="265" className="chart-grid-line" />
              <line x1="50" y1="300" x2="940" y2="300" className="chart-baseline" />

              {/* Benchmark Line (Gray) */}
              <polyline
                fill="none"
                stroke="#64748B"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={benchmarkPoints}
              />

              {/* Performance Line (Orange) */}
              <polyline
                fill="none"
                stroke="#E3530F"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={performancePoints}
              />
            </svg>

            {/* Y-Axis Labels Column */}
            <div className="chart-y-axis">
              {yLabels.map((yl, idx) => (
                <span key={idx} className="chart-y-label">{yl}</span>
              ))}
            </div>

            {/* X-Axis Labels Row */}
            <div className="chart-x-axis">
              {xLabels.map((xl, idx) => (
                <span key={idx} className="chart-x-label">{xl}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

