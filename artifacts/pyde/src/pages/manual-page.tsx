import type { ReactNode } from 'react';
import {
  ArrowDown, ArrowRight, BookMarked, Boxes, Brain, Cable, CloudUpload, Database, FolderTree, Globe, HardDrive,
  Laptop, Layers, Lock, MessageCircleQuestion, MonitorSmartphone, Play, Printer, Rocket, Server, Sparkles, Table2, Workflow,
} from 'lucide-react';

// The author's own guide to how pyDE is built: which technology does what, how the parts talk,
// and where each feature lives. Shown only to the author (see lib/author.ts and App.tsx).

type Tech = { name: string; what: string; why: string; where: string };

const FRONTEND: Tech[] = [
  { name: 'React 19', what: 'Builds the screen out of small reusable pieces called components.', why: 'Every page, panel and cell is a component. When data changes, React redraws only what changed.', where: 'src/App.tsx, src/pages, src/components' },
  { name: 'TypeScript', what: 'JavaScript with types, so many mistakes show up before the code runs.', why: 'The website and the server are both written in it and share the same checked data shapes.', where: 'every .ts and .tsx file' },
  { name: 'Vite 7', what: 'Turns the source code into small files a browser can load, and runs a fast local server while you code.', why: 'Quick reloads while building. Practice, Progress and this Manual are separate files that load only when opened.', where: 'vite.config.ts' },
  { name: 'Tailwind CSS 4', what: 'Styling with short class names, like "rounded-xl p-4".', why: 'All colours are CSS variables, so the four themes (brown, vanilla, pink, midnight) just swap the variables.', where: 'src/index.css' },
  { name: 'CodeMirror 6', what: 'A code editor you can put in a web page.', why: 'Python colours, line numbers, autocomplete, search and the Ctrl+Enter shortcuts in every cell.', where: 'components/python-editor.tsx' },
  { name: 'TanStack Query 5', what: 'Fetches data from the server and remembers it (a cache).', why: 'Folders, files and notes load once and refresh by themselves after you change something.', where: 'App.tsx and the pages' },
  { name: 'Orval client', what: 'Functions such as useListFiles(), written automatically from the API description.', why: 'The website calls the server exactly the way the server expects, with no hand-written fetch code.', where: 'lib/api-client-react (made from lib/api-spec/openapi.yaml)' },
  { name: 'wouter', what: 'A tiny router: it shows the right page for each web address.', why: '/ is the Studio, then /notes, /snippets, /dictionary, /practice, /progress and /manual.', where: 'App.tsx' },
  { name: 'Pyodide + WebAssembly', what: 'Real Python, compiled to WebAssembly so it runs inside the browser.', why: 'Your code runs on your own computer: fast, free, private, and no queue however many people use pyDE.', where: 'lib/python-worker.ts, lib/pyde_runner.py' },
  { name: 'Web Worker', what: 'A background thread in the browser.', why: 'Long code never freezes the page, and Stop can end it at once.', where: 'lib/python-runner.ts' },
  { name: 'Recharts', what: 'A chart library for React.', why: 'The charts on the Progress page.', where: 'pages/progress-page.tsx' },
  { name: 'Web Audio', what: 'The browser\'s way to make sounds from code.', why: 'The run sounds of each theme are made on the spot, so there are no sound files.', where: 'lib/run-sounds.ts' },
  { name: 'IndexedDB and localStorage', what: 'Two kinds of storage inside the browser.', why: 'Data files (CSV and so on) go in IndexedDB. Your login token, theme, last folder and Assistant memory go in localStorage.', where: 'lib/data-files.ts, lib/account.tsx' },
  { name: 'lucide-react', what: 'An icon set.', why: 'Every icon in pyDE.', where: 'all over' },
];

