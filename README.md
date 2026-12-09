# AI Research Assistant (FastAPI + React + SSE)

A minimal, 1-hour-class-friendly full-stack **Agentic AI** web application.
Users submit a research topic, watch 3 AI agents (**Researcher → Analyst → Writer**) execute in real time via **Server-Sent Events (SSE)**, and view the generated **Markdown** report.

---

## Key Pointers & Architecture

- **Backend (`backend/main.py`)**
  - **FastAPI** exposes `POST /api/research` (starts a background job) and `GET /api/research/{job_id}/stream` (streams real-time SSE events).
  - **3-Agent Pipeline**: `Researcher` gathers facts → `Analyst` extracts insights → `Writer` drafts a Markdown report.
  - **Zero-Key Demo Mode**: Runs automatically if `OPENAI_API_KEY` and `GEMINI_API_KEY` are not set, so you can test the entire app in class without an API key.
- **Frontend (`frontend/src/`)**
  - **Vite + React + Tailwind CSS** (`@tailwindcss/typography` for clean Markdown styling).
  - **Axios** (`src/api.js`) sends the topic to FastAPI using `VITE_API_URL`.
  - **EventSource (SSE)** listens for `agent_update` and `completed` events.
  - **React Markdown** (`react-markdown`) renders the final report.

---

## Project Structure

```text
AgenticAI/
├── backend/
│   ├── main.py              # FastAPI app + 3-agent pipeline + SSE stream
│   ├── requirements.txt     # Python dependencies
│   └── .env.example         # Environment variable template
├── frontend/
│   ├── src/
│   │   ├── api.js           # Axios instance (VITE_API_URL)
│   │   ├── App.jsx          # Main layout + SSE connection
│   │   ├── index.css        # Tailwind + typography plugin
│   │   └── components/
│   │       ├── TopicForm.jsx
│   │       ├── AgentStatus.jsx
│   │       └── ReportView.jsx
│   └── vite.config.js
└── README.md
```

---

## Run Locally

### 1. Start the Backend
```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn main:app --reload --port 8000
```
*(Optional: copy `backend/.env.example` to `backend/.env` and add `OPENAI_API_KEY` or `GEMINI_API_KEY` to use a live LLM instead of Demo Mode.)*

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Deploy to Render (Module 12)

### Step 1: Push Code to GitHub
```bash
git init
git add .
git commit -m "Initial commit: AI Research Assistant"
git branch -M main
git remote add origin https://github.com/<your-username>/AI-Research-App.git
git push -u origin main
```

### Step 2: Deploy Backend (Render Web Service)
1. Go to [Render](https://render.com) → **New +** → **Web Service** → select your GitHub repo.
2. Settings:
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
3. Environment Variables:
   - `ALLOWED_ORIGINS` = `*` *(update with your frontend URL after Step 3)*
   - `OPENAI_API_KEY` or `GEMINI_API_KEY` *(optional)*
4. Deploy and copy your backend URL (e.g., `https://ai-research-backend.onrender.com`). Test `https://ai-research-backend.onrender.com/health`.

### Step 3: Deploy Frontend (Render Static Site)
1. In Render → **New +** → **Static Site** → select the same GitHub repo.
2. Settings:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
3. Environment Variable:
   - `VITE_API_URL` = `https://ai-research-backend.onrender.com` *(no trailing slash)*
4. Deploy and copy your frontend URL (e.g., `https://ai-research-frontend.onrender.com`).

### Step 4: Update CORS on Backend
1. Open your **Backend** service on Render → **Environment**.
2. Change `ALLOWED_ORIGINS` from `*` to your exact frontend URL:
   ```text
   https://ai-research-frontend.onrender.com
   ```
3. Save changes so Render redeploys, then test the live frontend!

> **Class Tip:** Render's free tier sleeps after ~15 minutes of inactivity. Open `/health` 30 seconds before your live demo to wake the backend up.
