import React from "react";

export default function KPICard({ label, value, sub, icon: Icon, color }) {
  return (
    <div className="kpi-card" style={{ "--accent": color }}>
      <div className="kpi-icon">
        <Icon size={20} />
      </div>
      <div className="kpi-body">
        <span className="kpi-label">{label}</span>
        <span className="kpi-value">{value}</span>
        {sub && <span className="kpi-sub">{sub}</span>}
      </div>
    </div>
  );
}
