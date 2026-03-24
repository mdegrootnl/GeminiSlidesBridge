# Design System Specification: High-End Editorial for Google Workspace

## 1. Overview & Creative North Star: "The Intelligent Canvas"
The goal of this design system is to transcend the "utility plugin" feel and establish a premium, editorial presence within Google Slides. We are not just building an add-on; we are creating **The Intelligent Canvas**. 

While the system respects the foundational DNA of Google Workspace, it elevates the experience through **Soft Minimalism** and **Tonal Depth**. We move away from the rigid, "boxed-in" grid of traditional software. Instead, we use intentional white space, sophisticated layering, and high-contrast typography scales to guide the user's eye. The interface should feel like a high-end digital assistant that lives *within* the slide, rather than a separate tool floating on top of it.

---

## 2. Colors & Surface Philosophy
Our palette is rooted in the Google brand but executed with an editorial nuance that avoids "flatness."

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders (`#c3c6d6`) for sectioning content. Boundaries must be defined solely through background color shifts. For example, a `surface-container-low` section sitting on a `surface` background provides all the separation required.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers—like stacked sheets of fine paper. 
- **Base Layer:** `surface` (#f6faff)
- **Primary Work Areas:** `surface-container-low` (#f0f4f9)
- **Nested Controls/Cards:** `surface-container-lowest` (#ffffff) to provide a soft, natural lift.

### The "Glass & Gradient" Rule
To move beyond a standard "out-of-the-box" feel, use **Glassmorphism** for floating elements (like progress indicators or hovering tooltips). Use `surface-container-highest` with a 70% opacity and a `backdrop-blur` of 12px.
- **Signature Gradient:** For primary CTAs, do not use a flat hex. Apply a subtle linear gradient from `primary` (#0041a2) to `primary_container` (#0b57d0) at a 135-degree angle to provide "visual soul."

---

## 3. Typography: The Editorial Voice
We utilize a high-contrast scale to distinguish between "Action" and "Information."

| Level | Token | Font Family | Size | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Display** | `display-md` | Plus Jakarta Sans | 2.75rem | Major AI milestones or welcome states. |
| **Headline** | `headline-sm` | Plus Jakarta Sans | 1.5rem | Sidebar section headers. |
| **Title** | `title-sm` | Inter | 1rem | Input labels and card titles. |
| **Body** | `body-md` | Inter | 0.875rem | Standard AI-generated descriptions. |
| **Label** | `label-sm` | Inter | 0.6875rem | Metadata, timestamps, and micro-copy. |

**The Hierarchy Strategy:** Use `Plus Jakarta Sans` for headers to provide a bespoke, sophisticated character that contrasts against the utilitarian `Inter` used for functional body text.

---

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are replaced with **Ambient Lighting** and **Tonal Layering**.

- **The Layering Principle:** Depth is achieved by stacking. Place a `surface-container-lowest` card on a `surface-container` background. This creates a perceived elevation of +1 without a single shadow pixel.
- **Ambient Shadows:** If a floating menu is required, use a shadow color tinted with the `on-surface` value (#171c20): `box-shadow: 0 8px 32px rgba(23, 28, 32, 0.06);`.
- **The "Ghost Border" Fallback:** If accessibility requires a container edge, use `outline-variant` (#c3c6d6) at **15% opacity**. Never use 100% opacity for structural lines.

---

## 5. Components

### Buttons (The Interaction Core)
- **Primary:** Gradient (`primary` to `primary_container`), `DEFAULT` (0.5rem) roundedness. No border. Text color: `on_primary`.
- **Secondary:** Surface-toned. Background: `secondary_container` (#e2dfde). Text: `on_secondary_container`.
- **Tertiary:** No background. Text: `primary`. High-contrast hover state using a 5% `primary` background overlay.

### Input Fields
- **Styling:** Use `surface_container_highest` for the input track. 
- **Focus State:** Instead of a thick border, use a 2px `primary` underline or a subtle `primary` outer glow (4px blur, 10% opacity).
- **Rounding:** `sm` (0.25rem) to maintain a crisp, professional look.

### Cards & Lists
- **Prohibition:** Divider lines are strictly forbidden. 
- **Separation:** Use `1.5` (0.375rem) to `3` (0.75rem) spacing from the Spacing Scale to create "Breathable Groups." 
- **Interactive Lists:** On hover, shift the background from `surface` to `surface-container-high`.

### AI Progress Indicators
- **Style:** Use a semi-transparent `surface_container_lowest` track.
- **Fill:** A moving gradient using the Gemini Sparkle colors (Aurora transition) to indicate active AI generation.

---

## 6. Do's and Don'ts

### Do
- **DO** use asymmetric padding (e.g., more padding at the top of a sidebar than the sides) to create an editorial feel.
- **DO** use `surface-tint` for subtle accents on active navigation states.
- **DO** leverage `plusJakartaSans` for any text that isn't data-entry to maintain a "high-end" brand voice.

### Don't
- **DON'T** use 1px grey lines to separate content; use background tonal shifts.
- **DON'T** use pure black (#000000) for text; always use `on_surface` (#171c20) for a softer, more premium readability.
- **DON'T** use "Standard" 400ms easing. Use a "Cubic Bezier" (0.4, 0, 0.2, 1) for all transitions to mimic the fluidity of high-end motion design.