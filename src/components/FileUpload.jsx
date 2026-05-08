// ============================================================
// FileUpload.jsx — Handles Excel file selection & API call
//
// KEY CONCEPTS IN THIS FILE:
//   1. useRef      — directly access a DOM element (the hidden input)
//   2. Fetch API   — how JavaScript sends HTTP requests
//   3. FormData    — how to send a FILE over HTTP (not just JSON)
//   4. Props       — data/functions passed in from the parent (App.jsx)
//   5. async/await — how to handle code that takes time (API calls)
// ============================================================

import { useRef, useState } from "react";
import { uploadExcelFile } from "../services/api";

// Props destructured: these are the functions App.jsx passed down
function FileUpload({ onDataReceived, onError, setLoading }) {
  // ── useRef ─────────────────────────────────────────────────
  // useRef gives us a direct pointer to a real DOM element.
  // We need this to trigger the hidden file input programmatically.
  // (We hide the ugly default file input and use a custom button instead)
  const fileInputRef = useRef(null);

  // Track the selected filename to show in the UI
  const [selectedFile, setSelectedFile] = useState(null);

  // Drag-and-drop state
  const [isDragging, setIsDragging] = useState(false);

  // ── FILE VALIDATION ────────────────────────────────────────
  // Never trust user input. Validate before sending to the API.
  const isValidFile = (file) => {
    const validTypes = [
      "application/vnd.ms-excel",                                          // .xls
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
    ];
    // Some browsers send an empty type for Excel files, so also check extension
    const validExtensions = [".xls", ".xlsx"];
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();

    return validTypes.includes(file.type) || validExtensions.includes(ext);
  };

  // ── FILE SELECTION HANDLER ─────────────────────────────────
  // Called when the user picks a file via the input element
  const handleFileChange = (e) => {
    const file = e.target.files[0]; // User can only pick 1 file
    if (!file) return;

    if (!isValidFile(file)) {
      onError("Please upload a valid Excel file (.xlsx or .xls)");
      return;
    }

    setSelectedFile(file);
    onError(null); // Clear any previous error
  };

  // ── DRAG AND DROP HANDLERS ─────────────────────────────────
  // These 4 functions handle the drag-and-drop interaction.
  // e.preventDefault() stops the browser from opening the file itself.

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0]; // Get the dropped file
    if (!file) return;

    if (!isValidFile(file)) {
      onError("Please upload a valid Excel file (.xlsx or .xls)");
      return;
    }
    setSelectedFile(file);
  };

  // ── API CALL ───────────────────────────────────────────────
  // This is the most important function — it sends the file to Spring Boot.
  //
  // WHY FormData and not JSON?
  //   JSON can only hold text. Files are binary data.
  //   FormData is a special browser object that wraps files for HTTP upload.
  //   The Content-Type becomes "multipart/form-data" automatically.
  //
  // WHY async/await?
  //   Network requests take time (100ms–5s+).
  //   "async" marks this function as one that does waiting.
  //   "await" pauses HERE until the promise resolves, without blocking
  //   the rest of the browser (UI still responds while we wait).
  const handleUpload = async () => {
    if (!selectedFile) {
      onError("Please select a file first");
      return;
    }

    setLoading(true); // Tell App.jsx to show the spinner

    try {
      // api.js handles the actual fetch() call (see services/api.js)
      const data = await uploadExcelFile(selectedFile);
      onDataReceived(data); // Pass result up to App.jsx
    } catch (err) {
      // err.message comes from the throw in api.js
      onError(err.message || "Upload failed. Please try again.");
    } finally {
      // "finally" runs whether we succeeded or failed
      setLoading(false); // Always hide the spinner when done
    }
  };

  return (
    <section className="upload-section">
      <h2 className="section-title">Upload Data</h2>

      {/* Drag-and-drop zone */}
      {/* The className changes based on isDragging state */}
      <div
        className={`drop-zone ${isDragging ? "dragging" : ""} ${selectedFile ? "has-file" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current.click()} // Trigger hidden input
      >
        {/* Hidden real file input — we control it via ref */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
          style={{ display: "none" }} // Invisible, but still functional
        />

        {selectedFile ? (
          <div className="file-selected">
            <span className="file-icon">📄</span>
            <div>
              <p className="file-name">{selectedFile.name}</p>
              <p className="file-size">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
        ) : (
          <div className="drop-prompt">
            <span className="drop-icon">⬆</span>
            <p>Drag & drop your Excel file here</p>
            <p className="drop-sub">or click to browse</p>
          </div>
        )}
      </div>

      {/* Upload button */}
      <button
        className="upload-btn"
        onClick={handleUpload}
        disabled={!selectedFile}
      >
        Analyze Profits →
      </button>
    </section>
  );
}

export default FileUpload;
