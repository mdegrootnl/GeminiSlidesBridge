# Product Backlog: Presenton x Gemini Slides Bridge

This backlog translates the Functional Design and Architecture documents into chronologically prioritized, vertical milestones. Each milestone delivers a tangible, testable end-to-end feature.

---

## Milestone 1: The "Walking Skeleton" (E2E Connectivity)
*Goal: Prove that Google Apps Script can communicate with a background Gemini web session.*

### Task 1.1: Monorepo & Deployment Scaffold
**Acceptance Criteria:**
- [ ] `/addon` and `/extension` folders exist with foundational build scripts.
- [ ] A placeholder Chrome Extension builds and loads into Chrome.
- [ ] A placeholder Google Slides Add-on (`clasp push`) deploys and shows a basic Sidebar.

### Task 1.2: Cross-Tab Message Pipeline
**Acceptance Criteria:**
- [ ] Sidebar JS can `postMessage` a dummy payload.
- [ ] Slides Content Script securely catches the message and forwards it via `chrome.runtime.sendMessage`.
- [ ] Service Worker catches the payload and routes it to the Gemini Content Script via `chrome.tabs.sendMessage`.
- [ ] **Testable Artifact:** Clicking a "Ping" button in the Google Slides Sidebar causes a `console.log` to appear in the Inspector for `gemini.google.com`.

---

## Milestone 2: Basic Text Presentation (The MVP)
*Goal: The user can type a topic, and the Add-on creates new, simple text slides.*

### Task 2.1: Implement Gemini Scraping Agent
**Acceptance Criteria:**
- [ ] Extension handles injecting a text string into the `gemini.google.com` input box and simulating a "Send" click.
- [ ] Extension uses DOM observers to pause execution until the "Stop Generating" button vanishes.
- [ ] Extension scrapes the raw response, sanitizes it (valid JSON), and pipes it back to the Service Worker.

### Task 2.2: Add-on Simple Slide Generation
**Acceptance Criteria:**
- [ ] Sidebar UI updated with Topic and Slide Count inputs.
- [ ] Background extension wraps the user's Topic in Presenton's "System Prompt" requesting a simple JSON structure (Title, Body).
- [ ] `Code.gs` logic is implemented to receive the returned JSON, use `SlidesApp` to add blank slides, and populate Title and Body text boxes.
- [ ] **Testable Artifact:** User types "Cats", clicks Generate, and 3 plain text slides about cats magically populate in their deck.

---

## Milestone 3: Native Shapes & Layout Remixing
*Goal: Gemini no longer outputs just text, but structured layout coordinates which Google Slides natively draws.*

### Task 3.1: Complex Slide Layouts & Text Formatting
**Acceptance Criteria:**
- [ ] `Code.gs` implements parsing for JSON describing Font Family, Color (Hex), Bold, Line Spacing, and alignment.
- [ ] `Code.gs` handles adding Speaker Notes to the `NotesPage`.
- [ ] `Code.gs` handles modifying the background fill of individual slides and applying master template layouts based on the schema.

### Task 3.2: Native Shapes, Coordinates, and Remixing
**Acceptance Criteria:**
- [ ] `Code.gs` translates coordinate and style data into `addShape()`, applying strokes, opacities, and drop shadows natively.
- [ ] "Remix Slide" button added to sidebar: reads current slide's text and tells Gemini to restructure it into a shape layout block.
- [ ] **Testable Artifact:** User highlights a paragraph and clicks "Remix", and the Add-on replaces the text with 3 distinct colored boundary boxes containing bullet points.

---

## Milestone 4: Corporate Data Visualization (MBB Style)
*Goal: Generate complex, structurally perfect consulting charts and diagrams.*

### Task 4.1: Offscreen Math Calculation Engine
**Acceptance Criteria:**
- [ ] Service Worker spins up an Offscreen Document running the `Mermaid.js` layout engine and `Chart.js` internal logic.
- [ ] Upon receiving complex data (e.g., Gantt or Waterfall), the Offscreen engine computes the physical bounding boxes, node coordinates, and line paths.
- [ ] It returns a purely structural coordinate JSON array (not an image).

### Task 4.2: Highlight-to-Diagram (Napkin.ai Style)
**Acceptance Criteria:**
- [ ] "Visualize Text" mode implemented in the sidebar.
- [ ] `Code.gs` uses the incoming coordinate JSON from Task 4.1 to sequentially draw rectangles (`addShape`) and routing lines (`addConnector`) to natively render the process maps and charts.
- [ ] **Testable Artifact:** User highlights a 4-step process list, clicks "Visualize", and watches the text box transform into a natively editable 4-chevron process flow with connecting lines.

---

## Milestone 5: Multimodal & Media Integrations
*Goal: Enhance intelligence with vision capabilities and bespoke graphics.*

### Task 5.1: Context Awareness & Stock Media
**Acceptance Criteria:**
- [ ] Before prompting Gemini, `Code.gs` scrapes the active slide's Base Theme Colors, prefixing them to the prompt so generated slides match corporate branding.
- [ ] The engine determines semantic keywords and automatically pulls high-quality stock URLs (Unsplash) to insert into generated Shapes via `insertImage()`.

### Task 5.2: Sketch-to-Slide (Vision) & Bespoke Generation
**Acceptance Criteria:**
- [ ] Add an Image Upload UI in the Sidebar. Image is base64 encoded and shipped through the middleware.
- [ ] Gemini Content Script natively injects the image into the `gemini.google.com` input along with instructions to "convert this whiteboard sketch into Slide JSON".
- [ ] The engine leverages the Nano Banana / Imagen pipeline to request and receive bespoke synthesized illustration URLs instead of stock photos.
- [ ] **Testable Artifact:** User uploads a phone picture of a whiteboard matrix, and the Add-on builds a styled 2x2 grid natively in Google Slides.
