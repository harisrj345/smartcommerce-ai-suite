# 🚀 SmartCommerce AI Suite: Autonomous Agentic Product Launches & Smart Support Operations

> A premium, production-ready e-commerce automation ecosystem featuring an autonomous multi-agent swarm for asset generation and a LangGraph-driven compliance support bot.

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![LangChain](https://img.shields.io/badge/LangGraph-1C3C3A?style=for-the-badge)](https://github.com/langchain-ai/langgraph)
[![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)](https://sqlite.org/)

---

## 📖 Project Description

**SmartCommerce AI Suite** is a unified automation dashboard designed to streamline operations for modern e-commerce businesses. Launching new products and resolving support tickets are two of the most time-consuming tasks in e-commerce. This suite solves both problems using State-of-the-Art Generative AI:

*   **AI Product Launch Swarm**: Automates the creation of marketing campaigns. Instead of manually conducting market research, writing SEO meta details, and scripting social media posts, a sequence of collaborative AI agents performs these tasks in under 10 seconds.
*   **LangGraph Support Bot**: Acts as a first-line customer support representative. It automatically evaluates ticket intent using Gemini, enforces a strict 14-day refund window, logs audit decisions to an SQLite database, and resolves general customer queries.

---

## ⚡ System Architecture

SmartCommerce AI Suite is architected with a decoupled structure separating a high-performance **FastAPI backend** running Gemini-powered workflows from a responsive **React (Vite) frontend** detailed with glassmorphic cards, global notification toasts, and Recharts metrics dashboards.

```
                          ┌───────────────────────┐
                          │   React Frontend      │
                          │   (Port 3000 / Vite)  │
                          └──────────┬────────────┘
                                     │ (Axios calls)
                                     ▼
                          ┌───────────────────────┐
                          │    FastAPI Backend    │
                          │   (Port 8000 / CORS)  │
                          └──────────┬────────────┘
                                     │
           ┌─────────────────────────┼────────────────────────┐
           ▼                         ▼                        ▼
┌────────────────────┐    ┌────────────────────┐    ┌────────────────────┐
│ AI Agents Swarm    │    │ LangGraph Bot      │    │ SQLite Database    │
│ (Product Launch)   │    │ (Support Tickets)  │    │ (APIs, Refunds)    │
└────────────────────┘    └────────────────────┘    └────────────────────┘
```

---

## 🤖 AI Swarm Components

### 1. AI Product Launch Swarm
When a product is launched, a coordinated team of three specialized LLM agents runs sequentially to compile your complete marketing campaign package:

*   **🕵️‍♂️ Market Researcher Agent**: Analyzes the product's market fit, target demographics, key product value propositions, and customer pain points.
*   **✍️ SEO Specialist Agent**: Synthesizes the researcher's output to construct click-worthy meta titles (under 60 chars), descriptive meta summaries (under 160 chars), and relevant keyword tags.
*   **📱 Social Media Manager Agent**: Translates the product characteristics into high-engagement social media campaigns including styled Instagram captions (with character metrics and emojis), professional Facebook updates, and trending hashtag sequences.

---

### 2. LangGraph Support Workflow
Customer support requests are processed through a deterministic state machine built on **LangGraph**. It enforces refund window compliance while maintaining custom AI-powered conversational support.

#### Workflow Diagram
```mermaid
graph TD
    A[Customer Support Ticket Input] --> B[Gemini Triage Classifier]
    B -->|Intent: Refund| C{Days Since Purchase}
    B -->|Intent: General| D[Gemini Support Assistant]
    C -->|Days <= 14| E[Auto-Approve Refund]
    C -->|Days > 14| F[Auto-Deny Refund]
    E --> G[Log Decision to DB & Respond]
    F --> G[Log Decision to DB & Respond]
    D --> H[Log API Call & Respond]
    G --> I[Output Message to Chat Bubble]
    H --> I[Output Message to Chat Bubble]
    
    style E fill:#d1fae5,stroke:#065f46,stroke-width:2px;
    style F fill:#fee2e2,stroke:#991b1b,stroke-width:2px;
    style D fill:#dbeafe,stroke:#1e40af,stroke-width:2px;
```

---

## 💻 Tech Stack

*   **Backend Framework**: FastAPI (Asynchronous HTTP endpoints, routing, and CORS middleware).
*   **Agent Swarm & Routing**: Google Gemini (gemini-1.5-flash / gemini-pro) & LangGraph state machine.
*   **Database ORM**: SQLAlchemy 2.0 with SQLite database storing API metrics logs, refund decisions, and campaign frequencies.
*   **Frontend UI Library**: React (Vite template) with Tailwind CSS styling and Lucide Icons.
*   **Visualization Engine**: Recharts (for rendering real-time traffic lines, refund distribution pies, and campaign bars).

---

## ⚙️ Local Installation & Run Guide

Follow these commands to clone, configure, and boot the system locally.

### 1. Clone the Repository
```bash
git clone https://github.com/harisrj345/smartcommerce-ai-suite.git
cd smartcommerce-ai-suite
```

### 2. Configure Environment Variables
Create a `.env` file in the root folder:
```env
GOOGLE_API_KEY=your_google_gemini_api_key_here
DATABASE_URL=sqlite:///./smartcommerce.db
```
*(If no API key is provided, the backend falls back to built-in Mock Data models so you can still explore all workspace features immediately!)*

### 3. Install Python Backend Requirements
We recommend setting up a virtual environment:
```bash
# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate  # On Windows
source venv/bin/activate  # On macOS/Linux

# Install requirements
pip install -r backend/requirements.txt
```

### 4. Install React Frontend Dependencies
```bash
cd frontend
npm install
cd ..
```

### 5. Launch the Suite
You can run both servers concurrently with a single command from the root directory:
```bash
npm start
```
*(Alternatively, you can run `python run.py` directly).*

- **Frontend Application Workspace**: [http://localhost:3000](http://localhost:3000)
- **FastAPI Interactive Docs**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **FastAPI API Health Check**: [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health)
