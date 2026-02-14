# HQ Auto Panel Cutter

## Overview

HQ Auto Panel Cutter is a client-side web application for automatically cutting comic book pages into individual panels. Users upload a comic page image, adjust sensitivity and minimum panel height parameters, and the app processes the image using canvas-based pixel analysis to detect and extract individual panels. The entire processing happens in the browser with no backend required.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend-Only Architecture
This is a pure static frontend application with no backend, server, or build system. It consists of three files:

- **index.html** - Single page with upload controls, sensitivity slider, minimum height input, and a results area
- **script.js** - Core logic for image loading, canvas-based pixel analysis, and panel detection/cutting
- **style.css** - Dark theme UI styling with CSS custom properties

### Panel Detection Algorithm
The app uses HTML5 Canvas to analyze uploaded images pixel-by-pixel:
1. Image is drawn onto an off-screen canvas
2. Rows of pixels are scanned to detect "blank" (white/near-white) horizontal lines
3. Consecutive blank rows are used as separators between panels
4. Sensitivity parameter (200-255) controls what RGB values count as "blank"
5. Minimum panel height parameter filters out noise/small gaps

**Note:** The `script.js` file appears to be incomplete/truncated - the `cutPanels()` function is cut off mid-implementation. The scanning loop and panel extraction logic need to be completed.

### Key Design Decisions
- **Client-side only processing**: All image manipulation happens in the browser via Canvas API, meaning no server costs and full privacy (images never leave the user's device)
- **No build tools or frameworks**: Plain HTML/CSS/JS for simplicity and zero configuration
- **Pixel sampling optimization**: The scanning loop skips pixels (`x += 12`) rather than checking every pixel in a row, trading some accuracy for speed on large images

### UI Design
- Dark theme using CSS custom properties for consistent theming
- Gradient text header styling
- Card-based layout with rounded corners and box shadows
- Responsive design with max-width container

## External Dependencies

This project has **no external dependencies** - no npm packages, no CDNs, no APIs, no databases. Everything runs with vanilla browser APIs:

- **HTML5 Canvas API** - For image pixel manipulation and analysis
- **FileReader API** - For loading uploaded images as data URLs

No server, database, or third-party services are needed. To run the app, simply serve the static files (e.g., with a simple HTTP server).