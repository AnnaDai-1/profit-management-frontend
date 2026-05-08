// ============================================================
// SummaryCard.jsx — A single metric card
//
// This is a "dumb" or "presentational" component.
// It has NO state, NO logic — it just displays what it receives.
// Props are its only input. This makes it easy to test and reuse.
// ============================================================

function SummaryCard({ title, value, subtitle, accent }) {
  return (
    <div className={`summary-card accent-${accent}`}>
      <p className="card-title">{title}</p>
      <p className="card-value">{value}</p>
      <p className="card-subtitle">{subtitle}</p>
    </div>
  );
}

export default SummaryCard;
