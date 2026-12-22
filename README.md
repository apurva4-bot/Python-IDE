# pyDE

A small Python IDE that runs in the browser. You write code, hit Run, and the output, charts and tables show up right there. Nothing to install, and your projects are still there the next time you log in.

I wanted one place to practise Python and machine learning without jumping between PyCharm, Colab and a notes app, and I wanted it to look cosy instead of like office software. So it has a warm brown theme, a light version of it, a baby pink one with cherry blossoms, a midnight one with a cat watching the moon, cats for profile pictures, and a soft little "uh-oh" when your code breaks.

**Live:** https://pyde-phi.vercel.app

![pyDE studio, dark theme](screenshots/studio-dark.jpg)

![pyDE studio, light theme](screenshots/studio-light.jpg)

## What it can do

**Coding**

- Code cells like Colab and Jupyter. Each cell has its own Run button and output, and cells in a file share variables. Ctrl+Enter runs a cell, Shift+Enter runs it and moves on, and Ctrl+Shift+Enter runs them all. A Clear button on each output wipes it when you're done with it
- Text cells, like Colab's "+ Text". They hold notes written in markdown: headings, **bold**, *italic*, lists, tables, links, quotes and code. Double-click one (or press Enter) to edit it, with a small format bar and a live preview; Esc or Shift+Enter shows it again. Running skips them.
- An editor with syntax colours, line numbers, code folding and search/replace
- Output appears while the code is still running, and a Stop button ends endless loops
- `input()` works like a terminal: when your code asks, a box appears right after the prompt in the cell, you type and press Enter, and the same run carries on (Ctrl+D ends the input). Answers can also be written ahead of time in the Input tab, one per line, and those are used first. Typing into a running cell needs a browser that can pause Python (Chrome and Edge can); elsewhere the Input tab is the way
- Tips under a cell for two common slips: a `while` loop whose variable never changes inside it (it says which line and which variable, so you know to press Stop and fix it), and a function you defined but never called. A run that goes quiet for a while gets a gentle reminder that Stop is there. Output stops at 5,000 lines, so a loop that prints forever can't freeze the page
- Formatting with **black** and checking with **pyflakes**
- Files sorted into projects (folders), saved automatically. Each file is a slim coloured row you can rename. Folders can be renamed and deleted with the pencil and bin next to the folder picker

**Charts and machine learning**

- matplotlib, seaborn, plotly, OpenCV and pandas results show up under the cell that made them. Click a picture to enlarge it or save it
- pandas, scikit-learn, XGBoost, LightGBM, SciPy, statsmodels and more load by themselves when you import them
- Add your own CSV or Excel files and open them by name. Files your code saves can be downloaded

**Everything else**

