# Functional Design Document: Presenton x Gemini Slides Bridge

## 1. Vision & Goals
The goal of this project is to create a fully integrated Google Slides Add-on that leverages a user's free or paid Google Gemini account (via the web interface) to automatically generate presentations, effectively providing the functionality of paid AI slide generators without the API costs. It seamlessly integrates the AI generation logic designed by **Presenton** with the zero-configuration automation provided by **GeminiPowerTools**.

## 2. Target Audience
Users, students, and professionals who frequently build presentations in Google Slides and desire an AI-assistant capable of drafting initial outlines and content, but who prefer to use their existing ChatGPT/Gemini web accounts rather than paying for developer API keys.

## 3. Core Features
### 3.1. AI Presentation Generation
*   **Prompt Input:** A user-friendly sidebar inside Google Slides allowing free-text input (e.g., "Create a 10-slide pitch deck for a new SaaS product").
*   **Structured Outputs:** The Add-on utilizes specialized system prompts (derived from Presenton) to force Gemini to reply in a strictly structured JSON format containing slide titles, subtitle elements, and main bullet points.
*   **Native Rendering & Slide Manipulation:** Translates the generated JSON directly into native Google Slides text boxes, shapes, and layouts. Based on Presenton's capabilities, the following slide manipulation options are supported and will be translated to Google Slides API calls:
    *   **Text Formatting:** Extensive inline formatting for text runs including Font Family, Size, Color (RGB/Hex), Bold, Italic, Underline, and Strikethrough.
    *   **Paragraph Properties:** Alignment (Left, Center, Right, Justify), Line Spacing, and Spacing Before/After.
    *   **AutoShapes & Text Boxes:** Support for dynamic box layouts with word wrap, configurable margins, background fill colors (with opacity), borders/strokes (color, thickness, opacity), drop shadows (radius, angle, offset, color), and border radius (rounded corners).
    *   **Image Processing:** Inserting pictures with advanced configurations such as custom object fitting, clipping, shape masking (e.g., circles), rounded corners, color inversion, and opacity adjustments.
    *   **Connectors:** Drawing lines and connectors with configurable thickness and color.
    *   **Theming & Backgrounds:** Setting global presentation color schemes and individual slide background fills.
    *   **Speaker Notes:** Injecting generated text directly into the speaker notes section of each slide.

### 3.2. Template & Context Awareness
*   **Theme Synchronization:** Before generating content, the Add-on reads the active Google Slides presentation's Master Layouts, color palettes, and typography. This context is passed to Gemini, ensuring newly generated slides natively match the user's existing template and brand guidelines.
*   **Persistent Brand Instructions:** Users can save persistent custom instructions in the sidebar (e.g., "Always use an academic tone," "Maximum 4 bullet points per slide") that are appended to every generation request.

### 3.3. Granular Editing & Refinement
*   **Pinpoint Edits:** Instead of just generating entire decks, users can select an existing slide, text box, or shape and use the sidebar to prompt pinpoint edits (e.g., "Summarize this paragraph," "Make this slide more persuasive"). The Add-on updates the specific element while preserving its exact formatting.
*   **Smart Layout Remixing:** Users can select a slide containing dense text or bullet points and easily "remix" it into a more visual layout. Gemini will parse the text and structurally reorganize it into suggested native layouts (e.g., 3-column comparisons, timelines, or grids).
*   **Highlight-to-Diagram (Editable Text Visualization):** Inspired by tools like Napkin.ai, users can select a block of dense text and click "Visualize". The AI analyzes the logical structure and converts it into a mind map, flowchart, or infographic using **100% editable native Google Slides AutoShapes and Connectors**, allowing the user to tweak the diagram post-generation.

### 3.4. Corporate & Consulting Data Visualization
*   **Editable Native Diagrams:** The core philosophy of this tool is to keep outputs fully editable. Flat raster images are kept to an absolute minimum. All process flows, swimlane diagrams, organizational charts, and Gantt timelines are parsed into structural data and drawn using native, grouped Google Slides shapes.
*   **Consulting-Grade Charts (MBB Style):** Understanding the data density required for corporate facing decks (McKinsey, BCG), the Add-on translates data into sophisticated proprietary chart types (Waterfall charts, Marimekko charts, complex 100% Stacked Bar charts). To ensure these remain editable, the Add-on will attempt to construct them via native grouped rectangles or linked Google Sheets Chart objects rather than static images.
*   **Media & Icon Suggestions:** The Add-on can analyze the semantic content of a slide and automatically suggest relevant high-quality stock photography or vector icons (e.g., Unsplash). Additionally, it can inject consulting staples like "Harvey Balls" using vector shapes to denote project statuses.
*   **Bespoke Image Generation (Nano Banana / Imagen):** For highly specific visual needs where stock photos fail, the Add-on can automatically generate prompt descriptions and pass them to Google's image generation models (like Nano Banana Pro / Imagen 3). The newly synthesized image is seamlessly inserted into the slide layout.

### 3.5. Multimodal Inputs (Vision)
*   **Sketch-to-Slide:** Users can upload a photo of a whiteboard layout, a hand-drawn sketch, or a screenshot of a data chart. Leveraging Gemini's multimodal vision capabilities, the Bridge extension uploads the image context so the AI can interpret the visual data and reconstruct it directly as native, styled Google Slides elements.
*   **Visual Slide Critiques:** Users can select current slides, and the Add-on takes a snapshot (or reads the exact layout). Gemini "looks" at the slide and provides layout, color, and typographical design critiques before implementing improvements.

### 3.6. Seamless Authentication (The "Zero-Key" Experience)
*   **Session Piggybacking:** The extension does not ask for passwords or API keys. It transparently routes background generation requests to the user's active, authenticated session at `gemini.google.com`.
*   **Cost:** Completely free (relies on the user's web limits).

## 4. User Experience (UX) Flow
### Flow: Generating a Presentation
1.  **Initialization:** The user opens a new or existing Google Slides document.
2.  **Open Sidebar:** The user clicks `Extensions -> Presenton Gemini Bridge -> Open`. A right-hand sidebar appears.
3.  **Input Parameters:** The user types a topic ("History of Rome"), chooses the desired number of slides, and sets a tone (Professional/Casual).
4.  **Execution (`Generate`):** 
    *   The user clicks "Generate".
    *   The sidebar displays a loading state: "Contacting Gemini Bridge..."
    *   *Behind the scenes:* The Chrome Extension wakes up, focuses/opens a background tab of `gemini.google.com`, submits the highly-engineered Presenton prompt, and waits for the generation to complete.
5.  **Assembly & Rendering:** 
    *   The sidebar updates: "Building Slides..."
    *   The generated JSON is passed back from the extension to the Google Slides Add-on.
    *   The slides magically begin to populate in the left-hand thumbnail view.

## 5. Constraints & Prerequisites
*   **Environment:** The user *must* be using Google Chrome (or a Chromium browser) and must have the corresponding Chrome Extension installed.
*   **Authentication:** The user must be logged into `gemini.google.com` in another tab (or the extension will silently open one and prompt them to log in).
*   **Add-on Installation:** The Google Apps Script Add-on must be installed on the user's account.

## 6. Future Capabilities (v2+)
*   **Contextual Editing:** Select a slide and tell the AI to "Make this slide punchier" or "Expand bullet point 2".
*   **Image Generation:** Extend the capability to prompt Gemini Flash for images and insert them directly into the slide layouts.
