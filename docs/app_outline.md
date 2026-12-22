# DialedIn — Tune Your Cup (App Outline & Styling Brief)

## Project Overview
DialedIn is a setup-first coffee dial-in log and AI-powered extraction advisor built with React/Vite, Django REST Framework, PostgreSQL, Redis, Docker Compose, and Nginx, deployed on AWS EC2 with HTTPS at https://dialedin-app.duckdns.org.

## Tech Stack & Directory Structure
- Frontend: React + Vite (frontend/)
  - Entry & Favicons: frontend/index.html (DO NOT MODIFY — favicons and page title are already live)
  - Public Branding Assets (frontend/public/):
    - /Dialedin_browser_icon_light.svg & /Dialedin_browser_icon_dark.svg (favicons, already wired in index.html)
    - /Dialedin_wordmark_icon_light.svg (light mode wordmark)
    - /Dialedin_wordmark_icon_dark.svg (dark mode wordmark)
  - Main App Logic: frontend/src/App.jsx, frontend/src/WeatherBanner.jsx, frontend/src/api.js
  - Styling: frontend/src/App.css, frontend/src/index.css
- Backend: Django + DRF (backend/)
  - user_app/ — Authentication (register, login, logout)
  - log_app/ — Brew logs CRUD, equipment presets, Gemini AI diagnosis (diagnose_brew_log)
- Infrastructure: Docker Compose (docker-compose.yml + docker-compose.prod.yml), PostgreSQL (db), Redis (redis), Nginx (nginx).
- Planning & Reference Docs (docs/):
  - docs/app_outline.md — This file
  - docs/user_journey.md — Step-by-step user flows and user stories
  - docs/wireframes/ — Early concept wireframes (layout reference ONLY). Note: These wireframes predate the final sideways-cup "D" SVG branding and do not show the Fahrenheit/Celsius (°F/°C) temperature toggle added during development. Do NOT copy the old logo or remove the °F/°C toggle; always use the official SVGs in frontend/public/ and keep all current working features.

## Working Features (DO NOT BREAK)
- User registration, login, and logout (including state cleanup on logout)
- Brew log creation, viewing, and editing
- Temperature sanity checks, Fahrenheit/Celsius (°F/°C) toggle, and equipment/brew method fields
- Weather banner (WeatherBanner.jsx)
- Server-side Gemini API extraction diagnosis

## Visual & Branding Requirements
1. Remove placeholder text: Delete "DialedIn (Barebones Test UI)" everywhere it appears.
2. Wordmark placement (automatic dark/light switching):
   - Use <picture> on the Login/Register screen and in the authenticated top navbar so the wordmark matches prefers-color-scheme:
     <picture>
       <source srcset="/Dialedin_wordmark_icon_dark.svg" media="(prefers-color-scheme: dark)" />
       <img src="/Dialedin_wordmark_icon_light.svg" alt="DialedIn — Tune Your Cup" />
     </picture>
3. Color Palette (Section 508 / WCAG 2.1 AA):
   - Background / Surface: #1C1917 dark (Espresso Roast) | #FAFAF9 light (Steamed Milk)
   - Primary Text: #FAFAF9 dark (Steamed Milk) | #1C1917 light (Espresso Roast) — 17.1:1 contrast
   - Brand Accent / Icon / Links: #F59E0B dark (Crema Amber, 8.2:1) | #B45309 light (Toasted Caramel, 4.8:1)
   - Subtle Border: #292524 dark (Dark Roast) | #E7E5E4 light (Warm Stone)

   CRITICAL CONTRAST GUARDRAIL: NEVER use #F59E0B for text, links, or thin icons on a light background (2.1:1 contrast, fails Section 508). Always use #B45309 (or #92400E for hover/small text) in light mode.

   CSS Variables (use these in frontend/src/index.css):
   :root {
     --bg-primary: #FAFAF9;
     --bg-surface: #FFFFFF;
     --text-primary: #1C1917;
     --text-muted: #57534E;
     --accent: #B45309;
     --accent-hover: #92400E;
     --border-subtle: #E7E5E4;
   }
   @media (prefers-color-scheme: dark) {
     :root {
       --bg-primary: #1C1917;
       --bg-surface: #292524;
       --text-primary: #FAFAF9;
       --text-muted: #A8A29E;
       --accent: #F59E0B;
       --accent-hover: #FBBF24;
       --border-subtle: #44403C;
     }
   }

4. Section 508 / Accessibility:
   - WCAG AA contrast ratios on all text, buttons, and inputs
   - Explicit <label htmlFor="..."> paired with every form input
   - Visible keyboard focus states (:focus-visible)
   - Descriptive alt text on logo images
   - Semantic HTML (<header>, <nav>, <main>, <section>, <form>)