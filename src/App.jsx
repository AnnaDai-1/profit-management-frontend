// ============================================================
// App.jsx — The ROOT of your entire React application
//
// Think of this as the "main hallway" of your house.
// Every room (component) branches off from here.
//
// React works by building a TREE of components:
//   App
//   ├── Header
//   ├── FileUpload
//   ├── Dashboard
//   │   ├── ProfitChart
//   │   └── SummaryCards
//   └── ShippingTable
//
// When you run "npm start", React renders THIS file first.
// ============================================================

import { useState } from "react";
import Header from "./components/Header";
import FileUpload from "./components/FileUpload";
import Dashboard from "./components/Dashboard";
import "./App.css";

function App() {
  // ── STATE ──────────────────────────────────────────────────
  // "State" is data that can CHANGE over time.
  // When state changes, React automatically re-renders the UI.
  //
  // useState(null) means: start with no data.
  // profitData will hold the JSON response from our Spring Boot API.
  // setprofitData is the ONLY way to update it.
  const [profitData, setProfitData] = useState(null);

  // Are we waiting for the API to respond? Show a loading spinner.
  const [loading, setLoading] = useState(false);

  // If something goes wrong, store the error message here.
  const [error, setError] = useState(null);

  // ── EVENT HANDLER ──────────────────────────────────────────
  // This function is called by FileUpload when the user picks a file.
  // It receives the parsed profit data from the API.
  //
  // Why pass this DOWN to FileUpload?
  // Because FileUpload is the one that talks to the API.
  // After it gets the response, it tells App about it.
  // This pattern is called "lifting state up".
  const handleDataReceived = (data) => {
    setProfitData(data);  // Store the API response
    setError(null);       // Clear any previous errors
  };

  const handleError = (msg) => {
    setError(msg);
    setProfitData(null);
  };

  // ── RENDER ─────────────────────────────────────────────────
  // JSX looks like HTML but it's actually JavaScript.
  // Rules:
  //   - className instead of class (class is a reserved JS word)
  //   - Every tag must be closed: <div></div> or <div/>
  //   - You can embed JS with {curly braces}
  return (
    <div className="app">
      <Header />

      <main className="main-content">
        {/* FileUpload gets two "props" — functions it can call */}
        <FileUpload
          onDataReceived={handleDataReceived}
          onError={handleError}
          setLoading={setLoading}
        />

        {/* Conditional rendering: only show if there's an error */}
        {error && (
          <div className="error-banner">
            ⚠️ {error}
          </div>
        )}

        {/* Show a spinner while waiting for API */}
        {loading && (
          <div className="loading">
            <div className="spinner" />
            <p>Analyzing your data...</p>
          </div>
        )}

        {/* Show the dashboard only when we have data */}
        {profitData && !loading && (
          <Dashboard data={profitData} />
        )}

        {/* Default empty state when no file uploaded yet */}
        {!profitData && !loading && !error && (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h2>Upload your Excel file to begin</h2>
            <p>Supports .xlsx and .xls formats with shipping & pricing data</p>
          </div>
        )}
      </main>
    </div>
  );
}

// Every component file MUST export itself so other files can import it.
export default App;
