/* ============================================================
   TSA Wait Times — Application Logic
   ============================================================ */

'use strict';

// ── Airport Data ────────────────────────────────────────────

const AIRPORTS = [
  {
    code: 'ATL',
    name: "Hartsfield-Jackson Atlanta Int'l",
    city: 'Atlanta, GA',
    checkpoints: 4,
    busyFactor: 1.3,   // relative to baseline
  },
  {
    code: 'LAX',
    name: 'Los Angeles International',
    city: 'Los Angeles, CA',
    checkpoints: 5,
    busyFactor: 1.25,
  },
  {
    code: 'ORD',
    name: "O'Hare International",
    city: 'Chicago, IL',
    checkpoints: 4,
    busyFactor: 1.2,
  },
  {
    code: 'DFW',
    name: 'Dallas/Fort Worth International',
    city: 'Dallas, TX',
    checkpoints: 4,
    busyFactor: 1.15,
  },
  {
    code: 'DEN',
    name: 'Denver International',
    city: 'Denver, CO',
    checkpoints: 3,
    busyFactor: 1.05,
  },
  {
    code: 'JFK',
    name: 'John F. Kennedy International',
    city: 'New York, NY',
    checkpoints: 3,
    busyFactor: 1.3,
  },
  {
    code: 'SFO',
    name: 'San Francisco International',
    city: 'San Francisco, CA',
    checkpoints: 3,
    busyFactor: 1.1,
  },
  {
    code: 'SEA',
    name: 'Seattle-Tacoma International',
    city: 'Seattle, WA',
    checkpoints: 2,
    busyFactor: 1.0,
  },
  {
    code: 'LAS',
    name: 'Harry Reid International',
    city: 'Las Vegas, NV',
    checkpoints: 3,
    busyFactor: 1.15,
  },
  {
    code: 'MIA',
    name: 'Miami International',
    city: 'Miami, FL',
    checkpoints: 3,
    busyFactor: 1.2,
  },
  {
    code: 'BOS',
    name: 'Logan International',
    city: 'Boston, MA',
    checkpoints: 2,
    busyFactor: 1.05,
  },
  {
    code: 'MDW',
    name: "Chicago Midway International",
    city: 'Chicago, IL',
    checkpoints: 2,
    busyFactor: 0.9,
  },
];

// ── Wait Time Generation ────────────────────────────────────

/**
 * Returns a time-of-day multiplier based on the current hour.
 * Models real TSA peaks: early morning, pre-noon, mid-afternoon.
 */
function getTimeMultiplier(date) {
  const hour = date.getHours();
  // Peak windows: 5-8 AM, 11 AM-1 PM, 3-6 PM
  if (hour >= 5  && hour <= 8)  return 1.6;
  if (hour >= 11 && hour <= 13) return 1.4;
  if (hour >= 15 && hour <= 18) return 1.3;
  if (hour >= 19 && hour <= 21) return 0.9;
  if (hour >= 22 || hour <= 4)  return 0.5;
  return 1.0;
}

/**
 * Weekend multiplier (Friday afternoon through Sunday).
 */
function getDayMultiplier(date) {
  const day = date.getDay(); // 0=Sun, 5=Fri, 6=Sat
  if (day === 0 || day === 6) return 1.2;
  if (day === 5) return 1.1;
  return 1.0;
}

/**
 * Adds bounded random noise: ±variance minutes.
 */
function jitter(base, variance) {
  return Math.max(1, Math.round(base + (Math.random() * 2 - 1) * variance));
}

/**
 * Generates wait times for a single airport.
 * @param {object} airport - airport definition
 * @param {Date}   now     - current datetime
 * @param {number} [nudge] - small extra randomisation on refresh (±nudge min)
 * @returns {{ standard: number, precheck: number }}
 */
