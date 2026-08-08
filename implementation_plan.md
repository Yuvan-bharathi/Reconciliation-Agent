# Finance AI Reconciliation Copilot - Implementation Plan

This document outlines the architecture, milestones, and step-by-step plan for building your hackathon project: a Finance Reconciliation Agent that intelligently matches transactions and investigates breaks.

## User Review Required

> [!IMPORTANT]
> **Project Location:** Your current workspace appears to be `c:\Users\hemav\OneDrive\Desktop\Yuvan\Restfull api\StudentAPI`. I recommend creating a new, dedicated directory for this project, such as `C:\Users\hemav\.gemini\antigravity-ide\scratch\reconciliation-agent`. 

> [!NOTE]
> **LLM Provider:** For the AI agent part of the backend (the Investigation Agent), we will need to use an LLM API. Do you plan to use an API key from OpenAI, Anthropic, or Google Gemini? Let me know so I can plan the integration accordingly.

## Open Questions

1.  **Where should I create the project directory?** (e.g., `C:\Users\hemav\Desktop\reconciliation-copilot`)
2.  **Which LLM API are you bringing to the hackathon?** (We will use mock responses temporarily if you don't have one right now).

---

## Proposed Architecture

```mermaid
graph TD
    UI[React + Vite + Tailwind UI] -->|REST API| API[FastAPI Backend]
    API -->|Pandas| Data[Data Agent: CSV / DB]
    API -->|Rules| Match[Matching Agent]
    API -->|LLM| Investigate[Investigation Agent]
    API --> DB[(SQLite DB)]
```

## Implementation Phases

### Phase 1: Foundation & Data Mocking
*   **Initialize Repositories:** Set up a `frontend` folder (React/Vite/Tailwind) and a `backend` folder (FastAPI).
*   **Generate Realistic Mock Data:** Create a Python script using Pandas to generate `lms_transactions.csv`, `bank_statements.csv`, and `ledger_entries.csv`.
    *   *Target:* ~5000 rows with 95% matches, 2% amount mismatches, 1% missing, 1% duplicate, etc., to make the demo look realistic.
*   **Database Setup:** Create SQLite tables (`reconciliation_results`, `breaks`, `agent_actions`) for persistence.

### Phase 2: Core Matching Engine (Backend)
*   **Data Agent:** Implement FastAPI endpoints to load and clean CSV data using Pandas.
*   **Matching Agent:** Build the multi-level matching logic:
    *   *Level 1:* Exact match (ID + Amount + Date)
    *   *Level 2:* Fuzzy match (Date ± 1 day, Amount)
    *   *Level 3:* Business rules.
*   **Scoring Logic:** Calculate confidence scores based on match strength.

### Phase 3: The AI Investigation Agent
*   **Agent Logic:** Create the prompt structure and tools (using LangChain or direct API calls) for the LLM to investigate unmatched breaks.
*   **Classification:** Have the agent analyze breaks and output structured JSON: `{ "root_cause": "...", "confidence": 94, "recommendation": "..." }`.
*   **API Endpoints:** Expose `/reconcile`, `/breaks`, and `/agent` endpoints for the UI to consume.

### Phase 4: Frontend UI Development
*   **Design System:** Set up dark-mode financial UI theme (Navy, White, Red/Amber/Green status colors).
*   **Build the 5 Core Screens:**
    1.  **Overview / Dashboard:** Recharts for visual KPIs (Total, Matched, Breaks).
    2.  **Reconciliation Table:** TanStack table with filtering and confidence scores.
    3.  **Break Investigation Modal/Page:** The "Wow" screen showing LMS vs Bank vs Ledger, alongside the AI's explanation and recommendation.
    4.  **AI Copilot Chat:** A chat interface to query data (e.g., "Find critical breaks").
    5.  **Reports:** Summary view with "Approve" actions.

### Phase 5: Integration & Polish
*   Connect the React frontend to the FastAPI backend.
*   Implement the "Human-in-the-loop" action (Approve/Reject AI recommendations).
*   Add micro-animations (Framer Motion) to make the loading and matching process feel dynamic and "agentic" for the demo.

---

## Verification Plan

### Automated/Unit Testing
*   Test the Pandas matching script independently to ensure it correctly categorizes 100% matches vs breaks based on our mock data.
*   Verify FastAPI endpoints return valid JSON structure for the frontend.

### Manual Demo Walkthrough (The Hackathon Pitch)
1.  Upload the mock data.
2.  Click "Run Reconciliation" and watch the progress bars (simulated matching and AI analysis).
3.  Navigate to the Dashboard and verify the KPI numbers are correct.
4.  Click into a "Critical Break", review the AI's plain-English explanation, and click "Approve" to simulate a real human-in-the-loop workflow.