- A Practice page with 98 placement-style problems (math, strings, arrays, Python basics, searching and sorting, recursion, matrices, dynamic programming, graphs). Most are the kind service companies keep asking in their coding rounds: leap year, perfect and strong numbers, number to words, Roman numerals, Caesar cipher, password checks, word frequency, merging intervals, matrix multiplication and so on. You write a function, try it on the examples, then submit it against hidden tests with edge cases and big inputs. Each problem has a time limit, so a slow answer fails just like in a real coding round. There's also a timed mock test: 3 questions in 45 minutes, no hints
- A Progress page that charts what you've solved: submits and solves per day, each topic, typical time to solve by level, mock test scores, your streak, and what to practise next. Every number sits in its own coloured tile, with rings for solved and first-try rate
- Screen time for every folder. A small pill in the Studio shows today's time, the last 7 days as tiny bars and the folder's total, and Progress has the full picture: time each day and where it went. It only counts while the Studio is on screen and you've done something in the last few minutes (or code is running), so a forgotten tab doesn't pile up hours. It's saved to your account
- A Dictionary page: 350 words from Python, DSA, machine learning, DBMS and SQL, operating systems, networks, Git and pyDE itself, each in one plain sentence with a tiny example, and interview tips on the ones placement rounds ask about. Search it or filter by topic
- 79 ready-made snippets for placement practice: number programs, strings, arrays, sorting, recursion and patterns, linked lists, trees and graphs, dynamic programming and Python concepts, plus tips for online coding tests. Each one runs as it is, with a note on when to use it and how fast it is
- An Assistant that can see your open file and last output, so you can ask why something broke. It talks like a person, follows up on what you said earlier, and remembers the chat in your browser (the last 40 messages, per account) until you clear it. It runs on free AI services
- Notes with headings, numbered lists, checklists, colours, emojis, pictures, code blocks and attached files. Common typos are fixed as you type, and you can turn that off. The page you write on has a picture behind it that changes with the theme: a cat behind a curtain in pink, fawn fur in light brown, dark flowers in dark brown and a cat with glowing eyes in midnight
- A snippets page for code you keep reusing
- Accounts with a Gmail address and password, so your projects and notes stay private, with cat profile pictures to pick from
- A soft chime when a cell run works and a soft falling "uh-oh" when it fails. Each theme has its own pair: a bell in dark, wooden marimba taps in light, glass bells in pink and a music box in midnight. The good sound always goes up and the error always comes down, so you can tell them apart without looking. They play only when a run finishes, and the speaker button mutes both. A small timer on each cell counts up while it runs and shows how long it took
- A sidebar that folds down to icons when you want more room
- Dark, light, pink and midnight themes, all on one button. Every theme has the same modern look in its own colours: rounder frosted panels, pill buttons and a pill switch for the output tabs. In the dark and light brown themes the panels also have a thin gold edge and a soft lamp-like glow along the top

![Notes page, light theme](screenshots/notes-light.jpg)

## How it's built

