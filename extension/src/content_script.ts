import { selectorEngine } from './lib/SelectorEngine';

const isSlides = window.location.hostname.includes("docs.google.com");
const isGemini = window.location.hostname.includes("gemini.google.com");

console.log(`Gemini Bridge Content Script loaded on ${window.location.hostname} (isSlides: ${isSlides}, isGemini: ${isGemini})`);

// Safety check for invalidated context
function isContextValid() {
  return !!(chrome.runtime && chrome.runtime.id);
}

if (isSlides) {
  window.addEventListener("message", (event) => {
    if (!isContextValid()) {
      console.warn("Gemini Bridge: Extension context invalidated. Please refresh the page.");
      return;
    }
    // ... rest of message handling
    if (event.data && (event.data.action === "GENERATE_SLIDES" || event.data.action === "REMIX_SLIDE")) {
      console.log(`Slides Content Script: MATCHED ${event.data.action}`, event.data);
      chrome.runtime.sendMessage(event.data);
    }
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "SLIDES_GENERATED" || message.type === "SLIDE_REMIXED") {
      console.log(`Slides Content Script: Starting RELAY for ${message.type}`, message.data);
      
      const broadcast = (win: Window, depth: number) => {
        try {
          const frameCount = win.frames.length;
          // console.log(`Relay Depth ${depth}: Sending to window`);
          
          win.postMessage(message, "*");
          
          for (let i = 0; i < frameCount; i++) {
            broadcast(win.frames[i], depth + 1);
          }
        } catch (e) {
          // Cross-origin boundaries
        }
      };
      
      broadcast(window, 0);
    }
  });
}

if (isGemini) {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "EXECUTE_PROMPT") {
      executeGeminiPrompt(message.payload.prompt).then(response => {
        sendResponse({ success: true, data: response });
      }).catch(err => {
        sendResponse({ success: false, error: err.message });
      });
      return true; 
    }
  });

  async function executeGeminiPrompt(promptText: string) {
    const input = selectorEngine.resolve('prompt_input');
    if (!input) throw new Error("Could not find Gemini input area");

    input.focus();
    // Use execCommand for better hydration of React/Angular state in contenteditables
    document.execCommand('insertText', false, promptText);
    
    // Dispatch events as fallback and to ensure state updates
    const events = [new Event('input', { bubbles: true }), new Event('change', { bubbles: true })];
    events.forEach(e => input.dispatchEvent(e));

    const sendButton = selectorEngine.resolve('send_button');
    if (!sendButton) throw new Error("Could not find Gemini send button");
    
    // Small delay to let UI react to input
    await new Promise(r => setTimeout(r, 500));
    sendButton.click();

    return new Promise((resolve, reject) => {
      console.log("Gemini Content Script: Starting DOM observer loop...");
      const checkInterval = setInterval(() => {
        const stopButton = selectorEngine.resolve('stop_button');
        if (!stopButton) {
          console.log("Gemini Content Script: 'Stop' button gone. Attempting to scrape...");
          clearInterval(checkInterval);
          
          const responseElements = document.querySelectorAll(
            'model-response, [data-message-author="model"], .model-response-text'
          );
          
          if (responseElements.length > 0) {
            const lastResponse = responseElements[responseElements.length - 1] as HTMLElement;
            const text = lastResponse.innerText;
            console.log("Gemini Content Script: Found response text (length:", text.length, ")");
            
            const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || 
                             text.match(/\{[\s\S]*"slides"[\s\S]*\}/) || 
                             text.match(/\[\s*\{[\s\S]*\}\s*\]/);
            if (jsonMatch) {
              try {
                const jsonStr = (jsonMatch[1] || jsonMatch[0]).trim();
                const parsed = JSON.parse(jsonStr);
                console.log("Gemini Content Script: Successfully parsed JSON!");
                resolve(parsed);
              } catch (e) {
                console.error("Gemini Content Script: JSON Parse Error", e);
                reject(new Error("Failed to parse JSON from Gemini response"));
              }
            } else {
              console.warn("Gemini Content Script: No JSON found in response text.");
              reject(new Error("No JSON found in Gemini response."));
            }
          } else {
            console.error("Gemini Content Script: No response elements found on page.");
            reject(new Error("No response elements found."));
          }
        } else {
          // Still generating...
        }
      }, 2000);

      setTimeout(() => {
        clearInterval(checkInterval);
        reject(new Error("Gemini generation timed out (60s)"));
      }, 60000);
    });
  }
}
