// ============================================================
// Header.jsx — Top navigation bar
// Simple presentational component — no state, just markup.
// ============================================================

function Header() {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="logo">
          <span className="logo-icon">◈</span>
          <span className="logo-text">ProfitLens</span>
        </div>
        <nav className="header-nav">
          <span className="nav-badge">AWS Amplify</span>
          <span className="nav-badge">DynamoDB</span>
          <span className="nav-badge">Spring Boot</span>
        </nav>
      </div>
    </header>
  );
}

export default Header;