const BACKEND: Tech[] = [
  { name: 'Node.js 24', what: 'Runs JavaScript and TypeScript on a server.', why: 'The same language as the website, so one person can build both halves.', where: 'artifacts/api-server' },
  { name: 'Express 5', what: 'A small framework for APIs: each web address and method goes to one function.', why: 'About 50 routes: accounts, folders, files, notes, practice, screen time, Format, Problems and the Assistant.', where: 'src/routes/*.ts' },
  { name: 'OpenAPI + Zod', what: 'openapi.yaml describes the API. Zod checks that incoming data has the right shape.', why: 'One description makes both the website\'s functions and the server\'s checks, so they can\'t disagree. Bad data gets a clear error.', where: 'lib/api-spec, lib/api-zod' },
  { name: 'scrypt and random tokens', what: 'Ways from Node\'s crypto module to store secrets safely.', why: 'Passwords are kept only as salted scrypt hashes. A login gets a random token, saved only as its SHA-256 hash and valid for 30 days.', where: 'src/lib/accounts.ts' },
  { name: 'Python 3 on the server', what: 'The server has its own Python with black, autopep8, pyflakes and matplotlib.', why: 'The Format button (black, then autopep8), the Problems tab (pyflakes) and the optional "run on server".', where: 'src/lib/python.ts, Dockerfile' },
  { name: 'Sandbox', what: 'Server runs use a separate user with few rights and no secrets in sight.', why: 'Code typed into pyDE can\'t read the server\'s keys.', where: 'src/lib/sandbox.ts' },
  { name: 'Gemini and Groq', what: 'Free AI services behind the Assistant.', why: 'Gemini is asked first and Groq takes over when Gemini is busy or out of quota. The keys live only in Render\'s settings, and daily limits are counted in the database.', where: 'src/routes/assistant.ts' },
  { name: 'pino', what: 'Fast logging.', why: 'What you read in Render\'s Logs tab, such as "Server listening".', where: 'src/lib/logger.ts' },
  { name: 'esbuild', what: 'Packs the whole server into one file.', why: 'The server starts quickly inside Docker.', where: 'build.mjs makes dist/index.mjs' },
  { name: 'Docker', what: 'A box with everything a program needs: here Node, Python and the Python tools.', why: 'Render builds this box from the Dockerfile and runs it the same way every time.', where: 'Dockerfile' },
];

const TABLES: { name: string; holds: string; group: string }[] = [
  { group: 'Accounts', name: 'pyde_users', holds: 'One row per account: Gmail address, password hash, cat picture.' },
  { group: 'Accounts', name: 'pyde_sessions', holds: 'Logins: the hashed token, whose it is and when it runs out.' },
  { group: 'Studio', name: 'pyde_projects', holds: 'Folders. Each has an owner.' },
  { group: 'Studio', name: 'pyde_files', holds: 'Code files, with the whole text, cells split by "# %%" lines.' },
  { group: 'Notes', name: 'pyde_notes', holds: 'Notes, with their formatted text.' },
  { group: 'Notes', name: 'pyde_note_attachments', holds: 'What is attached to a note: name, type, size, link.' },
  { group: 'Notes', name: 'pyde_note_files', holds: 'The bytes of uploaded attachments (pictures, PDFs).' },
  { group: 'Practice', name: 'pyde_practice_attempts', holds: 'Every submit: problem, verdict, tests passed, time taken.' },
  { group: 'Practice', name: 'pyde_screen_time', holds: 'Seconds spent in the Studio, per folder and day.' },
  { group: 'Other', name: 'pyde_snippets', holds: 'Snippets you saved yourself.' },
  { group: 'Other', name: 'pyde_assistant_usage', holds: 'How many Assistant questions were asked today, for the daily limit.' },
];

const FEATURES: [string, string, string][] = [
  ['Code cells and text cells', 'Browser', 'components/cell-notebook.tsx, lib/cells.ts, lib/markdown.ts'],
  ['Running Python, charts, input()', 'Browser (Web Worker)', 'lib/python-worker.ts, lib/pyde_runner.py, lib/pyde_backend.py'],
  ['Endless-loop and "never called" tips', 'Browser (Python\'s ast module)', 'lib/pyde_runner.py, components/cell-notebook.tsx'],
  ['Format and Problems', 'Server (black, pyflakes)', 'routes/pyde.ts, lib/python.ts'],
  ['Practice: 98 problems, 627 hidden tests', 'Judge in the browser, submits saved on the server', 'lib/judge.ts, pages/practice-page.tsx'],
  ['Progress charts', 'Browser (Recharts) with data from the server', 'pages/progress-page.tsx'],
  ['Notes with attachments', 'Server and database', 'pages/notes-page.tsx, lib/note-html.ts'],
  ['79 snippets and 351 dictionary words', 'Browser (built in)', 'lib/placement-snippets.ts, lib/dictionary.ts'],
  ['Assistant', 'Server, which asks Gemini or Groq', 'components/assistant-panel.tsx, routes/assistant.ts'],
  ['Accounts and guest mode', 'Server and database', 'lib/account.tsx, routes/auth.ts, lib/accounts.ts'],
  ['Screen time', 'Counted in the browser, kept on the server', 'lib/screen-time.ts, components/screen-time-pill.tsx'],
  ['Themes and sounds', 'Browser', 'src/index.css, lib/run-sounds.ts'],
  ['Data files (CSV, Excel)', 'Browser (IndexedDB)', 'lib/data-files.ts'],
  ['"Waking up the server" card', 'Browser', 'lib/server-wake.ts, components/server-wake.tsx'],
];

