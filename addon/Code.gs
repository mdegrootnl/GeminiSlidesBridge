/**
 * @OnlyCurrentDoc
 */

function onOpen() {
  SlidesApp.getUi()
    .createAddonMenu()
    .addItem('Open', 'showSidebar')
    .addToUi();
}

function showSidebar() {
  var html = HtmlService.createHtmlOutputFromFile('Sidebar')
    .setTitle('Gemini Bridge')
    .setWidth(300);
  SlidesApp.getUi().showSidebar(html);
}

/**
 * Builds a designer-grade presentation from structured JSON.
 */
function buildPresentation(response) {
  console.log("GAS: buildPresentation called with data:", JSON.stringify(response));
  
  if (!response || !response.slides) {
    throw new Error("Invalid response format: missing 'slides' array.");
  }

  var presentation = SlidesApp.getActivePresentation();
  var slidesData = response.slides;
  var theme = response.theme || { backgroundColor: "#FFFFFF", accentColor: "#0b57d0", fontFamily: "Inter" };
  
  slidesData.forEach(function(data, index) {
    var layout = findLayoutByName(presentation, data.layout);
    var slide = presentation.appendSlide(layout || SlidesApp.PredefinedLayout.TITLE_AND_BODY);
    
    // Apply Background Theme
    if (theme.backgroundColor) {
      slide.getBackground().setSolidFill(theme.backgroundColor);
    }
    
    // 1. Set Title
    if (data.title) {
      var titlePlaceholder = slide.getPlaceholder(SlidesApp.PlaceholderType.TITLE);
      if (titlePlaceholder) {
        setTextWithStyle(titlePlaceholder.asShape(), data.title, theme, true);
      }
    }
    
    // 2. Set Content
    var bodyPlaceholders = slide.getPlaceholders().filter(function(p) {
        try {
          var type = p.asShape().getPlaceholderType();
          return type === SlidesApp.PlaceholderType.BODY || type === SlidesApp.PlaceholderType.OBJECT;
        } catch (e) {
          return false;
        }
    });

    var picPlaceholders = slide.getPlaceholders().filter(function(p) {
        try {
          return p.asShape().getPlaceholderType() === SlidesApp.PlaceholderType.PICTURE;
        } catch (e) {
          return false;
        }
    });

    if (Array.isArray(data.content)) {
      // Multiple content blocks
      data.content.forEach(function(text, i) {
        if (bodyPlaceholders[i]) {
          setTextWithStyle(bodyPlaceholders[i].asShape(), text, theme, false);
        } else if (picPlaceholders[i - bodyPlaceholders.length]) {
          // Future: Insert brand image or stock photo
          // picPlaceholders[i - bodyPlaceholders.length].asShape().getFill().setSolidFill("#CCCCCC");
        }
      });
    } else {
      // Standard Title & Body
      if (bodyPlaceholders[0] && data.content) {
        setTextWithStyle(bodyPlaceholders[0].asShape(), data.content, theme, false);
      }
    }
    
    // 3. Set Speaker Notes
    if (data.notes) {
      slide.getNotesPage().getSpeakerNotesShape().getText().setText(data.notes);
    }
  });
}

/**
 * Helper to apply typography and colors to a shape.
 */
function setTextWithStyle(shape, text, theme, isTitle) {
  var textRange = shape.getText();
  textRange.setText(text);
  
  var style = textRange.getTextStyle();
  style.setFontFamily(theme.fontFamily || "Inter");
  
  if (isTitle) {
    style.setBold(true);
    style.setForegroundColor(theme.accentColor || "#0b57d0");
  } else {
    style.setBold(false);
  }
}

/**
 * Reads all text from the currently selected slide.
 */