function generateWaitTimes(airport, now, nudge = 0) {
  const timeMult = getTimeMultiplier(now);
  const dayMult  = getDayMultiplier(now);

  // Base wait: 18-min standard, 9-min precheck (before multipliers)
  const baseStandard = 18;
  const basePrecheck = 9;

  const standard = jitter(
    baseStandard * timeMult * dayMult * airport.busyFactor + nudge,
    4
  );
  const precheck = jitter(
    basePrecheck * timeMult * dayMult * (airport.busyFactor * 0.7) + nudge * 0.5,
    2
  );

  return { standard, precheck };
}

// ── State ───────────────────────────────────────────────────

let state = {
  airports: [],         // { ...airport, standard, precheck, prevStandard, color }
  filter:   'all',
  query:    '',
  sortByWait: false,
  lastUpdated: null,
};

// ── Color Classification ────────────────────────────────────

function classify(minutes) {
  if (minutes < 15) return 'green';
  if (minutes < 30) return 'yellow';
  return 'red';
}

function statusLabel(color) {
  if (color === 'green')  return 'Short Wait';
  if (color === 'yellow') return 'Moderate';
  return 'Long Wait';
}

// ── Trend Calculation ───────────────────────────────────────

function getTrend(current, previous) {
  if (previous === undefined) return 'flat';
  const delta = current - previous;
  if (delta > 2)  return 'up';
  if (delta < -2) return 'down';
  return 'flat';
}

// ── Data Initialisation / Refresh ──────────────────────────

function loadData(isRefresh = false) {
  const now = new Date();

  state.airports = AIRPORTS.map(airport => {
    const prev = isRefresh
      ? state.airports.find(a => a.code === airport.code)
      : undefined;

    const nudge = isRefresh ? (Math.random() * 6 - 3) : 0;
    const { standard, precheck } = generateWaitTimes(airport, now, nudge);
    const color = classify(standard);

    return {
      ...airport,
      standard,
      precheck,
      prevStandard: prev ? prev.standard : undefined,
      color,
    };
  });

  state.lastUpdated = now;
}

// ── Rendering ───────────────────────────────────────────────

function barWidth(minutes) {
  // Cap at 60 min = 100%
  return Math.min(100, Math.round((minutes / 60) * 100));
}

