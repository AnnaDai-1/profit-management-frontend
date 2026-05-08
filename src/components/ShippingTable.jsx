// ============================================================
// ShippingTable.jsx — Sortable table of shipping records
//
// KEY CONCEPTS:
//   - useState for sort column and direction
//   - useMemo for the sorted data (avoid re-sorting every render)
//   - Controlled component pattern for sorting
// ============================================================

import { useState, useMemo } from "react";

function ShippingTable({ records }) {
  // Which column are we sorting by? null = original order
  const [sortKey, setSortKey] = useState(null);
  // "asc" = smallest to largest, "desc" = largest to smallest
  const [sortDir, setSortDir] = useState("asc");

  // ── SORTING LOGIC ─────────────────────────────────────────
  const handleSort = (key) => {
    if (sortKey === key) {
      // If already sorting by this column, flip direction
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      // New column: sort ascending by default
      setSortKey(key);
      setSortDir("asc");
    }
  };

  // useMemo: only re-sort when records, sortKey, or sortDir changes
  const sortedRecords = useMemo(() => {
    if (!sortKey) return records;

    return [...records].sort((a, b) => {
      const aVal = a[sortKey] ?? "";
      const bVal = b[sortKey] ?? "";

      // Numbers sort differently than strings
      if (typeof aVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      }
      return sortDir === "asc"
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [records, sortKey, sortDir]);

  // Helper: show ↑ or ↓ arrow next to the active sort column
  const sortIndicator = (key) => {
    if (sortKey !== key) return " ↕";
    return sortDir === "asc" ? " ↑" : " ↓";
  };

  return (
    <div className="table-section">
      <h3>Shipping Records</h3>
      <p className="chart-sub">{records.length} records — click a column header to sort</p>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              {/* Each header is clickable — onClick triggers handleSort */}
              <th onClick={() => handleSort("productName")}>
                Product{sortIndicator("productName")}
              </th>
              <th onClick={() => handleSort("date")}>
                Date{sortIndicator("date")}
              </th>
              <th onClick={() => handleSort("quantity")}>
                Qty{sortIndicator("quantity")}
              </th>
              <th onClick={() => handleSort("revenue")}>
                Revenue{sortIndicator("revenue")}
              </th>
              <th onClick={() => handleSort("cost")}>
                Cost{sortIndicator("cost")}
              </th>
              <th onClick={() => handleSort("profit")}>
                Profit{sortIndicator("profit")}
              </th>
              <th>Carrier</th>
            </tr>
          </thead>
          <tbody>
            {sortedRecords.map((record, index) => {
              const profit = (record.revenue || 0) - (record.cost || 0);
              return (
                // "key" prop is required when rendering a list.
                // It helps React identify which items changed.
                // Use a unique ID if available, otherwise index.
                <tr key={record.id || index}>
                  <td>{record.productName}</td>
                  <td>{record.date}</td>
                  <td>{record.quantity}</td>
                  <td>${(record.revenue || 0).toLocaleString()}</td>
                  <td>${(record.cost || 0).toLocaleString()}</td>
                  {/* Dynamic className changes cell color based on value */}
                  <td className={profit >= 0 ? "positive" : "negative"}>
                    ${profit.toLocaleString()}
                  </td>
                  <td>{record.carrier || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ShippingTable;
