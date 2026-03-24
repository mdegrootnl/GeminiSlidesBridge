// Background Service Worker: Gemini Slides Bridge orchestrator
import corporateScaffold from './corporate_scaffold.json';

chrome.runtime.onMessage.addListener((message: any, sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
  if (message.action === "GENERATE_SLIDES") {
    handleGenerateSlides(message.payload, sender.tab?.id);
  } else if (message.action === "REMIX_SLIDE") {
    handleRemixSlide(message.payload, sender.tab?.id);
  }
  return true; // Keep message channel open for async response
});

async function handleRemixSlide(payload: any, slidesTabId?: number) {
  console.log("Background: Handling REMIX_SLIDE", payload);

  try {
    const geminiTab = await findOrCreateGeminiTab();
    if (!geminiTab.id) throw new Error("Could not find or create Gemini tab");

    // FORCE NEW CHAT
    await chrome.tabs.update(geminiTab.id, { url: "https://gemini.google.com/app", active: true });
    await new Promise(r => setTimeout(r, 3500));

    const systemPrompt = `You are a Visual Information Architect. Convert the following text into a NATIVE Google Slides diagram using coordinates.
Text to Visualise:
"${payload.slideText}"

Respond ONLY with a JSON object in this exact schema:
{
  "shapes": [
    { "id": "s1", "type": "RECTANGLE", "x": 100, "y": 100, "width": 150, "height": 80, "label": "Text inside", "color": "#E8F0FE" }
  ],
  "connectors": [
    { "from": "s1", "to": "s2" }
  ]
}

VISUAL RULES:
1. Use a maximum of 6 shapes.
2. Coordinates (x, y) should be between 50 and 600.
3. Width/Height should be reasonable for a slide (e.g., 100-200).
4. Colors should be professional hex codes.
5. Provide ONLY valid JSON.
6. Surround the JSON with \`\`\`json blocks.`;

    console.log("Background: Sending Remix prompt to Gemini");
    const response = await chrome.tabs.sendMessage(geminiTab.id, {
      action: "EXECUTE_PROMPT",
      payload: { prompt: systemPrompt }
    });

    console.log("Background: Received response from Gemini content script:", response);

    if (response && response.success) {
      console.log("Background: Relay SLIDE_REMIXED to tab:", slidesTabId, "Data:", response.data);
      if (slidesTabId) {
        chrome.tabs.sendMessage(slidesTabId, {
          type: "SLIDE_REMIXED",
          data: response.data
        });
      }
    } else {
      console.error("Background: Remix failed or returned no data:", response?.error);
    }
  } catch (error) {
    console.error("Error in handleRemixSlide:", error);
  }
}

async function handleGenerateSlides(payload: any, slidesTabId?: number) {
  console.log("Background: Handling GENERATE_SLIDES", payload);

  try {
    const geminiTab = await findOrCreateGeminiTab();
    if (!geminiTab.id) throw new Error("Could not find or create Gemini tab");

    // FORCE NEW CHAT: Navigate to the base app URL to clear previous context
    await chrome.tabs.update(geminiTab.id, { url: "https://gemini.google.com/app", active: true });

    // Wait for the page to load and the content script to be ready
    // In a production app, we'd use a message handshake, but a 3s delay is a reliable "Walking Skeleton" fix
    await new Promise(r => setTimeout(r, 3500));

    // Corporate Template Menu
    const templateMenu = corporateScaffold.layouts
      .map(l => `- "${l.name}": ${l.visualDescription}`)
      .join('\n');

    // Designer-Grade System Prompt
    const systemPrompt = `You are a Senior Presentation Designer. Generate a high-quality, structured presentation JSON using our Corporate Theme.
Topic: "${payload.prompt}"
Number of Slides: ${payload.slideCount}
Tone: ${payload.tone}

AVAILABLE CORPORATE LAYOUTS:
${templateMenu}

Respond ONLY with a JSON object in this exact schema:
{
  "theme": {
    "backgroundColor": "#FFFFFF",
    "accentColor": "#0b57d0",
    "fontFamily": "Plus Jakarta Sans"
  },
  "slides": [
    {
      "layout": "EXACT_LAYOUT_NAME_FROM_LIST",
      "title": "Slide Title",
      "content": "Main content (or array of strings if layout has multiple body/text placeholders)",
      "notes": "Speaker notes"
    }
  ]
}

DESIGN RULES:
1. Use the specific Layout Names provided in the "AVAILABLE CORPORATE LAYOUTS" list.
2. The first slide should usually be a "Title" or "Cover" style layout.
3. If a layout has multiple placeholders, provide an array in the "content" field.
4. Surround the JSON with \`\`\`json blocks.
5. Provide ONLY valid JSON.`;

    console.log("Background: Sending prompt to Gemini tab", geminiTab.id);
    const response = await chrome.tabs.sendMessage(geminiTab.id, {
      action: "EXECUTE_PROMPT",
      payload: { prompt: systemPrompt }
    });

    if (response && response.success) {
      console.log("Background: Received JSON from Gemini, sending to Slides tab:", slidesTabId);
      // 4. Send the result back to the Slides Content Script
      if (slidesTabId) {
        chrome.tabs.sendMessage(slidesTabId, {
          type: "SLIDES_GENERATED",
          data: response.data
        });
      }
    }
 else {
      console.error("Gemini execution failed:", response?.error);
    }
  } catch (error) {
    console.error("Error in handleGenerateSlides:", error);
  }
}

async function findOrCreateGeminiTab(): Promise<chrome.tabs.Tab> {
  const tabs = await chrome.tabs.query({ url: "*://gemini.google.com/*" });
  if (tabs.length > 0) {
    return tabs[0];
  } else {
    return await chrome.tabs.create({ url: "https://gemini.google.com/app", active: false });
  }
}
