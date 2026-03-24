# TSA Wait Times

A beautiful, real-time TSA security checkpoint wait time tracker for major US airports. Built as a single-page web app with a dark theme, color-coded wait indicators, and realistic time-of-day modeling.

![Dark theme airport cards with color-coded wait times](https://img.shields.io/badge/theme-dark-1a1a2e?style=flat-square) ![Airports covered](https://img.shields.io/badge/airports-12-3b82f6?style=flat-square) ![No dependencies](https://img.shields.io/badge/dependencies-none-22c55e?style=flat-square)

## Features

- **12 major US airports** — ORD, MDW, LAX, JFK, ATL, DFW, DEN, SFO, MIA, BOS, SEA, LAS
- **Dual lane tracking** — Standard and TSA PreCheck wait times per airport
- **Color-coded status** — Green (<15 min), Yellow (15–30 min), Red (>30 min)
- **Visual wait bars** — Progress bars proportional to wait time
- **Trend indicators** — Shows if waits are increasing, decreasing, or stable
- **Smart filtering** — Filter by wait severity or search by airport code/name/city
- **Sort by wait time** — Quickly surface the busiest airports
- **Realistic wait modeling** — Times vary by time-of-day and day-of-week (peak hours, weekends)
- **Auto-refresh** — Data refreshes every 5 minutes automatically; manual refresh available
- **Live stats bar** — At-a-glance summary: # low/moderate/high airports, average wait
- **Zero dependencies** — Pure HTML, CSS, and vanilla JavaScript

## Airports

| Code | Airport | City |
|------|---------|------|
| ATL | Hartsfield-Jackson Atlanta Int'l | Atlanta, GA |
| LAX | Los Angeles International | Los Angeles, CA |
| ORD | O'Hare International | Chicago, IL |
| DFW | Dallas/Fort Worth International | Dallas, TX |
| DEN | Denver International | Denver, CO |
| JFK | John F. Kennedy International | New York, NY |
| SFO | San Francisco International | San Francisco, CA |
| SEA | Seattle-Tacoma International | Seattle, WA |
| LAS | Harry Reid International | Las Vegas, NV |
| MIA | Miami International | Miami, FL |
| BOS | Logan International | Boston, MA |
| MDW | Chicago Midway International | Chicago, IL |

## Wait Time Model

Wait times are simulated using a realistic model that accounts for:

- **Time of day** — Peak periods: 5–8 AM (1.6×), 11 AM–1 PM (1.4×), 3–6 PM (1.3×). Late night (10 PM–4 AM) runs at 0.5×.
- **Day of week** — Weekends add a 1.2× multiplier; Fridays add 1.1×.
- **Airport-specific busy factor** — Larger/busier hubs have higher baseline waits.
- **Random jitter** — ±4 min variance on standard, ±2 min on PreCheck for realism.
- **TSA PreCheck** — Always ~40% faster than the standard lane.

> **Note:** This app uses simulated data. There is no official public TSA wait time API. For actual wait times, check the TSA app or MyTSA.

## Usage

No build step required. Just open `index.html` in any modern browser:

```bash
open index.html
```

Or serve it locally:

```bash
# Python
python3 -m http.server 8000

# Node.js (npx)
npx serve .
```

Then visit `http://localhost:8000`.

## Project Structure

```
tsa-wait-times/
├── index.html    # Application markup
├── styles.css    # Dark theme styles
├── app.js        # Wait time logic and UI rendering
└── README.md     # This file
```

## License

MIT