const WORDS: [string, string][] = [
  ['Frontend', 'The part people see and click: here, the React website.'],
  ['Backend', 'The part on a server that saves data and does work for the website: here, the Express API.'],
  ['API', 'A list of web addresses a program can call to ask for data or actions, like GET /api/files.'],
  ['Route (endpoint)', 'One of those addresses together with its method: GET, POST, PUT, PATCH or DELETE.'],
  ['JSON', 'The text format the website and server send each other: { "name": "main.py" }.'],
  ['Database', 'Where data is kept for good, in tables of rows and columns.'],
  ['ORM', 'A library that lets you query the database from code instead of writing SQL text. Here: Drizzle.'],
  ['WebAssembly', 'A fast, compact program format browsers can run. Pyodide is Python built as WebAssembly.'],
  ['Web Worker', 'A background thread in the browser, so heavy work doesn\'t freeze the page.'],
  ['Token', 'A long random string the server gives you at login. You send it with every request to say who you are.'],
  ['Hash', 'A one-way fingerprint of some text. You can check a password against it but can\'t turn it back.'],
  ['CORS', 'The browser rule about which websites may call a server.'],
  ['Environment variable', 'A setting given to a program from outside its code, like DATABASE_URL on Render. Secrets go here, never in code.'],
  ['Cache', 'A remembered copy of data, so it doesn\'t have to be fetched again.'],
  ['Debounce', 'Waiting until you stop typing for a moment before doing something, such as saving.'],
  ['Monorepo', 'One repository holding several connected projects: here the website, the server and shared libraries.'],
  ['Cold start', 'The wait while a sleeping free server starts up again.'],
  ['CDN', 'Servers around the world that hand out files quickly. Pyodide comes from the jsDelivr CDN.'],
];

const QUESTIONS: [string, string][] = [
  ['Why does Python run in the browser and not on the server?', 'A free server is small and would have to run everyone\'s code, one after another and not safely. With Pyodide each person\'s own computer runs their code, so it is fast, private and free however many people use it. Running on the server is still there as an option.'],
  ['How does the Stop button work?', 'Python runs in a Web Worker. Stop ends that worker at once, and the next run starts a new one. That is also why variables are gone after Stop.'],
  ['How do you keep each person\'s data private?', 'Every folder, file and note has an owner: the account id, or for guests a random key kept in their browser. Each query adds "where owner = you" (visibleTo in accounts.ts). Passwords are scrypt hashes and login tokens are stored hashed.'],
  ['How does input() work in a browser?', 'With JSPI, WebAssembly can wait for JavaScript. When Python asks for input, the page shows a box under the cell and Python waits until you press Enter. It needs Chrome or Edge.'],
  ['What happens if the AI service fails?', 'The server tries Gemini first and Groq after it. A daily limit stops one person using up the free quota, and the Assistant explains plainly when no service can answer.'],
  ['How did you host it for free?', 'Vercel hosts the website. Render runs the API in Docker and sleeps after 15 quiet minutes, so a GitHub Actions job pings it by day. Neon hosts PostgreSQL with 1 GB free that doesn\'t expire.'],
  ['What was a hard bug you fixed?', 'A loop that printed forever sent so much text that the whole page froze, even the Stop button. Output is now capped at 5,000 lines with a note, so the page stays usable. Python\'s ast module also spots while loops that can never end and shows a tip.'],
];

const sections = [
  ['overview', 'In one minute'], ['big-picture', 'Big picture'], ['run', 'Pressing Run'], ['studio', 'Opening the Studio'],
  ['frontend', 'Frontend'], ['backend', 'Backend'], ['database', 'Database'], ['connect', 'How they connect'],
  ['deploy', 'Going online'], ['features', 'Feature map'], ['folders', 'Folder map'], ['words', 'Words'], ['interview', 'Interview'],
] as const;