function getCurrentSlideContent() {
  try {
    var selection = SlidesApp.getActivePresentation().getSelection();
    var currentPage = selection.getCurrentPage();
    if (!currentPage) return "";

    var shapes = currentPage.getShapes();
    var textParts = [];
    
    shapes.forEach(function(shape) {
      var text = shape.getText().asString().trim();
      if (text) textParts.push(text);
    });

    return textParts.join("\n---\n");
  } catch (e) {
    console.error("Error in getCurrentSlideContent:", e);
    throw e;
  }
}

/**
 * Draws a visual diagram using native shapes and connectors.
 * @param {Object} data JSON containing an array of shapes.
 */
function drawVisualDiagram(data) {
  var selection = SlidesApp.getActivePresentation().getSelection();
  var slide = selection.getCurrentPage();
  if (!slide) throw new Error("No active slide found.");

  if (!data.shapes || !Array.isArray(data.shapes)) {
    throw new Error("Invalid diagram data: missing 'shapes' array.");
  }

  // 1. Create a "Remix Layer" (optional: could clear slide first)
  // slide.getShapes().forEach(s => s.remove()); 

  var shapesMap = {}; // To store shape objects for connectors

  data.shapes.forEach(function(s, index) {
    // Default values for safety
    var x = s.x || (100 + (index * 50));
    var y = s.y || 100;
    var w = s.width || 150;
    var h = s.height || 80;

    var shape = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, x, y, w, h);
    
    // Apply styling
    shape.getText().setText(s.label || "");
    shape.getText().getTextStyle().setFontSize(10).setFontFamily("Inter");
    
    if (s.color) {
      shape.getFill().setSolidFill(s.color);
    } else {
      shape.getFill().setSolidFill("#e8f0fe");
    }
    
    shape.getBorder().setWeight(1).getLineFill().setSolidFill("#4285f4");

    if (s.id) shapesMap[s.id] = shape;
  });

  // 2. Draw Connectors (Arrows) if defined
  if (data.connectors && Array.isArray(data.connectors)) {
    data.connectors.forEach(function(c) {
      var fromShape = shapesMap[c.from];
      var toShape = shapesMap[c.to];
      
      if (fromShape && toShape) {
        var connector = slide.insertConnector(SlidesApp.ConnectorType.STRAIGHT, fromShape, toShape);
        connector.setEndArrowhead(SlidesApp.ArrowStyle.TRIANGLE_FILLED);
      }
    });
  }
}

/**
 * Helper to find a layout by its name in the current presentation.
 */
function findLayoutByName(presentation, name) {
  if (!name) return null;
  var layouts = presentation.getLayouts();
  console.log("Searching for layout: '" + name + "' among " + layouts.length + " layouts.");
  
  for (var i = 0; i < layouts.length; i++) {
    var layoutName = layouts[i].getLayoutName();
    if (layoutName === name) {
      console.log("Match found for: " + name);
      return layouts[i];
    }
  }
  
  console.warn("No match found for: '" + name + "'. Falling back to default.");
  return null;
}

/**
 * Returns a list of all available layout names in the current presentation.
 */
function getAvailableLayouts() {
  try {
    var presentation = SlidesApp.getActivePresentation();
    var layouts = presentation.getLayouts();
    return layouts.map(function(l) { return l.getLayoutName(); });
  } catch (e) {
    console.error("Error in getAvailableLayouts:", e);
    return [];
  }
}
/**
 * Initializes the corporate theme by importing masters from a source presentation.
 */
function initializeTheme(sourceId) {
  try {
    var currentPresentation = SlidesApp.getActivePresentation();
    var sourcePresentation = SlidesApp.openById(sourceId);
    var sourceSlides = sourcePresentation.getSlides();
    
    if (sourceSlides.length > 0) {
      // Appending a slide from the source automatically imports its Master/Layouts
      var importedSlide = currentPresentation.appendSlide(sourceSlides[0]);
      importedSlide.remove(); // Remove the slide, but the Master stays!
      return "Theme initialized successfully! Corporate layouts are now available.";
    } else {
      throw new Error("Source presentation is empty.");
    }
  } catch (e) {
    console.error("Error in initializeTheme:", e);
    throw e;
  }
}
