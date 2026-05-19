import React, { useState, useMemo, useCallback } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { Upload, TrendingUp, ShoppingBag, DollarSign, BarChart2, Percent, RefreshCw } from "lucide-react";
import { generateDummyData, computeKPIs, getMonthlyTrend, getTopProducts, getCategoryBreakdown, getRegionBreakdown } from "./data/dummyData";
import { parseFile, fmt } from "./utils/fileParser";
import KPICard from "./components/KPICard";
import Filters from "./components/Filters";
import DataTable from "./components/DataTable";
import "./App.css";

const PALETTE = ["#6366f1", "#22d3ee", "#f59e0b", "#10b981", "#f43f5e"];
const INIT_FILTERS = { month: "All", region: "All", category: "All", product: "All" };

function applyFilters(data, f) {
  return data.filter(r =>
    (f.month === "All" || r.month === f.month) &&
    (f.region === "All" || r.region === f.region) &&
    (f.category === "All" || r.category === f.category) &&
    (f.product === "All" || r.product === f.product)
  );
}

export default function App() {
  const [rawData, setRawData] = useState(() => generateDummyData());
  const [filters, setFilters] = useState(INIT_FILTERS);
  const [activeTab, setActiveTab] = useState("overview");
  const [dragging, setDragging] = useState(false);
  const [fileLabel, setFileLabel] = useState("Built-in dummy data loaded");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const filtered = useMemo(() => applyFilters(rawData, filters), [rawData, filters]);
  const kpis = useMemo(() => computeKPIs(filtered), [filtered]);
  const monthlyTrend = useMemo(() => getMonthlyTrend(filtered), [filtered]);
  const topProducts = useMemo(() => getTopProducts(filtered, 5), [filtered]);
  const categoryData = useMemo(() => getCategoryBreakdown(filtered), [filtered]);
  const regionData = useMemo(() => getRegionBreakdown(filtered), [filtered]);

  const handleFile = useCallback(async (file) => {
    setLoading(true); setError("");
    try {
      const parsed = await parseFile(file);
      if (!parsed.length) throw new Error("No valid rows found.");
      setRawData(parsed);
      setFilters(INIT_FILTERS);
      setFileLabel(`${file.name} (${parsed.length} rows)`);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const loadDummy = () => {
    setRawData(generateDummyData());
    setFilters(INIT_FILTERS);
    setFileLabel("Built-in dummy data loaded");
    setError("");
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="custom-tooltip">
        <p className="tt-label">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>
            {p.name}: {p.name === "units" ? Number(p.value).toLocaleString() : fmt(p.value)}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <div className="logo"><BarChart2 size={22} />SalesLens</div>
          <span className="file-label">{fileLabel}</span>
        </div>
        <nav className="tabs">
          {["overview", "products", "table"].map(t => (
            <button key={t} className={activeTab === t ? "tab active" : "tab"} onClick={() => setActiveTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </nav>
      </header>

      <div
        className={`upload-zone ${dragging ? "drag-over" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <Upload size={15} />
        <span>Drop CSV / Excel here or</span>
        <label className="upload-btn">
          Browse
          <input type="file" accept=".csv,.xlsx,.xls" hidden onChange={e => { if (e.target.files[0]) handleFile(e.target.files[0]); }} />
        </label>
        <button className="reset-dummy-btn" onClick={loadDummy}>
          <RefreshCw size={13} /> Demo Data
        </button>
        {loading && <span className="loading-dot">Parsing…</span>}
        {error && <span className="err">{error}</span>}
      </div>

      <Filters data={rawData} filters={filters} setFilters={setFilters} />

      <section className="kpi-row">
        <KPICard label="Total Revenue" value={fmt(kpis.totalRevenue)} icon={DollarSign} color="#6366f1" />
        <KPICard label="Total Profit" value={fmt(kpis.totalProfit)} sub={`${kpis.profitMargin}% margin`} icon={TrendingUp} color="#10b981" />
        <KPICard label="Units Sold" value={kpis.totalUnits.toLocaleString()} icon={ShoppingBag} color="#f59e0b" />
        <KPICard label="Avg Discount" value={`${kpis.avgDiscount}%`} icon={Percent} color="#f43f5e" />
      </section>

      {activeTab === "overview" && (
        <div className="charts-grid">
          <div className="chart-card wide">
            <h3>Revenue & Profit Trend</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" />
                <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis tickFormatter={v => fmt(v)} tick={{ fill: "#94a3b8", fontSize: 11 }} width={80} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} dot={false} name="Revenue" />
                <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} dot={false} name="Profit" strokeDasharray="5 3" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Category Breakdown</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={categoryData} dataKey="revenue" nameKey="category" cx="50%" cy="50%" outerRadius={80} label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {categoryData.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                </Pie>
                <Tooltip formatter={v => fmt(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Revenue by Region</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={regionData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" horizontal={false} />
                <XAxis type="number" tickFormatter={v => fmt(v)} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis type="category" dataKey="region" tick={{ fill: "#94a3b8", fontSize: 12 }} width={55} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" radius={[0, 4, 4, 0]}>
                  {regionData.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Monthly Units Sold</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" />
                <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="units" name="units" fill="#22d3ee" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === "products" && (
        <div className="charts-grid">
          <div className="chart-card wide">
            <h3>Top 5 Products by Revenue</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topProducts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" horizontal={false} />
                <XAxis type="number" tickFormatter={v => fmt(v)} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis type="category" dataKey="product" tick={{ fill: "#94a3b8", fontSize: 11 }} width={140} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" radius={[0, 6, 6, 0]}>
                  {topProducts.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card wide">
            <h3>Units vs Revenue — Top Products</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topProducts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" />
                <XAxis dataKey="product" tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <YAxis yAxisId="left" tickFormatter={v => fmt(v)} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar yAxisId="left" dataKey="revenue" name="Revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="units" name="units" fill="#22d3ee" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === "table" && (
        <div className="table-section">
          <div className="table-header-row">
            <h3>Transaction Records <span className="row-count">{filtered.length} rows</span></h3>
          </div>
          <DataTable data={filtered} />
        </div>
      )}

      <footer className="footer">
        Sales &amp; Revenue Dashboard · React + Recharts · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