/** Opens every interview answer first, so they are in the PDF too. */
function printManual() {
  document.querySelectorAll<HTMLDetailsElement>('.manual-qa details').forEach(item => { item.open = true; });
  window.print();
}

export function ManualPage() {
  return <div className="manual panel-page mx-auto w-full max-w-[1120px] p-4 md:p-6">
    <div className="manual-hero surface fade-up">
      <div className="min-w-0">
        <div className="manual-kicker"><Lock size={12} /> Only you see this page · author</div>
        <h1 className="studio-title text-3xl font-bold md:text-4xl">How pyDE is made</h1>
        <p className="manual-lead">The whole project in plain words: what runs where, which technology does which job, how the parts talk to each other, and where each feature lives in the code.</p>
      </div>
      <button type="button" onClick={printManual} className="button-soft no-print flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[hsl(var(--primary))]"><Printer size={14} /> Save as PDF</button>
    </div>

    <nav aria-label="Manual sections" className="manual-toc no-print">
      {sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
    </nav>

    <Section id="overview" icon={Sparkles} title="pyDE in one minute">
      <p>pyDE is a Python IDE that works in a web browser, made for practising coding and machine learning. It has three parts:</p>
      <div className="manual-three">
        <Part icon={MonitorSmartphone} name="The website" text="What you see. It also runs your Python, on your own computer." tag="React · Vercel" />
        <Part icon={Server} name="The server" text="Saves your work, handles logins, formats code and asks the AI." tag="Express · Render" />
        <Part icon={Database} name="The database" text="Keeps accounts, folders, files, notes and practice results for good." tag="PostgreSQL · Neon" />
      </div>
      <Say title="Say it in 30 seconds">pyDE is a browser-based Python IDE I built with React and TypeScript. Python runs inside the browser with Pyodide, which is Python compiled to WebAssembly, in a Web Worker, so it's fast and free and works for many users at once. An Express API on Render saves work to PostgreSQL through Drizzle ORM, and it adds logins, code formatting, a practice judge with hidden tests, notes and an AI assistant. It's all on free hosting: Vercel, Render and Neon.</Say>
    </Section>

    <Section id="big-picture" icon={Layers} title="The big picture" lead="Who talks to whom while you use pyDE.">
      <div className="dg-arch" role="img" aria-label="Your browser talks to the API server on Render over HTTPS. The server talks to PostgreSQL on Neon and to Gemini or Groq.">
        <Zone icon={Laptop} title="Your browser">
          <Box name="pyDE website" text="React + TypeScript, built by Vite" note="files come from Vercel" />
          <Box name="Python engine" text="Pyodide in a Web Worker" note="your code runs here" accent />
          <Box name="Browser storage" text="IndexedDB + localStorage" note="data files, login token, settings" />
        </Zone>
        <Link label="HTTPS + JSON" sub="/api/…" />
        <Zone icon={Server} title="Render (server)">
          <Box name="API server" text="Node.js + Express 5" note="inside a Docker box" accent />
          <Box name="Server Python" text="black · pyflakes · matplotlib" note="Format, Problems, server runs" />
        </Zone>
        <Link label="SQL" sub="Drizzle + pg" />
        <Zone icon={Database} title="Neon (database)">
          <Box name="PostgreSQL" text="11 tables" note="accounts, folders, files, notes, practice" accent />
        </Zone>
      </div>
      <div className="dg-outside">
        <span><Brain size={14} /><span><b>Gemini, then Groq</b>: the Assistant's AI, asked by the server</span></span>
        <span><Globe size={14} /><span><b>jsDelivr CDN</b>: the browser downloads Pyodide and Python packages from it</span></span>
      </div>
    </Section>

    <Section id="run" icon={Play} title="What happens when you press Run" lead="All of this happens inside your browser. The server isn't needed to run code.">
      <Flow steps={[
        ['You press Run', 'or Ctrl+Enter on a cell', 'cell-notebook.tsx'],
        ['The cell joins the queue', 'cells run one at a time, in order', 'App.tsx · runCells'],
        ['Code goes to the worker', 'with postMessage', 'python-runner.ts'],
        ['Python gets ready', 'Pyodide loads once, then the packages your imports need', 'python-worker.ts'],
        ['Your code runs', 'errors caught, charts drawn, loops checked', 'pyde_runner.py'],
        ['Results come back', 'text, charts, tables, the input() box', 'messages from the worker'],
        ['You see the output', 'under the cell, with a sound', 'cell-notebook.tsx · run-sounds.ts'],
      ]} />
      <div className="manual-notes">
        <Note title="Stop">The page ends the worker, so Python stops at once. Variables are gone after that.</Note>
        <Note title="input()">JSPI lets Python wait while you type in the box under the cell (Chrome and Edge).</Note>
        <Note title="Safety nets">Output stops at 5,000 lines so the page never freezes, and loops that can never end get a red tip.</Note>
      </div>
    </Section>

    <Section id="studio" icon={Workflow} title="What happens when you open the Studio" lead="This is a trip from the browser to the database and back.">
      <Flow steps={[
        ['The Studio opens', 'asks for your folders and files together', 'App.tsx · useListProjects, useListFiles'],
        ['A request goes out', 'to Render, with your token', 'generated client'],
        ['Express checks who you are', 'token → session → account', 'lib/accounts.ts'],
        ['Drizzle asks PostgreSQL', 'only rows where the owner is you', 'visibleTo · lib/db'],
        ['JSON comes back', 'TanStack Query keeps a copy', 'cache'],
        ['React draws the screen', 'your code is in the cells', 'CellNotebook'],
      ]} />
      <p className="manual-small"><b>Saving</b> works the other way: when you stop typing for 0.65 s (debouncing), the whole file goes to <code>PUT /api/files/:id</code> and the header says "saved".</p>
    </Section>

    <Section id="frontend" icon={MonitorSmartphone} title="Frontend: the website" lead="Folder: artifacts/pyde. Hosted on Vercel as plain files.">
      <TechGrid items={FRONTEND} />
    </Section>

    <Section id="backend" icon={Server} title="Backend: the API server" lead="Folder: artifacts/api-server. Runs on Render in Docker.">
      <TechGrid items={BACKEND} />
      <div className="manual-routes">
        <h3>The main routes, by group</h3>
        <dl>
          <div><dt>Accounts</dt><dd>POST /auth/signup · POST /auth/login · POST /auth/logout · GET and PATCH /auth/me · POST /guest/merge</dd></div>
          <div><dt>Studio</dt><dd>/projects · /files (GET, POST, PUT, PATCH, DELETE) · /packages</dd></div>
          <div><dt>Tools</dt><dd>POST /format · POST /lint · POST /execute · POST /execute/stop</dd></div>
          <div><dt>Notes</dt><dd>/notes/items · /notes/items/:noteId/attachments</dd></div>
          <div><dt>Practice</dt><dd>/practice/attempts · /screen-time</dd></div>
          <div><dt>Assistant</dt><dd>POST /assistant</dd></div>
          <div><dt>Health</dt><dd>GET /healthz: the page and the keep-awake job ping it</dd></div>
        </dl>
      </div>
    </Section>

    <Section id="database" icon={Database} title="Database: where data is kept" lead="PostgreSQL on Neon's free plan: 1 GB that doesn't expire. It pauses after 5 quiet minutes and wakes in about a second.">
      <div className="manual-points">
        <p><b>PostgreSQL</b> keeps data in tables of rows and columns, linked by ids.</p>
        <p><b>Drizzle ORM</b> lets the server query from TypeScript. The tables are written in <code>lib/db/src/schema/pyde.ts</code>.</p>
        <p><b>drizzle-kit push</b> runs each time the server starts, and makes the real tables match that file.</p>
        <p><b>pg</b> (node-postgres) is the driver: it holds a small pool of open connections to the database.</p>
      </div>
      <div className="dg-tables" role="img" aria-label="The 11 tables, grouped: accounts, studio, notes, practice and other">
        {['Accounts', 'Studio', 'Notes', 'Practice', 'Other'].map(group => <div key={group} className="dg-table-group">
          <div className="dg-table-title">{group === 'Practice' ? 'Practice and time' : group}</div>
          {TABLES.filter(table => table.group === group).map((table, i, list) => <div key={table.name}>
            <div className="dg-table"><Table2 size={13} /><div><code>{breakable(table.name)}</code><span>{table.holds}</span></div></div>
            {i === 0 && list.length > 1 && group !== 'Practice' && group !== 'Other' && <div className="dg-rel"><ArrowDown size={12} /> one has many</div>}
          </div>)}
        </div>)}
      </div>
      <p className="manual-small">Folders, files, notes and snippets carry an <code>owner_id</code>: an account id, or a guest's random key. When a guest logs in, <code>/guest/merge</code> moves their work into the account.</p>
    </Section>

    <Section id="connect" icon={Cable} title="How the parts connect" lead="The settings and headers that tie the website, server and database together.">
      <div className="dg-request">
        <div className="dg-request-head"><span className="dg-pill">website</span><ArrowRight size={14} /><span className="dg-pill">server</span></div>
        <pre>{`GET https://pyde-api.onrender.com/api/files?projectId=…
Authorization: Bearer 3f9a…        ← logged in: your token
X-Pyde-Guest: 7c1e…                ← or, as a guest: your browser's key`}</pre>
        <div className="dg-request-head"><span className="dg-pill">server</span><ArrowRight size={14} /><span className="dg-pill">website</span></div>
        <pre>{`200 OK
[ { "name": "main.py", "content": "print('hi')", … } ]`}</pre>
      </div>
      <div className="manual-cards">
        <Card title="VITE_API_URL" place="Vercel setting">The server's address, written into the website when Vercel builds it. That's how the website knows where to send requests.</Card>
        <Card title="DATABASE_URL" place="Render setting · secret">The database's address and password. Only the server knows it. The browser never talks to the database.</Card>
        <Card title="GEMINI_API_KEY, GROQ_API_KEY" place="Render settings · secret">Keys for the Assistant's AI. They stay on the server, so nobody can copy them from the website.</Card>
        <Card title="Token or guest key" place="Every request">Says whose data to use. The server looks the token up in pyde_sessions, or takes the guest key as the owner.</Card>
        <Card title="CORS" place="Server">Set to let browsers call the API from any website (origin: true). Your data is protected by the token, not by CORS.</Card>
        <Card title="One API description" place="openapi.yaml">Orval turns it into the website's functions (api-client-react) and the server's checks (api-zod), so both sides agree.</Card>
      </div>
    </Section>

    <Section id="deploy" icon={Rocket} title="How code goes online" lead="Pushing to the pyde branch on GitHub updates everything by itself.">
      <div className="dg-deploy" role="img" aria-label="A push to GitHub makes Vercel build the website and Render build the server in Docker. The server uses the Neon database. A GitHub Actions job pings the server by day.">
        <div className="dg-deploy-start"><Box name="You push code" text="git push · branch pyde" note="github.com/apurva4-bot/Python-IDE" accent /></div>
        <div className="dg-split" />
        <div className="dg-deploy-row">
          <div className="dg-deploy-col">
            <Box name="Vercel" text="pnpm install, then vite build" note="the website, at pyde-phi.vercel.app" />
            <div className="dg-down"><ArrowDown size={14} /> about 1 minute</div>
            <Box name="Live website" text="plain files on Vercel's CDN" note="free" />
          </div>
          <div className="dg-deploy-col">
            <Box name="Render" text="builds the Docker box from the Dockerfile" note="Node 24 + Python + tools" />
            <div className="dg-down"><ArrowDown size={14} /> drizzle-kit push, then the server starts</div>
            <Box name="Live API" text="pyde-api.onrender.com" note="sleeps after 15 quiet minutes" />
            <div className="dg-down"><ArrowDown size={14} /> DATABASE_URL</div>
            <Box name="Neon" text="PostgreSQL" note="free, 1 GB, doesn't expire" />
          </div>
        </div>
        <div className="dg-outside"><span><CloudUpload size={14} /><span><b>GitHub Actions</b>: keep-api-awake.yml pings /api/healthz every 5 minutes, 7:30 am to 12:30 am India time, so the server is usually awake.</span></span></div>
      </div>
    </Section>

    <Section id="features" icon={Boxes} title="Feature map" lead="Where each feature runs, and the files to open to change it.">
      <div className="manual-table-wrap">
        <table className="manual-table">
          <thead><tr><th>Feature</th><th>Runs in</th><th>Main files</th></tr></thead>
          <tbody>{FEATURES.map(([feature, place, files]) => <tr key={feature}><td>{feature}</td><td>{place}</td><td><code>{files}</code></td></tr>)}</tbody>
        </table>
      </div>
    </Section>

    <Section id="folders" icon={FolderTree} title="Folder map" lead="One repository (a pnpm monorepo) with the website, the server and shared libraries.">
      <pre className="dg-tree">{`Python-IDE-Builder/
├─ artifacts/
│  ├─ pyde/                  the website (React)
│  │  └─ src/
│  │     ├─ App.tsx          layout, Studio, page routes
│  │     ├─ pages/           Notes, Practice, Progress, Manual …
│  │     ├─ components/      cells, editor, outputs, Assistant
│  │     └─ lib/             Python worker, judge, cells, markdown …
│  └─ api-server/            the server (Express)
│     └─ src/
│        ├─ routes/          auth, pyde (folders, files, notes …), assistant
│        └─ lib/             accounts, python, sandbox, logger
├─ lib/
│  ├─ db/                    the tables (Drizzle) and the database move
│  ├─ api-spec/              openapi.yaml + Orval settings
│  ├─ api-client-react/      website functions, made by Orval
│  └─ api-zod/               server checks, made by Orval
├─ Dockerfile                how Render builds the server
├─ render.yaml               Render settings
├─ vercel.json               Vercel settings
└─ .github/workflows/        the keep-awake job`}</pre>
    </Section>

    <Section id="words" icon={BookMarked} title="Words to know">
      <dl className="manual-words">{WORDS.map(([word, meaning]) => <div key={word}><dt>{word}</dt><dd>{meaning}</dd></div>)}</dl>
    </Section>

    <Section id="interview" icon={MessageCircleQuestion} title="Interview corner" lead="Questions you're likely to get about this project, with short true answers.">
      <div className="manual-qa">{QUESTIONS.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </Section>

    <p className="manual-foot"><HardDrive size={12} /> Only you see this page in pyDE. Its text is part of the code on GitHub, like the README.</p>
  </div>;
}

function Section({ id, icon: Icon, title, lead, children }: { id: string; icon: typeof Sparkles; title: string; lead?: string; children: ReactNode }) {
  return <section id={id} className="manual-section surface fade-up">
    <h2 className="manual-h2"><span className="manual-icon"><Icon size={17} /></span><span>{title}</span></h2>
    {lead && <p className="manual-sublead">{lead}</p>}
    <div className="manual-body">{children}</div>
  </section>;
}

const Part = ({ icon: Icon, name, text, tag }: { icon: typeof Sparkles; name: string; text: string; tag: string }) =>
  <div className="manual-part"><Icon size={20} /><b>{name}</b><span>{text}</span><em>{tag}</em></div>;

const Say = ({ title, children }: { title: string; children: ReactNode }) =>
  <blockquote className="manual-say"><b>{title}</b><p>{children}</p></blockquote>;

const Zone = ({ icon: Icon, title, children }: { icon: typeof Sparkles; title: string; children: ReactNode }) =>
  <div className="dg-zone"><div className="dg-zone-title"><Icon size={14} /> {title}</div>{children}</div>;

const Box = ({ name, text, note, accent }: { name: string; text: string; note?: string; accent?: boolean }) =>
  <div className="dg-box" data-accent={accent || undefined}><b>{name}</b><span>{text}</span>{note && <em>{note}</em>}</div>;

const Link = ({ label, sub }: { label: string; sub: string }) =>
  <div className="dg-link" aria-hidden><span className="dg-link-label">{label}</span><span className="dg-link-line" /><span className="dg-link-sub">{sub}</span></div>;

/** Lets a long table name wrap after an underscore, not in the middle of a word. */
function breakable(name: string) {
  return name.split('_').flatMap((part, i) => i ? [<wbr key={i} />, '_' + part] : [part]);
}

function Flow({ steps }: { steps: [string, string, string][] }) {
  return <ol className="dg-flow">
    {steps.map(([name, text, file], i) => <li key={name}>
      <span className="dg-step">{i + 1}</span>
      <div><b>{name}</b><span>{text}</span><code>{file}</code></div>
    </li>)}
  </ol>;
}

const Note = ({ title, children }: { title: string; children: ReactNode }) => <div className="manual-note"><b>{title}</b><span>{children}</span></div>;

const Card = ({ title, place, children }: { title: string; place: string; children: ReactNode }) =>
  <div className="manual-card"><code>{title}</code><em>{place}</em><p>{children}</p></div>;

function TechGrid({ items }: { items: Tech[] }) {
  return <div className="manual-tech">{items.map(item => <article key={item.name}>
    <h3>{item.name}</h3>
    <p><b>What:</b> {item.what}</p>
    <p><b>Why here:</b> {item.why}</p>
    <code>{item.where}</code>
  </article>)}</div>;
}
