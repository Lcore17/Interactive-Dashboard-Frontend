# Interactive Dashboard Frontend

A modern, fully responsive analytics dashboard built with **pure HTML, CSS, and Vanilla JavaScript**—no frameworks, no backend required. Perfect for showcasing advanced frontend development skills.

**Live Demo:** [View on GitHub Pages](https://Lcore17.github.io/Interactive-Dashboard-Frontend)

![Dashboard Preview](https://img.shields.io/badge/Status-Production%20Ready-success?style=flat-square) ![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-yellow?style=flat-square)

---

## 🎯 Features

### Core Dashboard
- **Interactive Charts** powered by Chart.js:
  - Line chart (sales trends over time)
  - Bar chart (category performance)
  - Pie chart (user segment distribution)
- **KPI Summary Cards** with animated counters and period-over-period trend indicators
- **Smart Search** with full month name support ("january" → finds Jan 2026)
- **Advanced Filters:**
  - Date range picker (start/end month)
  - Category selector
  - Range presets (Last 3M, 6M, All)
  - Live dynamic filtering

### Additional Views
- **Reports Workspace:** Generate monthly summaries and schedule email reports
- **Analytics Playground:** Forecast revenue uplift with interactive slider
- **Settings Panel:** Toggle compact mode and reduced motion preferences

### Data & Export
- **CSV Export:** Download filtered data instantly
- **Performance Snapshot Table:** View monthly metrics at a glance
- **Insight Highlights:** Auto-generated business insights (top categories, segments, AOV)
- **Client-Side Only:** All data processing happens locally—no backend needed

### UX Enhancements
- **Dark/Light Theme Toggle** with persistent preference
- **Sidebar Collapse** on desktop, hamburger menu on mobile
- **Toast Notifications** for user feedback
- **Keyboard Shortcuts:**
  - `/` → Focus search
  - `D` → Toggle dark mode
  - `E` → Export CSV
  - `R` → Reset filters
- **Loading Skeleton** UI with shimmer animation
- **Empty/Error States** with helpful guidance
- **Fully Responsive** (desktop, tablet, mobile)

---

## 💻 Tech Stack

| Technology | Purpose |
|-----------|---------|
| **HTML5** | Semantic markup with ARIA labels |
| **CSS3** | Grid/Flexbox, CSS variables, animations, media queries |
| **JavaScript (ES6+)** | Modular state management, event handling, data processing |
| **Chart.js** | Interactive data visualizations |
| **LocalStorage API** | User preferences persistence |

**No dependencies** — just vanilla web technologies.

---

## 📁 Project Structure

```
.
├── index.html          # Main HTML markup (semantic, accessible)
├── styles.css          # Theme variables, layout, animations, responsive design
├── script.js           # Core app logic, state management, event handlers
├── data.js             # Mock data layer with filtering & aggregation logic
├── favicon.svg         # Modern gradient search icon favicon
└── README.md          # This file
```

### Key Architecture Decisions

- **Modular JS:** Pure functions for data transformation, view switching, UI updates
- **CSS Variables:** Single source of truth for colors, spacing, shadows
- **State Object:** Centralized app state with filters, theme, preferences
- **Mock Data:** Simulated API with async/await and request debouncing
- **No Build Step:** Ready to serve as-is from any static host

---

## 🚀 Getting Started

### Option 1: Local Development

```bash
# Clone the repository
git clone https://github.com/Lcore17/Interactive-Dashboard-Frontend.git
cd Interactive-Dashboard-Frontend

# Open in a local server (required for modules to work)
# Using Python 3
python -m http.server 8000

# Or using Node.js with http-server
npx http-server

# Visit http://localhost:8000
```

### Option 2: Direct File Open
Due to ES6 modules, the app must be served over HTTP. Simply opening `index.html` in a browser will fail.

---

## 🎨 Customization

### Update Colors
Edit CSS variables in `styles.css`:

```css
:root {
  --brand: #2563eb;        /* Primary blue */
  --accent: #f97316;       /* Orange highlight */
  --success: #16a34a;      /* Green for positive trends */
  --danger: #dc2626;       /* Red for negative trends */
  /* ... more variables */
}

[data-theme="dark"] {
  --brand: #60a5fa;        /* Light blue in dark mode */
  /* ... dark theme overrides */
}
```

### Modify Mock Data
Edit `data.js` to add/change:
- Data records and date ranges
- Categories and segments
- Summary calculations
- Simulated API response time

### Add New Views
1. Add HTML section in `index.html`
2. Create view-switching logic in `script.js`
3. Style in `styles.css` using existing variables

---

## 📊 Data Model

The app uses a modular data layer:

```javascript
// Simulated monthly records
{
  month: "2026-01",
  users: 1180,
  revenue: 42900,
  sales: 510,
  growth: 3.9,
  categories: { SaaS: 184, Commerce: 121, Services: 96, Enterprise: 109 },
  distribution: { Free: 59, Pro: 27, Enterprise: 14 }
}
```

**Data Processing Pipeline:**
- Filter by date range → Aggregate by category → Apply search → Calculate deltas → Render

All calculations happen client-side with no external API calls.

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `/` | Focus search bar |
| `D` | Toggle dark mode |
| `E` | Export CSV |
| `R` | Reset all filters |

Try them out for faster navigation!

---

## 🎯 Use Cases

- **Portfolio Project:** Demonstrate frontend mastery (HTML, CSS, JS)
- **Resume Showcase:** Show advanced UI/UX and state management skills
- **Learning Reference:** Study modular JS patterns, responsive design, accessibility
- **Starting Template:** Fork and adapt for your own analytics dashboard

---

## 🌐 Deployment

### GitHub Pages
```bash
# Push to main branch
git push origin main

# Enable GitHub Pages in repository settings:
# Settings → Pages → Source: main branch
# Your site will be live at: https://Lcore17.github.io/Interactive-Dashboard-Frontend
```

### Other Platforms
- **Netlify:** Drag & drop the project folder
- **Vercel:** Connect GitHub repo
- **Static Host:** Upload all files to any web server

---

## 📈 Performance Features

- ✅ **No Build Step:** Zero compilation overhead
- ✅ **Lightweight:** ~50KB total (uncompressed)
- ✅ **Fast Rendering:** Hardware-accelerated CSS animations
- ✅ **Debounced Search:** 250ms delay prevents excessive re-renders
- ✅ **Request Deduplication:** Race-safe async filtering
- ✅ **LocalStorage Cache:** Instant preference restoration

---

## ♿ Accessibility

- Semantic HTML5 (`<header>`, `<nav>`, `<main>`, `<article>`)
- ARIA labels for interactive elements
- Keyboard navigation support
- Reduced motion toggle (respects `prefers-reduced-motion`)
- Color contrast compliance (WCAG AA standard)
- Screen reader friendly structure

---

## 🐛 Troubleshooting

### Search not working on non-Dashboard views
**Expected behavior:** Search only filters dashboard data. Switching to Reports/Analytics/Settings will show a helpful message.

### Module loading error
**Solution:** The app must be served over HTTP. Use `python -m http.server` or similar.

### Charts not rendering
**Solution:** Ensure Chart.js CDN is loaded. Check browser console for errors.

### LocalStorage not persisting
**Solution:** Check if private/incognito mode is enabled. LocalStorage is disabled there.

---

## 🛠️ Future Enhancements

- [ ] Real API integration with async data fetching
- [ ] Data export to PDF format
- [ ] Collaborative filters (team workspace selection)
- [ ] Advanced date range picker (custom ranges)
- [ ] Email report scheduling mock
- [ ] Drag-to-reorder panels
- [ ] Custom dashboard builder

---

## 📝 License

MIT License © 2026 Lcore. Free to use, modify, and distribute.

---

## 🤝 Contributing

Found a bug or have a suggestion?

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 👨‍💻 Author

**Nikhi** — Frontend Developer  
📧 Connect on GitHub: [@Lcore17](https://github.com/Lcore17)

---

## 🙏 Acknowledgments

- Chart.js for excellent charting library
- Google Fonts (Manrope, Sora) for typography
- Inspired by modern SaaS dashboards (Vercel, Linear, Stripe)

---

**Built with ❤️ using vanilla web technologies**  
*No frameworks, no backend—pure frontend power.*
