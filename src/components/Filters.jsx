import React from "react";

export default function Filters({ data, filters, setFilters }) {
  const unique = (key) => ["All", ...new Set(data.map((r) => r[key]))];

  const months = ["All","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const regions = unique("region");
  const categories = unique("category");
  const products = unique("product");

  const sel = (key, val) => setFilters((f) => ({ ...f, [key]: val }));

  return (
    <div className="filters-bar">
      <FilterSelect label="Month" options={months} value={filters.month} onChange={(v) => sel("month", v)} />
      <FilterSelect label="Region" options={regions} value={filters.region} onChange={(v) => sel("region", v)} />
      <FilterSelect label="Category" options={categories} value={filters.category} onChange={(v) => sel("category", v)} />
      <FilterSelect label="Product" options={products} value={filters.product} onChange={(v) => sel("product", v)} />
      <button className="reset-btn" onClick={() => setFilters({ month: "All", region: "All", category: "All", product: "All" })}>
        Reset
      </button>
    </div>
  );
}

function FilterSelect({ label, options, value, onChange }) {
  return (
    <label className="filter-group">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}
