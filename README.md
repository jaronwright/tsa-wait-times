# TSA Wait Times

A real-time TSA security checkpoint wait time tracker for major US airports. Dark-themed dashboard with color-coded wait indicators, PreCheck lane tracking, and realistic time-of-day modeling.

![Preview](screenshot.png)

---

## Features

- **12 major US airports** — ORD, MDW, LAX, JFK, ATL, DFW, DEN, SFO, MIA, BOS, SEA, LAS
- **Dual lane tracking** — Standard and TSA PreCheck wait times per airport
- **Color-coded status** — Green (<15 min), Orange (15–30 min), Red (>30 min)
- **Visual wait bars** — Progress bars proportional to wait time
- **Trend indicators** — Shows if waits are increasing, decreasing, or stable
- **Smart filtering** — Filter by wait severity or search by airport code/name/city
- **Sort by wait time** — Quickly surface the busiest airports
- **Realistic wait modeling** — Times vary by time-of-day and day-of-week (peak hours, weekends)
- **Auto-refresh** — Data refreshes every 5 minutes automatically; manual refresh available
- **Live stats bar** — At-a-glance summary: low/moderate/high counts and average wait
- **Zero dependencies** — Pure HTML, CSS, and vanilla JavaScript

---

## Getting Started

No build step required. Just open `index.html` in any modern browser:

```bash
open index.html
```

Or serve it locally:

```bash
# Python
python3 -m http.server 8000

# Node.js
npx serve .
```

Then visit `http://localhost:8000`.

---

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

---

## Wait Time Model

Times are simulated using a realistic model that accounts for:

- **Time of day** — Peak periods: 5–8 AM (1.6x), 11 AM–1 PM (1.4x), 3–6 PM (1.3x). Late night (10 PM–4 AM) drops to 0.5x.
- **Day of week** — Weekends add a 1.2x multiplier; Fridays add 1.1x.
- **Airport-specific busy factor** — Larger hubs have higher baseline waits.
- **Random jitter** — Variance on each refresh for realism.
- **TSA PreCheck** — Always roughly 40% faster than standard.

> **Note:** This app uses simulated data. There is no official public TSA wait time API. For actual current wait times, check the TSA app or MyTSA.

---

## Project Structure

```
tsa-wait-times/
├── index.html        # App markup
├── styles.css        # Dark theme styles
├── app.js            # Wait time logic and rendering
├── screenshot.png    # App preview
└── README.md         # This file
```

---

## License

MIT