function trendIcon(trend) {
  if (trend === 'up') {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <polyline points="18 15 12 9 6 15"/>
    </svg>`;
  }
  if (trend === 'down') {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <polyline points="6 9 12 15 18 9"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
    <line x1="5" y1="12" x2="19" y2="12"/>
  </svg>`;
}

function trendLabel(trend) {
  if (trend === 'up')   return 'Increasing';
  if (trend === 'down') return 'Decreasing';
  return 'Stable';
}

function renderCard(airport) {
  const standardColor = classify(airport.standard);
  const precheckColor = classify(airport.precheck);
  const trend         = getTrend(airport.standard, airport.prevStandard);

  return `
    <div class="card ${airport.color}" data-code="${airport.code}" data-standard="${airport.standard}">
      <div class="card-header">
        <div>
          <div class="airport-code">${airport.code}</div>
          <div class="airport-info" style="margin-top:6px">
            <div class="airport-name">${airport.name}</div>
            <div class="airport-city">${airport.city}</div>
          </div>
        </div>
        <span class="status-badge ${airport.color}">${statusLabel(airport.color)}</span>
      </div>

      <div class="lanes">
        <!-- Standard Lane -->
        <div class="lane standard ${standardColor}">
          <div class="lane-label">
            <div class="lane-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <span class="lane-name">Standard</span>
          </div>
          <div class="lane-bar-wrap">
            <div class="lane-bar" style="width:${barWidth(airport.standard)}%"></div>
          </div>
          <span class="lane-time">${airport.standard} min</span>
        </div>

        <!-- TSA PreCheck Lane -->
        <div class="lane precheck ${precheckColor}">
          <div class="lane-label">
            <div class="lane-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <span class="lane-name">TSA Pre✓</span>
          </div>
          <div class="lane-bar-wrap">
            <div class="lane-bar" style="width:${barWidth(airport.precheck)}%"></div>
          </div>
          <span class="lane-time">${airport.precheck} min</span>
        </div>
      </div>

      <div class="card-footer">
        <div class="checkpoints-info">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="2" y="3" width="20" height="14" rx="2"/>
            <line x1="8" y1="21" x2="16" y2="21"/>
            <line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
          ${airport.checkpoints} checkpoint${airport.checkpoints !== 1 ? 's' : ''} open
        </div>
        <div class="trend ${trend}">
          ${trendIcon(trend)}
          ${trendLabel(trend)}
        </div>
      </div>
    </div>
  `;
}

function getFilteredAirports() {
  let airports = [...state.airports];

  // Text search
  if (state.query) {
    const q = state.query.toLowerCase();
    airports = airports.filter(a =>
      a.code.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.city.toLowerCase().includes(q)
    );
  }

  // Color filter
  if (state.filter !== 'all') {
    airports = airports.filter(a => a.color === state.filter);
  }

  // Sort
  if (state.sortByWait) {
    airports.sort((a, b) => b.standard - a.standard);
  }

  return airports;
}

function render() {
  const airports = getFilteredAirports();
  const grid     = document.getElementById('airport-grid');
  const noRes    = document.getElementById('no-results');

  if (airports.length === 0) {
    grid.innerHTML = '';
    noRes.style.display = 'block';
  } else {
    noRes.style.display = 'none';
    grid.innerHTML = airports.map(renderCard).join('');
  }

  updateStats();
  updateLastUpdated();
}

function updateStats() {
  const all = state.airports;

  const low    = all.filter(a => a.color === 'green').length;
  const medium = all.filter(a => a.color === 'yellow').length;
  const high   = all.filter(a => a.color === 'red').length;
  const avg    = Math.round(all.reduce((s, a) => s + a.standard, 0) / all.length);

  document.getElementById('stat-low').textContent    = low;
  document.getElementById('stat-medium').textContent = medium;
  document.getElementById('stat-high').textContent   = high;
  document.getElementById('stat-avg').textContent    = avg;
}

function updateLastUpdated() {
  if (!state.lastUpdated) return;

  const el  = document.getElementById('last-updated-text');
  const now = new Date();
  const diffSeconds = Math.round((now - state.lastUpdated) / 1000);

  if (diffSeconds < 10) {
    el.textContent = 'Updated just now';
  } else if (diffSeconds < 60) {
    el.textContent = `Updated ${diffSeconds}s ago`;
  } else {
    const mins = Math.round(diffSeconds / 60);
    el.textContent = `Updated ${mins}m ago`;
  }
}

// ── User Actions ────────────────────────────────────────────

function refreshData() {
  const btn  = document.getElementById('refresh-btn');
  const icon = document.getElementById('refresh-icon');
  btn.classList.add('spinning');
  btn.disabled = true;

  // Brief artificial delay for UX feedback
  setTimeout(() => {
    loadData(true);
    render();
    btn.classList.remove('spinning');
    btn.disabled = false;
  }, 600);
}

function filterAirports() {
  const input = document.getElementById('search-input');
  const clear = document.getElementById('search-clear');

  state.query = input.value.trim();
  clear.style.display = state.query ? 'flex' : 'none';
  render();
}

function clearSearch() {
  const input = document.getElementById('search-input');
  const clear = document.getElementById('search-clear');
  input.value = '';
  state.query = '';
  clear.style.display = 'none';
  render();
}

function setFilter(filter, el) {
  state.filter = filter;
  document.querySelectorAll('.pill[data-filter]').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  render();
}

let sortAsc = false;
function sortByWait() {
  state.sortByWait = !sortAsc;
  sortAsc = !sortAsc;
  render();
}

// ── Auto-refresh ────────────────────────────────────────────

// Tick the "last updated" counter every 15 seconds
setInterval(updateLastUpdated, 15_000);

// Auto-refresh data every 5 minutes
setInterval(() => {
  loadData(true);
  render();
}, 5 * 60 * 1000);

// ── Init ────────────────────────────────────────────────────

(function init() {
  loadData(false);
  render();
})();
