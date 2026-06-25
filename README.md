# SmartCommerce AI Suite

SmartCommerce AI Suite is a premium e-commerce automation platform comprising an **AI Product Launch System** (using a multi-agent pipeline) and a **Smart Support Bot** (using LangGraph logic with a 14-day refund policy enforcement). It is powered by a FastAPI backend (Google Gemini API) and a React (Vite) frontend with Tailwind CSS and Recharts.

---

## Features

1. **AI Product Launch System**:
   - Conducts autonomous market research (benefits, pain points, target audience).
   - Drafts SEO meta tags (optimized title, description, and keywords) with built-in clipboard copying.
   - Designs platform-specific social media campaigns (Instagram and Facebook posts with character counters).

2. **Smart Support Bot (LangGraph)**:
   - Evaluates ticket intents (Refund requests vs General inquiries).
   - Automatically enforces a **14-day refund window** (approving requests <= 14 days and denying requests > 14 days).
   - Dynamically responds to general queries using Gemini.
   - Shows detailed refund status banners and execution metrics (response time in ms).

3. **Analytics Dashboard**:
   - Aggregates system metrics over a selectable timeframe (last 7, 30, or 90 days).
   - Visualizes daily API traffic (Area Chart), refund outcomes (Pie Chart), and top-performing campaigns (Bar Chart).

---

## Getting Started

### 1. Prerequisites
- **Python 3.12+**
- **Node.js v18+** (Node.js was automatically installed on your system during workspace setup!)

### 2. Configure Environment Variables
Locate the `.env` file in the root folder and add your Google Gemini API key:
```env
GOOGLE_API_KEY=your_actual_gemini_api_key_here
DATABASE_URL=sqlite:///./smartcommerce.db
```
*(If you do not have an API key, get one from [Google AI Studio](https://aistudio.google.com/). The application includes robust mock fallbacks if no key is supplied, so you can still preview and test all features!)*

### 3. Run the Application
From the root directory, simply run:
```bash
npm start
```
This single command runs the backend FastAPI server and frontend Vite server concurrently.

- **Frontend Interface**: [http://localhost:3000](http://localhost:3000)
- **FastAPI Backend Documentation**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **FastAPI Backend API Health Check**: [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health)

---

## File Structure

```
smartcommerce/
├── backend/
│   ├── main.py              # FastAPI app, API routes, and DB seeding
│   ├── config.py            # Environment configuration (Pydantic settings)
│   ├── database.py          # SQLite database connection setup
│   ├── requirements.txt     # Python requirements
│   ├── agents/              # AI Agents swarm
│   │   ├── researcher.py    # Market research agent
│   │   ├── seo_writer.py    # SEO writer agent
│   │   └── social_media.py  # Social media copywriting agent
│   ├── support/             # LangGraph Support Bot
│   │   ├── classifier.py    # Gemini support classifier
│   │   └── graph.py         # Support ticketing workflow
│   └── models/
│       └── schemas.py       # DB models and API validation schemas
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Router and global toaster
│   │   ├── main.jsx         # App mounting point
│   │   ├── index.css        # Tailwind config and dark mode styles
│   │   ├── components/      # Workspaces and pages
│   │   │   ├── Navbar.jsx   # Header with dark mode toggle
│   │   │   ├── Home.jsx     # Landing page
│   │   │   ├── ProductLaunch.jsx
│   │   │   ├── SupportBot.jsx
│   │   │   ├── Analytics.jsx
│   │   │   └── Toast.jsx    # Alert toast notifications
│   │   └── utils/
│   │       └── api.js       # Axios client
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── index.html
├── run.py                   # Multi-process startup script
├── package.json             # Root NPM script launcher
└── .env                     # App configuration env file
```
