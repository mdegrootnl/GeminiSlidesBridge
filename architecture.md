# Architecture Design: Presenton x Gemini Slides Bridge

## 1. System Overview
The architecture is designed to bridge a cloud-executed environment (Google Apps Script) with a deeply authenticated web session (`gemini.google.com`), without requiring developer API keys. It consists of three primary components:
1.  **Frontend (Google Workspace Add-on):** Built with HTML/JS and executed inside Google Slides via `HtmlService`. It sends commands and receives slide data.
2.  **Middleware (Chrome Extension Bridge):** An orchestration layer consisting of two Content Scripts and a Service Worker, routing messages safely between Google Slides and the Gemini web interface.
3.  **Backend Engine (Gemini Web App):** The user's logged-in session, manipulated by the extension to execute highly-structured prompts (originating from Presenton's logic).

## 2. Component Diagram & Specifications

### 2.1. The Google Workspace Add-on (`/addon`)
*   **Technologies:** Google Apps Script (`.gs`), HTML/CSS/JS.
*   **Responsibilities:**
    *   Initialize a custom sidebar using `SlidesApp.getUi().showSidebar()`.
    *   Collect user parameters (Topic, Number of Slides, Tone).
    *   Transmit the parameters to the Chrome Extension via `window.postMessage` from the sidebar IFRAME up to the parent `docs.google.com/presentation/*` window.
    *   Once the Chrome Extension returns a structurally formatted JSON response (e.g., `[{"title": "Intro", "content": ["Point A"]}]`), the sidebar JS sends this back to Google Apps Script via `google.script.run`.
    *   The `.gs` backend iterates through the JSON payload, appending new slides, selecting layouts, and filling text boxes using native `SlidesApp` methods.

### 2.2. The Chrome Extension Middleware (`/extension`)
*   **Technologies:** Manifest V3, TypeScript, Svelte, Vite.
*   **Core Modules:**
    *   **Content Script A ("Slides Listener"):** Injected into `https://docs.google.com/presentation/*`. Listens for `message` events matching a specific signature from the Add-on sidebar. Forwards the payload to the Service Worker via `chrome.runtime.sendMessage`.
    *   **Service Worker (Background Script):** The central orchestrator. When it receives a request to "Generate Presentation," it takes Presenton's structured prompt template, wraps the user's topic in it, and dispatches a command to Content Script B to execute the prompt.
    *   **Content Script B ("Gemini Driver"):** Injected into `https://gemini.google.com/*`. It mimics human input: types the complex prompt into the text area, simulates the click on the Send button, waits for the `generation_end` state (using DOM observers), scrapes the raw Markdown/JSON output, and returns it to the Service Worker.

### 2.3. The Presenton Engine (Prompting Logic)
*   **The "Secret Sauce":** The extension does not blindly ask Gemini to "make slides." Instead, it uses a very specific system prompt, derived from `presenton`, instructing the model to respond *only* with a validated JSON array conforming to a specific schema containing slide titles, subtitle elements, bullet points, and speaker notes.
*   **Output Parsing:** The Service Worker is responsible for parsing and sanitizing the Gemini response, ensuring it is pure JSON before routing it back to the Slides Listener.

## 3. Open Source Dependencies (Coordinate Mapping)
To support corporate and customer-facing slide decks comparable to top-tier consulting firms (McKinsey, BCG), the system avoids generating flat images. Instead, the Chrome Extension middleware leverages open-source libraries inside an Offscreen Document to calculate coordinate geometry, which the Add-on then uses to draw native, editable shapes.
*   **Mermaid.js (Coordinate Parser):** Gemini outputs Mermaid markup. The Offscreen Document uses Mermaid's layout engine to compute bounding boxes, line routing, and text coordinates, sending a structural JSON map to the Add-on. The Add-on draws the editable layout using `addShape()` and `addConnector()`.
*   **Chart.js / Plotly.js (Data-to-Shape Engine):** Instead of rendering a flat chart image, the Offscreen Document uses these libraries' internal math to compute proportional rectangle dimensions for complex Data Visualizations (Waterfall, Marimekko). It sends the rectangle dimensions (x, y, w, h) back to the Add-on, which builds the chart natively from grouped AutoShapes.
*   **Marp / Slidev Syntax:** System prompts instruct Gemini to output structural data inspired by the Marp Markdown ecosystem (using `---` for slide breaks), minimizing hallucination of custom JSON schemas.

## 4. Data Flow Diagram

1.  User (in Google Slides) -> Clicks **"Generate Slides"**
2.  Sidebar (JS) -> `window.postMessage({ action: "GENERATE_SLIDES", payload: ... })`
3.  Slides Content Script -> `chrome.runtime.sendMessage(...)`
4.  Service Worker -> Determines prompt -> `chrome.tabs.sendMessage(geminiTabId, ...)`
5.  Gemini Content Script -> Automates `gemini.google.com` UI
6.  (Gemini processes the prompt...)
7.  Gemini Content Script -> Scrapes JSON result -> `sendResponse(json)`
8.  Service Worker -> `chrome.tabs.sendMessage(slidesTabId, ...)`
9.  Slides Content Script -> `window.postMessage({ type: "SLIDES_GENERATED", data: json })`
10. Sidebar (JS) -> Receives JSON -> `google.script.run.buildPresentation(json)`
11. GAS Backend (`.gs`) -> Modifies the current Google Slides document by inserting elements via `SlidesApp`.

## 5. Repository Strategy & Build Process

Because the Google Workspace Add-on and the Chrome Extension are tightly coupled components of a single product ecosystem, **a unified Monorepo is strongly recommended (e.g., `gemini-slides-bridge`).**

**Why a New Monorepo?**
Instead of adding this strictly as a sub-folder to `GeminiPowerTools` or `presenton`, creating a new repository with a simple structure is the cleanest approach. The project contains vastly different build pipelines:
*   `/extension`: A modern JS project built with Vite/Svelte, outputting a zip file for the Chrome Web Store. (You might fork or symlink the core parsing utilities from `GeminiPowerTools`).
*   `/addon`: A Google Apps Script project deployed directly to Google Cloud using `clasp` (The Command Line Apps Script Projects tool).

**Monorepo Structure:**
```text
/gemini-slides-bridge
├── /extension/       (Manifest V3 Chrome Extension source)
│   ├── src/
│   │   ├── background/
│   │   ├── content/
│   │   └── lib/        (Scraping/Prompting helpers from GeminiPowerTools)
│   ├── package.json
│   └── vite.config.ts
├── /addon/           (Google Apps Script source)
│   ├── src/
│   │   ├── Code.js     (Backend Apps Script)
│   │   ├── Sidebar.html(Frontend UI)
│   │   └── appsscript.json
│   └── .clasp.json     (Deployment configuration)
└── README.md
```
