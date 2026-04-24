# BFHL — Node Hierarchy Explorer

A full-stack submission for the **SRM Full Stack Engineering Challenge**.  
The app accepts a list of directed graph edges, processes them server-side, and renders the resulting node hierarchies, cycle detection, and summary stats in a dark-themed UI.

---

## Project Structure

```
Full-Stack/
├── frontend_index.html      # Single-file frontend (vanilla HTML/CSS/JS)
├── backend_index.js         # Express API server
├── backend_package.json     # Backend dependencies
├── backend_vercel.json      # Vercel deployment config for backend
└── package.json             # Root package.json
```

---

## How It Works

### Backend (`backend_index.js`)

An Express server exposing one endpoint:

**`POST /bfhl`**

**Request body:**
```json
{ "data": ["A->B", "A->C", "B->D", "X->Y", "Y->Z", "Z->X"] }
```

**What it does:**
- Validates each edge against the pattern `[A-Z]->[A-Z]` (single uppercase letters, no self-loops)
- Rejects duplicate edges and nodes with multiple parents
- Builds connected component groups
- Detects cycles using DFS coloring
- Returns tree structures with depth for acyclic groups, and cycle flags for cyclic ones

**Response shape:**
```json
{
  "user_id": "...",
  "email_id": "...",
  "college_roll_number": "...",
  "hierarchies": [
    { "root": "A", "tree": { "A": { "B": { "D": {} }, "C": {} } }, "depth": 3 },
    { "root": "X", "tree": {}, "has_cycle": true }
  ],
  "invalid_entries": ["hello", "1->2"],
  "duplicate_edges": ["G->H"],
  "summary": {
    "total_trees": 1,
    "total_cycles": 1,
    "largest_tree_root": "A"
  }
}
```

### Frontend (`frontend_index.html`)

A self-contained HTML page with:
- A textarea to enter edges (comma or newline separated)
- A configurable API URL input (defaults to `http://localhost:3001/bfhl`)
- A "Load Example" button to pre-fill sample data
- Visual cards for each hierarchy with ASCII tree rendering
- Summary stats, invalid entry flags, duplicate edge flags
- Raw JSON toggle

---

## Local Development

### Prerequisites
- Node.js ≥ 16
- npm

### 1. Install & run the backend

```bash
# From the project root or backend folder:
npm install        # installs cors + express
node backend_index.js
# Server starts on http://localhost:3001
```

To use hot-reload during development:
```bash
npm install -g nodemon
nodemon backend_index.js
```

### 2. Open the frontend

Just open `frontend_index.html` directly in your browser — no build step needed:

```bash
# macOS
open frontend_index.html

# Linux
xdg-open frontend_index.html

# Or simply double-click the file in your file explorer
```

The API URL field in the UI defaults to `http://localhost:3001/bfhl`. Leave it as-is for local dev.

---

## Deployment

### Backend → Vercel

The `backend_vercel.json` is already configured for Vercel serverless deployment.

**Steps:**

1. Install the Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Navigate to the backend folder (where `backend_index.js` and `backend_vercel.json` live) and deploy:
   ```bash
   vercel
   ```
   - Follow the prompts (link to your Vercel account/project)
   - Vercel detects `vercel.json` automatically

3. On success, you'll get a URL like:
   ```
   https://your-project-name.vercel.app
   ```
   Your API is live at:
   ```
   https://your-project-name.vercel.app/bfhl
   ```

> **Note:** Make sure `backend_vercel.json` is named `vercel.json` in the folder you deploy from, OR run `vercel` from the root and point it at the right entry file. Rename it before deploying:
> ```bash
> cp backend_vercel.json vercel.json
> ```

### Frontend → GitHub Pages (or Netlify / Vercel)

Since the frontend is a single HTML file, any static hosting works.

**GitHub Pages:**
1. Push the repo to GitHub
2. Go to **Settings → Pages**
3. Set source to your branch and root (or `/docs` folder)
4. Update the API URL in `frontend_index.html` (or in the UI input) to point to your deployed Vercel backend URL

**Netlify (drag-and-drop):**
1. Go to [netlify.com](https://netlify.com) → "Add new site" → "Deploy manually"
2. Drag `frontend_index.html` into the drop zone
3. Done — you'll get a live URL instantly

**Vercel (frontend):**
```bash
vercel --name bfhl-frontend
# Point it at frontend_index.html
```

---

## Updating the API URL in Production

Once the backend is deployed, open `frontend_index.html` and find this line:

```html
<input ... value="http://localhost:3001/bfhl" ... />
```

Change the `value` to your deployed backend URL:

```html
<input ... value="https://your-project-name.vercel.app/bfhl" ... />
```

Or simply type the new URL directly in the UI's API URL field — it's editable at runtime.

---

## API Reference

### `GET /`
Health check. Returns: `BFHL API is live. POST to /bfhl`

### `POST /bfhl`
| Field | Type | Description |
|---|---|---|
| `data` | `string[]` | Array of edge strings like `"A->B"` |

Valid edge format: exactly `[A-Z]->[A-Z]`, no self-loops.

---

## Author

**Tanmay Bansal**  
Roll No: RA2311043010022  
Email: tb0085@srmist.edu.in
