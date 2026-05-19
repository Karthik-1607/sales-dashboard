import React, { useState } from "react";
import { fmt } from "../utils/fileParser";

const COLS = [
  { key: "month", label: "Month" },
  { key: "product", label: "Product" },
  { key: "category", label: "Category" },
  { key: "region", label: "Region" },
  { key: "salesRep", label: "Sales Rep" },
  { key: "units", label: "Units" },
  { key: "revenue", label: "Revenue" },
  { key: "profit", label: "Profit" },
  { key: "discount", label: "Disc%" },
];

export default function DataTable({ data }) {
  const [sort, setSort] = useState({ key: "revenue", dir: -1 });
  const [page, setPage] = useState(0);
  const PER = 10;

  const sorted = [...data].sort((a, b) => sort.dir * (a[sort.key] > b[sort.key] ? 1 : -1));
  const pages = Math.ceil(sorted.length / PER);
  const rows = sorted.slice(page * PER, page * PER + PER);

  const toggleSort = (key) => {
    setSort((s) => ({ key, dir: s.key === key ? -s.dir : -1 }));
    setPage(0);
  };

  return (
    <div className="table-wrap">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {COLS.map((c) => (
                <th key={c.key} onClick={() => toggleSort(c.key)} className={sort.key === c.key ? "active-col" : ""}>
                  {c.label} {sort.key === c.key ? (sort.dir === -1 ? "↓" : "↑") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{r.month}</td>
                <td>{r.product}</td>
                <td><span className="badge">{r.category}</span></td>
                <td>{r.region}</td>
                <td>{r.salesRep}</td>
                <td>{r.units.toLocaleString()}</td>
                <td className="num">{fmt(r.revenue)}</td>
                <td className="num profit">{fmt(r.profit)}</td>
                <td>{r.discount}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="pagination">
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span>{page + 1} / {pages}</span>
          <button disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
