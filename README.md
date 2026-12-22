# DialedIn — Tune Your Cup

Psst! Hey, you! 
Yeah, YOU!

Do you like coffee? No, no... Do you *really* like coffee? Like, *actually* like coffee?

If you don't, you probably think those of us who obsess over this are a little ridiculous for weighing beans to the tenth of a gram and blaming the humidity for a sour morning. Fair enough. Still, whether you're pulling espresso on a dialed-in home rig, running an AeroPress, or trying to get *something* drinkable out of some of the less than desirable instant coffees out there without drowning it in enough cream and sugar to legally classify it as a milkshake, keeping track of what actually works beats guessing every morning.

So if you're just trying to get the best out of your morning caffeinating (or whatever time of day your next hit happens to be...who am I to judge?), **DialedIn** is the brew log and troubleshooting companion you didn't know you wanted.

**DialedIn** is a full-stack coffee tasting log, brew tracker, and extraction advisor. Save your beans and equipment setups, log the numbers and tasting notes that matter, see what other people are brewing in the Discovery Feed, and get tailored dial-in advice powered by Google's Gemini API.

## Live App
- **Production URL:** https://dialedin-app.duckdns.org

## Tech Stack
- **Frontend:** React, Vite, CSS Variables (WCAG 2.1 AA dark/light mode), axios
- **Backend:** Django, Django REST Framework, Gunicorn, Psycopg3
- **Database & Cache:** PostgreSQL, Redis
- **Infrastructure:** Docker Compose, Nginx (reverse proxy + HTTPS via Certbot/Let's Encrypt), AWS EC2

## External APIs
1. **Google Gemini API** *(server-side via Django `requests`)*: Powers **Diagnose Brew**, analyzing your dose, yield, brew time, pre-infusion, temperature, equipment, rating, and tasting notes to return practical dial-in adjustments. The API key stays strictly on the server in environment variables.
2. **Open-Meteo API** *(client-side weather banner)*: Pulls local temperature and relative humidity so you have a heads-up when ambient moisture might slow down your extraction.

## Features
- **Authentication:** Register, log in, log out, and update your profile and equipment presets.
- **Full CRUD from the UI:** Create, read, update (`PATCH`), and delete saved coffee roasts, equipment presets, and brew logs, plus a built-in volume-to-grams unit converter modal.
- **Community Discovery Feed:** Browse public brews shared by other users with scannable parameter chips, tasting notes, and gear details.
- **Responsive Layout:** Built to work on desktop and mobile with a compact sticky navigation bar.

## Running Locally with Docker Compose
1. Clone the repository:
   ```bash
   git clone https://github.com/jagrajeda/DialedIn-Jose-Grajeda-CP-Personal-Project.git
   cd DialedIn-Jose-Grajeda-CP-Personal-Project
   ```
2. Create a `.env` file from the provided template and fill in your local values (no real secrets are committed):
   ```bash
   cp .env.example .env
   ```
3. Start the application stack:
   ```bash
   docker compose up --build
   ```
4. Access the app at `http://localhost` (or your configured local port).

## Environment Variables
All required environment variables are documented with placeholder values in `.env.example` (including Django `SECRET_KEY`, PostgreSQL credentials, `REDIS_URL`, and `GEMINI_API_KEY`). Never commit real secrets or `.env` files to version control.