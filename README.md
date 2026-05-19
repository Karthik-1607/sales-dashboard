# SalesLens — Sales & Revenue Analysis Dashboard

A production-grade, interactive sales analytics dashboard built with **React + Vite + Recharts**. Supports CSV/Excel upload and ships with realistic built-in dummy data.

---

## Features

| Feature | Detail |
|---|---|
| **File Import** | Drag & drop or browse — CSV, XLS, XLSX |
| **Built-in Data** | 120-row dummy dataset (12 months x 10 products) |
| **KPI Cards** | Total Revenue, Profit, Units Sold, Avg Discount |
| **Filters / Slicers** | Month, Region, Category, Product — all reactive |
| **Revenue & Profit Trend** | Line chart — monthly view |
| **Category Breakdown** | Pie chart |
| **Region Revenue** | Horizontal bar chart |
| **Units Sold** | Monthly bar chart |
| **Top Products** | Revenue ranking + Units vs Revenue dual-axis |
| **Data Table** | Sortable columns, paginated, 10 rows/page |

---

## Tech Stack

- **React 18** + **Vite**
- **Recharts** — charting
- **PapaParse** — CSV parsing
- **SheetJS (xlsx)** — Excel parsing
- **Lucide React** — icons

---

## Getting Started

```bash
git clone https://github.com/YOUR_USERNAME/sales-dashboard.git
cd sales-dashboard
npm install
npm run dev
```

Open http://localhost:5173

### Build for Production

```bash
npm run build
npm run preview
```

---

## File Upload Format

CSV/Excel columns (case-insensitive):

| Column | Required | Notes |
|---|---|---|
| revenue | Yes | Numeric |
| product | Recommended | Product name |
| month | Recommended | Jan-Dec |
| category | Optional | Category label |
| region | Optional | Sales region |
| units | Optional | Units sold |
| profit | Optional | Auto-calc at 25% if absent |
| discount | Optional | Percentage |
| salesRep | Optional | Rep name |

---

## Project Structure

```
sales-dashboard/
├── src/
│   ├── components/
│   │   ├── KPICard.jsx
│   │   ├── Filters.jsx
│   │   └── DataTable.jsx
│   ├── data/
│   │   └── dummyData.js
│   ├── utils/
│   │   └── fileParser.js
│   ├── App.jsx
│   └── App.css
├── index.html
├── vite.config.js
└── package.json
```

---

## License

MIT
