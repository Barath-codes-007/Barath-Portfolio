# Barath — Developer Portfolio + CMS

A full-stack personal developer portfolio for **Barath (Python Developer | Web Developer)**, with a public site backed entirely by a database and a secure admin CMS for managing projects, messages, and settings — no HTML editing required to add a project.

- Live public site: hero, about, skills, projects (filter/search), learning journey, live statistics, services, contact
- Admin CMS at `/admin/login`: full project CRUD, publish/feature toggles, duplicate, JSON import/export, contact message inbox, site settings
- Dark/light theme with system-preference detection, saved to `localStorage`
- Fully responsive (320px → 1920px+), accessible (semantic HTML, ARIA, keyboard nav, focus states, reduced-motion support)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3, Flask |
| Database | SQLite (dev) / PostgreSQL (production) via SQLAlchemy |
| Auth | Flask-Login + Werkzeug password hashing |
| Security | Flask-WTF (CSRF), Flask-Limiter (rate limiting), security headers |
| Frontend | HTML5, CSS3 (no framework), vanilla JavaScript |
| Deployment | Gunicorn, Render-ready (`render.yaml`) |
| Testing | Pytest |

---

## Project Structure

```
barath-portfolio/
├── app/
│   ├── __init__.py        # App factory, extensions, security headers, error handlers
│   ├── models.py           # SQLAlchemy models (users, projects, categories, technologies, messages, settings)
│   ├── seed.py              # Seeds default categories/technologies/demo projects/settings on first run
│   ├── routes/
│   │   ├── main.py          # Public site routes (home, project detail, contact, robots.txt, sitemap.xml)
│   │   ├── admin.py         # Admin auth + CMS (project CRUD, messages, settings, import/export)
│   │   └── api.py           # Public JSON API (GET /api/projects, /api/projects/<slug>)
│   ├── templates/
│   │   ├── base.html, index.html, project_detail.html
│   │   ├── admin/            # Admin dashboard templates
│   │   └── errors/           # 404 / 403 / 429 / 500 pages
│   └── static/
│       ├── css/ (style.css, admin.css)
│       ├── js/ (main.js, admin.js)
│       ├── img/ (favicon.svg)
│       └── uploads/           # Project images uploaded via the admin (gitignored)
├── instance/                  # SQLite database lives here in dev (gitignored)
├── tests/
│   └── test_app.py            # Pytest suite: public routes, auth, CRUD, contact form
├── .env.example
├── .gitignore
├── .python-version
├── requirements.txt
├── run.py
├── render.yaml
├── LICENSE
└── README.md
```

---

## Installation & Local Development

### 1. Clone and enter the project
```bash
git clone <your-repo-url>
cd barath-portfolio
```

### 2. Create a virtual environment

**macOS / Linux**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

**Windows**
```powershell
python -m venv .venv
.venv\Scripts\activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure environment variables
```bash
cp .env.example .env
```
Then edit `.env` and set:
- `SECRET_KEY` — generate with `python -c "import secrets; print(secrets.token_hex(32))"`
- `ADMIN_PASSWORD` — the password for the single admin account (username: `admin`). **The admin login is disabled until this is set.**

### 5. Run the app
```bash
python run.py
```
Visit `http://localhost:5000`. The database is created automatically on first run (SQLite, in `instance/portfolio.db`) and seeded with the demo projects and default categories/technologies. The admin account (`admin` / your `ADMIN_PASSWORD`) is also created automatically on first run if `ADMIN_PASSWORD` was set.

Admin CMS: `http://localhost:5000/admin/login`

---

## Running Tests

```bash
pytest
```

The test suite covers: homepage rendering, the public projects API, project detail pages (including 404s), the contact form (valid + invalid submissions), admin authentication (success/failure), unauthorized access to the CMS, and project create/edit/delete through the admin.

---

## Adding a Project (no code required)

1. Log in at `/admin/login`.
2. Go to **Add Project**, fill in the fields (name, description, category, technologies, links, image), and save.
3. It appears immediately on the public site, and the homepage statistics (total projects, featured count, etc.) update automatically — they are always calculated live from the database, never hard-coded.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `SECRET_KEY` | Yes | Signs sessions and CSRF tokens |
| `ADMIN_PASSWORD` | Yes (to enable admin login) | Password for the `admin` account, created on first run |
| `DATABASE_URL` | No | Defaults to local SQLite; set to a `postgresql://...` URL in production |
| `FLASK_ENV` | No | Set to `production` on your host |
| `MAIL_*` | No | Optional; contact messages are always stored in the database regardless |

No secrets are hard-coded anywhere in the source, and `.env` is git-ignored.

---

## Deploying to Render

1. Push this repo to GitHub.
2. In Render, create a **Blueprint** from the repo — it will read `render.yaml` and provision both the web service and a PostgreSQL database automatically.
3. Set the `ADMIN_PASSWORD` environment variable in the Render dashboard (it's marked `sync: false` in `render.yaml` so it's never stored in the repo).
4. Deploy. Render runs:
   - Build: `pip install -r requirements.txt`
   - Start: `gunicorn "run:app"`

On first boot, the app creates all tables, seeds default data, and creates the admin account from `ADMIN_PASSWORD`.

---

## Security

- Passwords hashed with Werkzeug (`generate_password_hash` / `check_password_hash`) — never stored or logged in plaintext.
- No hard-coded credentials anywhere; the app **will not** create an admin account unless `ADMIN_PASSWORD` is explicitly set.
- CSRF protection on all state-changing requests (Flask-WTF).
- Rate limiting on login (10/min) and the contact form (5/min) via Flask-Limiter.
- Parameterized queries throughout via SQLAlchemy — no raw string-built SQL.
- Security headers set on every response (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- Session cookies are `HttpOnly` and `SameSite=Lax`, and `Secure` when `FLASK_ENV=production`.
- Uploaded images are validated by extension and capped at 5MB; filenames are sanitized with `secure_filename`.
- Production tracebacks are never shown to users — custom 404/403/429/500 pages handle all errors.

**Note on rate limiting:** this project uses Flask-Limiter's default in-memory storage, which is fine for a single-instance deployment but resets on restart and doesn't share state across multiple server processes. For a multi-instance production deployment, point it at Redis via `Limiter(storage_uri="redis://...")`.

---

## Troubleshooting

- **"Admin account not configured" on `/admin/login`** — set `ADMIN_PASSWORD` in `.env` (or your host's environment variables) and restart the app; the account is only created on startup.
- **Changes to `.env` not taking effect** — restart the Flask process; environment variables are read once at startup.
- **SQLite locked / database errors in dev** — stop any other running instance of the app; SQLite doesn't handle concurrent writers well (this is why production uses PostgreSQL).
- **Images not showing after upload** — confirm the file is one of `png/jpg/jpeg/webp/gif` and under 5MB; check `app/static/uploads/` exists and is writable.
- **Styles look unstyled after a fresh clone** — make sure you're running through Flask (`python run.py`), not opening the HTML files directly; templates rely on Flask's `url_for` for static assets.

---

## License

MIT — see [LICENSE](LICENSE).

🔗 **Live Demo:** [barath-portfolio-6.onrender.com](https://barath-portfolio-6.onrender.com)
