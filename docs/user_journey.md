# DialedIn — User Journey & User Stories

## Step-by-Step User Flow

### 1. Unauthenticated Landing (Login / Register)
- User visits `https://dialedin-app.duckdns.org`.
- Sees a clean, centered authentication card featuring the **DialedIn** wordmark (`/Dialedin_wordmark_icon_light.svg`) and tagline *"Tune Your Cup"*.
- No placeholder headings (e.g., `"Barebones Test UI"`).
- User can toggle smoothly between **Login** and **Register** forms.
- On submit:
  - Validation errors display clearly with accessible contrast.
  - On success, user is taken straight into the authenticated dashboard.

### 2. Authenticated Top Navbar
- Displays the **DialedIn** wordmark on the left.
- Displays a clear, accessible **Logout** button on the right (plus any existing navigation/user context).
- Clicking **Logout** clears session/auth state cleanly and returns the user to the Login card.

### 3. Main Dashboard & Weather Banner
- Displays `WeatherBanner` styled to match the warm coffee palette without dominating the screen.
- Provides a clear action/section to log a new brew and browse existing brew logs.

### 4. Creating & Editing Brew Logs
- User fills out brew parameters (coffee bean, dose, yield, brew time, pre-infusion, temperature, equipment/grinder settings, tasting notes, rating).
- Inputs are grouped logically with clear labels and responsive spacing.
- User can edit an existing brew log inline or via a clean form state without losing data.

### 5. AI Extraction Diagnosis
- User triggers the Gemini-powered diagnosis on a brew log.
- Diagnosis output renders in a clearly separated, readable card so tasting notes and adjustment suggestions stand out cleanly.

## Core User Stories
- **As a new user**, I want a clean, branded Login/Register screen so the app feels trustworthy and easy to use.
- **As a home barista**, I want to log and edit my espresso and coffee brews with clearly labeled inputs so I can track extractions without squinting at unstyled forms.
- **As a logged-in user**, I want a clear Logout button in the header so I can securely end my session and clear my state.
- **As a keyboard or screen-reader user**, I want proper form labels, alt text, focus outlines, and strong color contrast so I can navigate the entire app comfortably.