import Papa from "papaparse";
import * as XLSX from "xlsx";

export function parseFile(file) {
  return new Promise((resolve, reject) => {
    const ext = file.name.split(".").pop().toLowerCase();

    if (ext === "csv") {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: (results) => {
          resolve(normalizeRows(results.data));
        },
        error: reject,
      });
    } else if (ext === "xlsx" || ext === "xls") {
      const reader = new FileReader();
      reader.onload = (e) => {
        const wb = XLSX.read(e.target.result, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(ws, { defval: "" });
        resolve(normalizeRows(json));
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    } else {
      reject(new Error("Unsupported file type. Use CSV, XLS, or XLSX."));
    }
  });
}

function normalizeRows(rows) {
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return rows.map((r, i) => {
    const revenue = Number(r.revenue || r.Revenue || r.sales || r.Sales || 0);
    const profit = Number(r.profit || r.Profit || Math.round(revenue * 0.25));
    const units = Number(r.units || r.Units || r.quantity || r.Quantity || 1);
    const monthRaw = r.month || r.Month || r.date || r.Date || "";
    let month = String(monthRaw).slice(0, 3);
    if (!months.includes(month)) month = months[i % 12];
    const monthIndex = months.indexOf(month) + 1;

    return {
      month,
      monthIndex,
      product: r.product || r.Product || r.item || r.Item || `Product ${i + 1}`,
      category: r.category || r.Category || "General",
      region: r.region || r.Region || "Central",
      salesRep: r.salesRep || r.sales_rep || r.SalesRep || "—",
      units,
      price: Number(r.price || r.Price || (units ? Math.round(revenue / units) : 0)),
      discount: Number(r.discount || r.Discount || 0),
      revenue,
      profit,
    };
  }).filter(r => r.revenue > 0 || r.units > 0);
}

export function fmt(n) {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)}Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)}L`;
  return `₹${Number(n).toLocaleString("en-IN")}`;
}
