const products = [
  "Premium Laptop", "Wireless Headphones", "Smart Watch", "Gaming Console",
  "4K Monitor", "Mechanical Keyboard", "USB-C Hub", "Webcam Pro",
  "Desk Speaker", "Portable SSD"
];

const regions = ["North", "South", "East", "West", "Central"];
const categories = ["Electronics", "Accessories", "Peripherals", "Storage", "Audio"];
const salesReps = ["Arjun Sharma", "Priya Patel", "Ravi Kumar", "Sneha Reddy", "Vikram Singh"];

function rnd(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateDummyData() {
  const rows = [];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  for (let m = 0; m < 12; m++) {
    for (let p = 0; p < products.length; p++) {
      const units = rnd(20, 300);
      const price = rnd(500, 80000);
      const discount = rnd(0, 20);
      const revenue = Math.round(units * price * (1 - discount / 100));
      rows.push({
        month: months[m],
        monthIndex: m + 1,
        product: products[p],
        category: categories[p % categories.length],
        region: regions[p % regions.length],
        salesRep: salesReps[p % salesReps.length],
        units,
        price,
        discount,
        revenue,
        profit: Math.round(revenue * rnd(15, 40) / 100),
      });
    }
  }
  return rows;
}

export function computeKPIs(data) {
  const totalRevenue = data.reduce((s, r) => s + r.revenue, 0);
  const totalUnits = data.reduce((s, r) => s + r.units, 0);
  const totalProfit = data.reduce((s, r) => s + r.profit, 0);
  const avgDiscount = (data.reduce((s, r) => s + r.discount, 0) / (data.length || 1)).toFixed(1);
  const profitMargin = totalRevenue ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;

  return { totalRevenue, totalUnits, totalProfit, avgDiscount, profitMargin };
}

export function getMonthlyTrend(data) {
  const map = {};
  data.forEach(r => {
    if (!map[r.month]) map[r.month] = { month: r.month, revenue: 0, profit: 0, units: 0, idx: r.monthIndex };
    map[r.month].revenue += r.revenue;
    map[r.month].profit += r.profit;
    map[r.month].units += r.units;
  });
  return Object.values(map).sort((a, b) => a.idx - b.idx);
}

export function getTopProducts(data, n = 5) {
  const map = {};
  data.forEach(r => {
    if (!map[r.product]) map[r.product] = { product: r.product, revenue: 0, units: 0 };
    map[r.product].revenue += r.revenue;
    map[r.product].units += r.units;
  });
  return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, n);
}

export function getCategoryBreakdown(data) {
  const map = {};
  data.forEach(r => {
    if (!map[r.category]) map[r.category] = { category: r.category, revenue: 0 };
    map[r.category].revenue += r.revenue;
  });
  return Object.values(map);
}

export function getRegionBreakdown(data) {
  const map = {};
  data.forEach(r => {
    if (!map[r.region]) map[r.region] = { region: r.region, revenue: 0, units: 0 };
    map[r.region].revenue += r.revenue;
    map[r.region].units += r.units;
  });
  return Object.values(map);
}
