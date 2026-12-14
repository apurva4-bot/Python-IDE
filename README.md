# pyDE

A small Python IDE that runs in the browser. You write code, hit Run, and it actually runs on a real Python interpreter on the server, not a fake one in the browser. Your projects and files are saved in a database, so they're still there the next time you open it.

I wanted something lighter than PyCharm for quick scripts and practice, but nicer to look at than most online editors. It ended up with a warm brown "autumn" look, and now there's a light version too.

**Live:** https://pyde-phi.vercel.app

![pyDE studio, dark theme](screenshots/studio-dark.png)

![pyDE studio, light theme](screenshots/studio-light.png)

## What it can do

- Write Python with syntax highlighting, line numbers, code folding, bracket matching and search/replace
- Run code and see stdout, errors, exit code and how long it took. You can give it input for `input()` too
- Format code with **black** (falls back to autopep8) and check it with **pyflakes**. Problems show up in their own tab
- Plots: if your code uses matplotlib, the chart shows up under the output
- Install or remove pip packages from inside the app, plus a small terminal for `python` and `pip` commands
- Organise files into projects. Everything autosaves
- A notes page with basic formatting (headings, lists, checkboxes, code blocks) and a place to keep links
- A snippets page for saving bits of code you keep reusing
- Dark and light themes. The sun/moon button in the top bar switches between them and it remembers your choice

![Notes page, light theme](screenshots/notes-light.png)

## How it's built

| Part | What it uses |
|---|---|
| Frontend | React, Vite, Tailwind CSS, CodeMirror 6 |
| Backend | Node.js + Express 5 |
| Database | PostgreSQL with Drizzle ORM |
| Running code | Python 3 in a virtual environment, started as a separate process for each run |
| API | Written as an OpenAPI spec, then the client hooks and Zod validators are generated from it with Orval |

It's a pnpm workspace. The parts that matter most:

```
artifacts/pyde/          the React app
artifacts/api-server/    the Express API (routes are in src/routes/pyde.ts)
lib/db/                  database schema
lib/api-spec/            openapi.yaml
lib/api-client-react/    generated API hooks used by the frontend
local-db/                tiny script that runs Postgres locally, no install needed
```

## Running it on your own computer

You need **Node.js 24**, **pnpm** and **Python 3.13** (other 3.x versions should be fine).

```bash
pnpm install

# Python tools the IDE uses
python -m venv .venv
.venv\Scripts\python -m pip install black autopep8 pyflakes matplotlib numpy   # Windows
# .venv/bin/python -m pip install ...                                          # Mac/Linux

# local database (only needed once)
cd local-db && npm install && cd ..
```

On Windows, after that you can just double-click **`start-local.bat`**. It opens three windows (database, API, website) and then opens http://127.0.0.1:5173 in your browser. Close the windows to stop it.

If you'd rather start things by hand:

```bash
# 1. database, runs on port 5433
node local-db/start-db.mjs

# 2. API, runs on port 8080
DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5433/pyde
cd lib/db && npx drizzle-kit push --config ./drizzle.config.ts --force   # creates the tables
cd artifacts/api-server && node build.mjs && PORT=8080 node dist/index.mjs

# 3. website, runs on port 5173
cd artifacts/pyde && PORT=5173 BASE_PATH=/ npx vite --config vite.config.ts
```

> If you use Git Bash on Windows, put `MSYS_NO_PATHCONV=1` in front of the last command, otherwise Git Bash turns `BASE_PATH=/` into a Windows folder path.

## Deployment

The live version is split across two hosts:

- **Render** runs the API and the Postgres database. It uses the `Dockerfile` (Node plus Python, with black, pyflakes and matplotlib installed) and `render.yaml`, so in Render you just make a new Blueprint from this repo.
- **Vercel** hosts the website. The build settings are in `vercel.json`. Set one environment variable there, `VITE_API_URL`, to your Render address (for example `https://pyde-api.onrender.com`).

Both deploy from the `pyde` branch and update automatically when it changes.

## Things to know

- **There's no login right now.** Anyone who has the link can run code on the server, so don't share it widely as is. Clerk sign-in is still in the code and turns back on if you set `VITE_CLERK_PUBLISHABLE_KEY` (frontend) and `CLERK_SECRET_KEY` (backend).
- The free Render plan puts the API to sleep after about 15 minutes without use. The first thing you do after that can take a minute while it wakes up.
- The free Render database expires after 30 days unless you upgrade it.
- File uploads in notes need Replit's object storage, so they don't work outside Replit. Adding links works everywhere.
- Code that opens windows (tkinter, PyQt and so on) can't run here because there's no screen on the server. pyDE tells you when it spots that.
- Each run has a time limit, so a script that never finishes gets stopped.

## Background

pyDE started on Replit. I later moved it so it could run on my own Windows laptop and deployed it on Render and Vercel. Getting there meant making Clerk optional, putting back the Windows builds of esbuild/rollup/Tailwind, fixing a couple of Windows path issues, and adding the local database script.
