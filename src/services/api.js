// ============================================================
// services/api.js — All HTTP calls to your Spring Boot backend
//
// WHY separate this into its own file?
//   Single Responsibility Principle: this file ONLY handles
//   talking to the API. If the API URL changes, you update
//   ONE file, not every component that uses it.
//
// KEY CONCEPTS:
//   - fetch()     : built-in browser function to make HTTP requests
//   - async/await : syntax for handling promises (async operations)
//   - FormData    : special object to send files over HTTP
//   - Environment variables: how to store config without hardcoding
// ============================================================

// ── BASE URL ───────────────────────────────────────────────
// import.meta.env.VITE_API_URL reads from your .env file.
// In development: http://localhost:8080
// In production:  your deployed Spring Boot URL
//
// NEVER hardcode URLs like "http://localhost:8080" directly —
// you'd have to change it in every file before deploying.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

// ── UPLOAD EXCEL FILE ──────────────────────────────────────
// Sends the Excel file to POST /api/profits/upload
// Returns: parsed profit analysis JSON from the server
export async function uploadExcelFile(file) {
  // FormData is like a "package" that wraps the file for HTTP transport.
  // The server reads it as "multipart/form-data" — a standard file upload format.
  const formData = new FormData();
  formData.append("file", file); // "file" must match @RequestParam("file") in Spring Boot

  // fetch() returns a Promise — it doesn't block, just schedules the work.
  // "await" pauses THIS function until fetch completes, but the browser keeps running.
  const response = await fetch(`${BASE_URL}/api/profits/upload`, {
    method: "POST",
    // NOTE: Do NOT set Content-Type header manually when using FormData.
    // The browser sets it automatically with the correct "boundary" string.
    body: formData,
  });

  // HTTP status codes:
  //   200-299 = success
  //   400     = bad request (wrong file format, missing data)
  //   500     = server error (bug in Spring Boot)
  if (!response.ok) {
    // Try to read the error message from the server response body
    let errorMsg = `Server error: ${response.status}`;
    try {
      const errorBody = await response.json();
      errorMsg = errorBody.message || errorMsg;
    } catch {
      // Server sent non-JSON error — use the status code message
    }
    throw new Error(errorMsg); // This gets caught in FileUpload.jsx's catch block
  }

  // response.json() parses the JSON response body.
  // This is what your Spring Boot controller returns.
  const data = await response.json();
  return data;
}

// ── GET ALL SHIPPING RECORDS ───────────────────────────────
// Fetches saved records from DynamoDB via Spring Boot
// Returns: array of shipping record objects
export async function getShippingRecords() {
  const response = await fetch(`${BASE_URL}/api/shipping`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load shipping records: ${response.status}`);
  }

  return response.json();
}

// ── GET PROFIT SUMMARY ────────────────────────────────────
// Gets aggregated profit stats (total, by product, by date range)
export async function getProfitSummary(startDate, endDate) {
  // URL parameters let us filter on the server side
  const params = new URLSearchParams();
  if (startDate) params.append("start", startDate);
  if (endDate)   params.append("end", endDate);

  const response = await fetch(
    `${BASE_URL}/api/profits/summary?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`Failed to load summary: ${response.status}`);
  }

  return response.json();
}
