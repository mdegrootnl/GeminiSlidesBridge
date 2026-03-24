# Google Slides Plugin via Gemini Web Integration

## Goal Description

The objective is to combine the AI presentation generation capabilities of **Presenton** with the API-keyless Gemini web integration capabilities of **GeminiPowerTools**. The final product should be a Google Slides Plugin that allows the user to generate slide decks using their personal Gemini Pro account session (`gemini.google.com`), without requiring any API keys.

Based on the codebases provided:
*   **Presenton** understands how to prompt LLMs to generate structured presentation markdown/JSON and has templates for formatting.
*   **GeminiPowerTools** has the necessary infrastructure (Background Scripts, Content Scripts, internal API reverse-engineering) to programmatically send prompts and extract responses from the Gemini Web UI.

**Feasibility:** This is highly feasible. The best approach is a hybrid architecture utilizing a Google Workspace Add-on (Apps Script) for the native Slides UI, and extending the GeminiPowerTools Chrome Extension to act as the "API backend".

## Proposed Architecture

1.  **The Google Slides Add-on (UI & Rendering)**
    *   Built with Google Apps Script (GAS) using HTML Service to create a sidebar.
    *   Provides the UI for the user: "Topic", "Number of Slides", "Tone", etc.
    *   Uses `window.postMessage` to communicate with the Chrome Extension.
    *   Once data is received, it uses the native Google `SlidesApp` API to dynamically insert slides, format text, and apply layouts.

2.  **The Chrome Extension (The Bridge & Engine)**
    *   *Based on `GeminiPowerTools`.*
    *   **Slides Content Script:** Injected into `https://docs.google.com/presentation/*`. Listens for requests from the GAS Add-on sidebar and forwards them to the Service Worker.
    *   **Service Worker (Background):** Orchestrates the request. It takes Presenton's system prompts (e.g., "Generate 5 slides on X in JSON format") and sends a message to the Gemini Content Script.
    *   **Gemini Content Script:** Runs on `https://gemini.google.com/*` (in an active or pinned background tab). It uses the existing `GeminiPowerTools` queueing and DOM injection logic to submit the prompt, wait for generation to finish, extract the raw markdown/JSON response, and return it to the Service Worker.

## Implementation Milestones
*Phases are organized vertically to deliver end-to-end functionality.*

### Phase 1: The "Walking Skeleton"
1. Initialize the monorepo (`/addon` and `/extension`).
2. Build the basic Chrome Extension background script and Google Slides Content Script.
3. Deploy the basic Google Apps Script Sidebar.
4. Establish the `postMessage` -> `chrome.runtime` pipeline to prove connectivity between the Sidebar and Gemini tab.

### Phase 2: Basic Text Presentation (MVP)
1. Adapt the Presenton system prompt logic.
2. Build the "Gemini Driver" content script to automate pasting prompts and scraping the JSON response.
3. Write the Apps Script `Code.gs` parser to iterate through the text-only JSON and append simple slides.

### Phase 3: Native Shapes & Layouts
1. Update `Code.gs` to translate JSON styling metadata into Google Slides `TextRanges` (Bold, Fonts, Margins).
2. Update `Code.gs` to translate bounding box syntax into `addShape()`.
3. Implement the "Remix Slide" feature workflow.

### Phase 4: Corporate Visualizations (MBB)
1. Implement the Offscreen Document inside the Chrome Extension.
2. Integrate `Mermaid.js` and `Chart.js` headless logic to compute node coordinates and Waterfall data bounds.
3. Implement the native drawing of grouped flowcharts inside Google Slides using `addConnector()` mapped from the offscreen coordinates.

### Phase 5: Multimodal & Media Integration
1. Add upload abilities for screenshots to leverage Gemini Vision (Sketch-to-Slide).
2. Wire up system prompts to utilize Google image generation models (Nano Banana) for bespoke illustration URLs, appending them to JSON objects.

## Verification Plan

### Automated/Unit Testing
*   Vitest configuration to test the Offscreen Document coordinate geometry math locally (e.g., verifying that a 4-step Mermaid flow outputs 4 precise bound boxes).

### Manual Milestone Validation
1.  **Skeleton Validation:** Click a dummy button in the Sidebar and confirm a log appears in `gemini.google.com`.
2.  **MVP Validation:** Generate "History of Rome" and see 3 plain text slides inserted.
3.  **Remix Validation:** Highlight an existing paragraph, click Remix, verify it changes to natively colored boundary shapes.
4.  **Napkin.ai Validation:** Provide a list of "Step 1, Step 2, Step 3" and verify the Add-on natively draws a 3-chevron process flowchart connected by arrows.
5.  **Multimodal Validation:** Upload a sketch of a table; verify Gemini outputs a structured native table or aligned shapes mirroring the sketch.
