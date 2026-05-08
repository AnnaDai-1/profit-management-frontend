// ============================================================
// main.jsx — React entry point
//
// This is the FIRST JavaScript file that runs.
// It "mounts" your React app into the HTML page.
//
// createRoot(document.getElementById('root'))
//   → finds the <div id="root"> in index.html
//
// .render(<App />)
//   → tells React to render your App component there
//   → from this point, React controls everything inside that div
// ============================================================

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  // StrictMode: a React development tool that:
  //   - Runs effects twice to detect side-effect bugs
  //   - Warns about deprecated APIs
  //   - Has NO effect in production builds
  <StrictMode>
    <App />
  </StrictMode>,
)
