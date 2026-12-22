---
name: dialedin-api-conventions
description: DialedIn API and frontend conventions. Use when adding or changing Django REST Framework views, serializers, models or routes in coffee_app, log_app or user_app, calling external APIs (Gemini, Open-Meteo), or styling the React frontend.
---

# DialedIn conventions

Stack: React + Vite (`frontend/`), Django REST Framework (`backend/`), PostgreSQL, Redis, Docker Compose, Nginx.
Apps: `coffee_app` (coffee bags), `log_app` (brew logs, equipment presets, Gemini diagnosis), `user_app` (register, login, logout, profile).

## REST routes and HTTP methods

- Plural, noun-based routes under `/api/`: `coffees/`, `logs/`, `logs/equipment/`, `users/profile/`. Detail routes use `<int:pk>/`.
- Actions that are not CRUD hang off the resource: `POST logs/<pk>/diagnose/`.
- Methods: `GET` read, `POST` create, `PUT` replace/update, `PATCH` partial update, `DELETE` remove.
- **Every method the frontend sends must exist on the view.** `APIView` only answers methods you define, otherwise DRF returns `405 Method "X" not allowed`.
- `BrewLogDetailView` pattern: `put()` builds the serializer with `partial=True`, and `patch()` simply `return self.put(request, pk)`. The React edit form uses `api.patch(...)`. Reuse this pattern for other detail views (for example `CoffeeDetailView` has `put` only today; add the same `patch` before the UI edits coffees).
- Function views use `@api_view([...])`; list every method the route supports (see `equipment_delete`: `PUT`, `PATCH`, `DELETE`).
- Status codes: `200` read/update, `201` create, `204` delete, `400` serializer errors, `401/403` auth, `404` not found or not owned, `502` upstream (Gemini) failure.

## Auth and ownership

- Every view sets `permission_classes = [IsAuthenticated]` (token auth, `Authorization: Token <token>`). Only register/login are open.
- Scope every queryset and lookup by `request.user` (`Model.objects.get(pk=pk, user=request.user)`); return `404` for rows the user does not own.
- Never accept `user` from the request body. Keep `user` out of serializer fields and attach it with `serializer.save(user=request.user)`.
- When a payload references another model (for example `coffee` on a brew log), verify that object belongs to `request.user`.
- Only `is_public=True` brew logs may be returned to other users (Discover feed).

## Serializers and models

- One `ModelSerializer` per model in the app's `serializers.py`; validate with `serializer.is_valid()` and return `serializer.errors` with `400`.
- Read-only/derived fields (for example `coffee_roaster`, `coffee_name`, `username`) are exposed from related models, not stored twice.
- Models live in PostgreSQL via Django ORM; schema changes need a migration (`python manage.py makemigrations`). Do not use SQLite.
- Temperatures are stored in Celsius (`water_temp_c`); the frontend converts for the °F/°C toggle.

## Secrets and external APIs

- Keys come from environment variables via `os.getenv(...)`: `SECRET_KEY`, `GEMINI_API_KEY`, `POSTGRES_*`, `REDIS_URL`. Names are listed in `.env.example`; real values live only in `.env` (git-ignored).
- Never hard-code keys, never commit `.env`, never return keys or raw upstream error bodies containing keys to the client, and never read `.env` in tooling.
- Gemini is called **server-side only** (`diagnose_brew_log`) with the key in the `x-goog-api-key` header, a request timeout, and a `502` on upstream failure. The frontend never sees the key.
- Redis is configured as Django's cache (`CACHES` in `settings.py`, `REDIS_URL`). Use `django.core.cache` for repeatable external calls (set a sensible TTL and a stable cache key). At the time of writing no view caches yet and Open-Meteo is fetched from the browser in `WeatherBanner.jsx`; if either is moved behind the API, cache it.
- Always set timeouts on outbound `requests` calls and handle `requests.RequestException`.

## Frontend styling

- Colors come only from the CSS variables in `frontend/src/index.css` (`--bg-primary`, `--bg-surface`, `--text-primary`, `--text-muted`, `--accent`, `--accent-hover`, `--border-subtle`, plus `--border-input`, `--on-accent`, `--danger`). Component styles live in `frontend/src/App.css`.
- **No Tailwind utility classes and no hard-coded hex colors** in JSX, inline styles or CSS outside the `:root` palette blocks.
- Never use `#F59E0B` for text, links or thin icons on a light background (2.1:1). Light mode uses `--accent` (`#B45309`) and `--accent-hover` (`#92400E`).
- Accessibility (WCAG 2.1 AA / Section 508): every input has `<label htmlFor>` with a matching `id`, visible `:focus-visible` outlines, semantic landmarks, descriptive `alt` text, and dialogs with `role="dialog"`, `aria-modal`, `aria-labelledby` and Escape-to-close.
- Do not edit `frontend/index.html` (favicons and title are already live). Keep the °F/°C toggle, weather banner, and logout state cleanup working.
- Verify frontend changes with `npm run build` from `frontend/`.
