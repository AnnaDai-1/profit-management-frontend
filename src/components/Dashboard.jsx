// ============================================================
// Dashboard.jsx — Displays the profit analysis results
//
// KEY CONCEPTS:
//   - Props: "data" is passed in from App.jsx
//   - Recharts: a React charting library
//   - useMemo: optimization — only recalculate when data changes
//   - Derived data: computing totals/stats FROM the raw API data
// ============================================================

import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from "recharts";
import SummaryCard from "./SummaryCard";
import ShippingTable from "./ShippingTable";

// Color palette for the pie chart slices
const PIE_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

function Dashboard({ data }) {
  // ── useMemo ─────────────────────────────────────────────────
  // useMemo caches a computed value and only recalculates when
  // the dependency (data) changes.
  //
  // Without useMemo: these calculations run on EVERY re-render
  // (which can happen dozens of times per second on interactions).
  // With useMemo: they only run when "data" actually changes.
  const stats = useMemo(() => {
    if (!data || !data.records) return null;

    const records = data.records;

    // Total revenue = sum of all (price × quantity)
    const totalRevenue = records.reduce(
      (sum, r) => sum + (r.revenue || 0), 0
    );

    // Total cost = sum of all (cost × quantity)
    const totalCost = records.reduce(
      (sum, r) => sum + (r.cost || 0), 0
    );

    const totalProfit = totalRevenue - totalCost;

    // Profit margin as percentage
    const margin = totalRevenue > 0
      ? ((totalProfit / totalRevenue) * 100).toFixed(1)
      : 0;

    // Group profits by product for the bar chart
    const byProduct = records.reduce((acc, r) => {
      const name = r.productName || "Unknown";
      if (!acc[name]) acc[name] = { product: name, profit: 0, revenue: 0 };
      acc[name].profit += (r.revenue - r.cost) || 0;
      acc[name].revenue += r.revenue || 0;
      return acc;
    }, {});

    // Group by date for the line chart (trend over time)
    const byDate = records.reduce((acc, r) => {
      const date = r.date ? r.date.substring(0, 7) : "Unknown"; // YYYY-MM
      if (!acc[date]) acc[date] = { date, profit: 0 };
      acc[date].profit += (r.revenue - r.cost) || 0;
      return acc;
    }, {});

    return {
      totalRevenue,
      totalCost,
      totalProfit,
      margin,
      byProduct: Object.values(byProduct).slice(0, 10), // Top 10 products
      byDate: Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date)),
      recordCount: records.length,
    };
  }, [data]); // Only recalculate when "data" changes

  if (!stats) return <p>No data available.</p>;

  return (
    <div className="dashboard">
      {/* ── SUMMARY CARDS ──────────────────────────────────── */}
      {/* Each card shows one key metric */}
      <section className="cards-row">
        <SummaryCard
          title="Total Revenue"
          value={`$${stats.totalRevenue.toLocaleString()}`}
          subtitle="Gross sales"
          accent="blue"
        />
        <SummaryCard
          title="Total Cost"
          value={`$${stats.totalCost.toLocaleString()}`}
          subtitle="All expenses"
          accent="red"
        />
        <SummaryCard
          title="Net Profit"
          value={`$${stats.totalProfit.toLocaleString()}`}
          subtitle={stats.totalProfit >= 0 ? "You're in the green" : "Net loss"}
          accent={stats.totalProfit >= 0 ? "green" : "red"}
        />
        <SummaryCard
          title="Profit Margin"
          value={`${stats.margin}%`}
          subtitle={`Across ${stats.recordCount} records`}
          accent="purple"
        />
      </section>

      {/* ── CHARTS ─────────────────────────────────────────── */}
      <section className="charts-grid">

        {/* BAR CHART: Profit by product */}
        <div className="chart-card">
          <h3>Profit by Product</h3>
          <p className="chart-sub">Compare margins across your product line</p>
          {/*
            ResponsiveContainer makes the chart fill its parent div's width.
            Without it, you'd have to specify a fixed pixel width.
          */}
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.byProduct} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              {/* dataKey maps to the property name in your data objects */}
              <XAxis
                dataKey="product"
                angle={-35}
                textAnchor="end"
                tick={{ fontSize: 11 }}
              />
              <YAxis
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                tick={{ fontSize: 11 }}
              />
              <Tooltip
                formatter={(value) => [`$${value.toLocaleString()}`, ""]}
              />
              <Legend />
              <Bar dataKey="profit" name="Profit" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* LINE CHART: Profit trend over time */}
        <div className="chart-card">
          <h3>Profit Trend</h3>
          <p className="chart-sub">Monthly profit over time</p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={stats.byDate} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                tick={{ fontSize: 11 }}
              />
              <Tooltip formatter={(v) => [`$${v.toLocaleString()}`, "Profit"]} />
              <Line
                type="monotone"
                dataKey="profit"
                stroke="#6366f1"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#6366f1" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* PIE CHART: Revenue share by product */}
        <div className="chart-card">
          <h3>Revenue Distribution</h3>
          <p className="chart-sub">Share of total revenue per product</p>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={stats.byProduct}
                dataKey="revenue"
                nameKey="product"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {/* Map each slice to a color from PIE_COLORS */}
                {stats.byProduct.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={PIE_COLORS[index % PIE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* ── DATA TABLE ────────────────────────────────────── */}
      {/* Shows the raw records with sorting */}
      <ShippingTable records={data.records} />
    </div>
  );
}

export default Dashboard;