| Part | What it uses |
|---|---|
| Frontend | React, Vite, Tailwind CSS, CodeMirror 6 |
| Backend | Node.js + Express 5 |
| Database | PostgreSQL with Drizzle ORM |
| Running code | [Pyodide](https://pyodide.org) (Python compiled for the browser) in a web worker, or Python 3 on the server |
| Assistant | Google Gemini, with Groq as a backup, called from the backend |
| API | Written as an OpenAPI spec, then the client hooks and Zod validators are generated from it with Orval |

Code runs in your own browser by default. The free server is tiny, so training a model there would take forever, while your laptop handles it fine. You can switch to the server in the Packages tab if you need it.

It's a pnpm workspace. The parts that matter most:

```
artifacts/pyde/          the React app
artifacts/api-server/    the Express API (routes are in src/routes)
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
# .venv/bin/python -m pip install ...                                          # Linux

# local database (only needed once)
cd local-db && npm install && cd ..
```

On Windows, after that you can just double-click **`start-local.bat`**. It opens three windows (database, API, website) and then opens http://127.0.0.1:5173 in your browser. Close the windows to stop it.

If you'd rather start things by hand, open three terminals in the project folder. These commands are for Git Bash or a Linux shell:

```bash
# terminal 1: database, port 5433
node local-db/start-db.mjs
```

```bash
# terminal 2: API, port 8080
export DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5433/pyde
(cd lib/db && npx drizzle-kit push --config ./drizzle.config.ts --force)   # creates the tables
cd artifacts/api-server
node build.mjs
PORT=8080 node dist/index.mjs
```

```bash
# terminal 3: website, port 5173
cd artifacts/pyde
MSYS_NO_PATHCONV=1 PORT=5173 BASE_PATH=/ npx vite --config vite.config.ts --host 127.0.0.1
```

`MSYS_NO_PATHCONV=1` only matters in Git Bash, which otherwise turns `BASE_PATH=/` into a Windows folder path.

Macs won't work as is: `pnpm-workspace.yaml` skips the Mac builds of esbuild, rollup and Tailwind. Remove the `darwin` lines there and run `pnpm install` again.

### Turning on the Assistant

The Assistant stays off until the API server has a Gemini key, which is free from [Google AI Studio](https://aistudio.google.com/apikey). Set it as an environment variable, never in the code. Everything except the first one is optional:

| Variable | Default | What it does |
|---|---|---|
| `GEMINI_API_KEY` | | turns the Assistant on |
| `GROQ_API_KEY` | | backup for when Gemini's free limit runs out |
| `GEMINI_MODELS` | `gemini-3.8-flash,gemini-3.5-flash-lite` | Gemini models, tried in this order |
| `GROQ_MODEL` | `openai/gpt-oss-120b` | which Groq model to use |
| `ASSISTANT_USER_DAILY_LIMIT` | 40 | questions per person per day |
| `ASSISTANT_SITE_DAILY_LIMIT` | 300 | questions per day for the whole site |

## Deployment

The live version is split across two hosts:

- **Render** runs the API, and **Neon** holds the Postgres database. It uses the `Dockerfile` (Node plus Python, with black, pyflakes and matplotlib installed) and `render.yaml`, so in Render you just make a new Blueprint from this repo. Add `GEMINI_API_KEY` under the service's Environment page if you want the Assistant. Set `DATABASE_URL` there to the connection string of a free Neon database.
- **Vercel** hosts the website. The build settings are in `vercel.json`. Set one environment variable there, `VITE_API_URL`, to your Render address (for example `https://pyde-api.onrender.com`).

Both deploy from the `pyde` branch and update automatically when it changes.

## Things to know

- You can use pyDE without logging in. What you save then belongs to that browser only, and when you log in it moves into your account.
- The hidden tests on the Practice page are hidden from view, not secret: they ship with the page, and your answer is checked in your own browser. It's a practice tool, not an exam.
- The server's Python packages can't be changed from the website, so one visitor can't break things for everyone. To use another package, run your code in the browser, which installs it for you. On your own computer, set `ALLOW_PACKAGE_CHANGES=1` for the API to turn installing back on.
- There's no password reset yet, so don't forget yours.
- The first run of a library downloads it, which can take up to a minute. After that it's quick.
- TensorFlow and PyTorch don't run in the browser, and they're too big for the free server.
- Outputs stay while the tab is open. After a refresh your code is still there, but you run the cells again, and the same goes for variables after you press Stop.
- Cells are saved as a normal `.py` file with a `# %%` line between them, the same way VS Code does it. A text cell starts with `# %% [markdown]` and its lines are comments, so the file still runs anywhere, and VS Code and Jupyter open it as a text cell.
- Data files you add for your code are kept in your browser, so they are still there after a refresh, but only on that computer and that browser. Clearing the browser's site data removes them.
- Questions to the Assistant are sent to Google Gemini or Groq together with the open file and its last output. On Gemini's free tier Google may use them to improve its products, so don't send anything private.
- The free Render plan puts the API to sleep after about 15 minutes without use. The first thing you do after that can take a minute while it wakes up. The page starts waking it as soon as it opens and shows a "Waking up the server" card with a timer meanwhile. A GitHub Actions job (`.github/workflows/keep-api-awake.yml`) pings it every 5 minutes from about 7:30 am to 12:30 am India time, so it is usually awake then. At night it is left to sleep, because Render's 750 free hours a month are shared by all your free services.
- The database is a free [Neon](https://neon.com) Postgres: 1 GB, and it doesn't expire. It pauses after 5 quiet minutes, so the first thing after a pause takes about a second longer. pyDE first used Render's free database, which is deleted after 30 days; with `OLD_DATABASE_URL` set, the server copies an old database into an empty new one once when it starts (`lib/db/src/move.ts`).
- Files attached to notes are stored in the Postgres database: 25 MB per file, 500 MB in total.
- Code that opens windows (tkinter, turtle, pygame) can't run on a web page.
- On the server, each run is stopped after 30 seconds. In the browser there's no limit.

## Background

pyDE started on Replit. I later moved it so it could run on my own Windows laptop, put it online with Render and Vercel, and kept adding the things I missed while practising.
