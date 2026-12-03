# BijliCheck — AI Electricity Bill Investigation Agent
### DevFest Pakistan 2026 Buildathon | Theme: *Agents of Change*

[![Google Cloud](https://img.shields.io/badge/Google_Cloud-Vertex_AI-4285F4?logo=google-cloud&logoColor=white)](https://cloud.google.com/)
[![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-Multimodal-8E75B2?logo=google-gemini&logoColor=white)](https://ai.google.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React_19-Vite_TypeScript-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4.0-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Tests-Passing_100%25-success)](file:///tests/test_e2e_investigation.py)

---

## 1. Executive Summary

Millions of electricity consumers in Pakistan receive unexpectedly exorbitant monthly utility bills without transparency into how charges, tariffs, taxes, and surcharges were calculated. Incomprehensible slab boundaries, unpredictable Fuel Price Adjustments (FPA), and billing errors leave consumers confused and powerless.

**BijliCheck** transforms this manual, error-prone ordeal into an autonomous, intelligent investigation system. Powered by **Google Gemini 2.5 Flash** on **Google Cloud Vertex AI**, BijliCheck deploys an orchestrated team of specialized AI agents that read physical bills, recalculate charges mathematically against authentic **NEPRA** tariff notifications, audit historical consumption trends, detect anomalous surcharges, and generate a legally actionable investigation report with step-by-step consumer dispute procedures.

---

## 2. Multi-Agent Architecture

BijliCheck rejects superficial wrapper prompts in favor of genuine multi-agent orchestration. Deterministic arithmetic verification is handled strictly by Python algorithmic engines, while Gemini is leveraged for document multimodal understanding, regulatory reasoning, and investigation synthesis.

```mermaid
graph TD
    User["Consumer Bill (PDF / Image)"] --> API["FastAPI Gateway"]
    API --> Coord["Agent 5: Investigation Coordinator"]
    
    subgraph Agent Pipeline
        Coord --> Agent1["Agent 1: Bill Extraction Agent<br/>(Gemini 2.5 Flash Multimodal OCR)"]
        Agent1 --> StructData["Extracted Structured Data<br/>(Pydantic Schema)"]
        
        StructData --> Agent2["Agent 2: Calculation Verification Agent<br/>(Deterministic Arithmetic Engine)"]
        StructData --> Agent3["Agent 3: Tariff Investigation Agent<br/>(NEPRA SRO Schedule Matcher)"]
        StructData --> Agent4["Agent 4: Consumption Analysis Agent<br/>(Historical & MoM Surge Profiler)"]
        
        Agent2 --> Findings2["Arithmetic Findings"]
        Agent3 --> Findings3["Tariff & Protected Status Findings"]
        Agent4 --> Findings4["Trend & Surge Findings"]
        
        Coord --> ToolAnomaly["identify_unusual_charges()<br/>(FPA Ratio, Arrears, Multiplier Audit)"]
    end
    
    Findings2 --> Synthesis["Coordinator Synthesis & Conflict Resolution"]
    Findings3 --> Synthesis
    Findings4 --> Synthesis
    ToolAnomaly --> Synthesis
    
    Synthesis --> Report["Official Investigation Report<br/>(1 of 4 Standardized Categories)"]
    Report --> Storage["Google Cloud Firestore / Local Persistence"]
    Report --> UI["Modern Interactive Dashboard<br/>(React + Recharts)"]
```

### The 5 Specialized Agents

1. **Agent 1 — Bill Extraction Agent (`ExtractionAgent`):**
   - Multimodal extraction via Gemini 2.5 Flash directly from physical bill scans or PDFs.
   - Extracts consumer metadata, meter readings, sanctioned load, itemized base charges, surcharges, and taxes into typed Pydantic models.
   - Flags illegible or uncertain fields with numeric confidence scoring.
2. **Agent 2 — Calculation Verification Agent (`CalculationAgent`):**
   - Deterministic arithmetic recalculation: `Units Consumed = (Current Reading - Previous Reading) * Multiplier`.
   - Progressive slab-by-slab recalculation of energy charges using official progressive brackets.
   - Mathematical audit of taxes (GST 18%, ED 1.5%, TV Fee Rs. 35) and net payable totals.
3. **Agent 3 — Tariff Investigation Agent (`TariffAgent`):**
   - Validates consumer classification under official NEPRA SROs (Residential A-1, Commercial, Industrial).
   - Audits **NEPRA Protected Consumer eligibility** (consumption $\le 200$ units continuously across the preceding 6 consecutive months).
   - Detects severe **Slab Jump Cliffs** (e.g. crossing from 200 to 201 units, which revokes protected status and triggers GST penalties across all units).
4. **Agent 4 — Consumption Analysis Agent (`ConsumptionAgent`):**
   - Models month-over-month consumption trajectory and multi-bill pairwise comparison.
   - Detects abnormal surges ($> 40\%$ increase) compared to historical baseline.
5. **Agent 5 — Investigation Coordinator (`InvestigationCoordinator`):**
   - Orchestrates agent execution, feeds inputs between agents, runs anomaly detection tools (`identify_unusual_charges`), resolves conflicting findings, and classifies results into standard categories.

---

## 3. Investigation Report Categories

BijliCheck strictly adheres to professional auditing standards and never makes speculative accusations of fraud. Every investigation classifies findings into one of four mandatory categories:

1. **Verified Calculation Error:** Discrepancy mathematically proven from numbers printed on the bill (e.g., meter difference does not match billed units, or sum of charges does not equal total payable).
2. **Potential Anomaly:** A significant regulatory or statistical anomaly (e.g., crossing 200 units threshold by 5 units, FPA exceeding 35% of base energy cost, unexplained arrears).
3. **No Significant Issue Detected:** All calculations verify arithmetically and rates match published NEPRA schedules within standard rounding tolerances.
4. **Insufficient Information:** Illegible scans or missing itemized components preventing mathematical verification.

---

## 4. Pakistan Electricity Tariff & NEPRA Rules Reference

BijliCheck incorporates authentic statutory NEPRA and K-Electric residential schedules:

### Protected vs. Unprotected Domestic Consumers
- **Protected Category:** Defined by NEPRA as domestic consumers whose monthly consumption has not exceeded **200 units** in the current month and in **all preceding 6 consecutive months**.
- **Unprotected Category:** Any consumer exceeding 200 units in any of the preceding 6 months loses protected status.

| Tariff Category | Units Bracket | Rate (PKR / kWh) | Surcharges & Taxes Applicable |
| :--- | :--- | :--- | :--- |
| **Protected** | 1 – 50 units | Rs. 3.95 | ED 1.5%, FC Surcharge Rs. 3.23/u, Exempt from GST |
| **Protected** | 51 – 100 units | Rs. 7.74 | ED 1.5%, FC Surcharge Rs. 3.23/u, Exempt from GST |
| **Protected** | 101 – 200 units | Rs. 10.06 | ED 1.5%, FC Surcharge Rs. 3.23/u, Exempt from GST |
| **Unprotected** | 1 – 100 units | Rs. 16.48 | ED 1.5%, FC Surcharge Rs. 3.23/u, TV Fee Rs. 35 |
| **Unprotected** | 101 – 200 units | Rs. 22.95 | ED 1.5%, FC Surcharge Rs. 3.23/u, TV Fee Rs. 35 |
| **Unprotected** | 201 – 300 units | Rs. 27.14 | ED 1.5%, GST 18%, FC Surcharge Rs. 3.23/u |
| **Unprotected** | 301 – 400 units | Rs. 32.03 | ED 1.5%, GST 18%, FC Surcharge Rs. 3.23/u |
| **Unprotected** | 401 – 500 units | Rs. 35.24 | ED 1.5%, GST 18%, FC Surcharge Rs. 3.23/u |
| **Unprotected** | 501 – 600 units | Rs. 36.66 | ED 1.5%, GST 18%, FC Surcharge Rs. 3.23/u |
| **Unprotected** | 601 – 700 units | Rs. 37.80 | ED 1.5%, GST 18%, FC Surcharge Rs. 3.23/u |
| **Unprotected** | Above 700 units | Rs. 42.72 | ED 1.5%, GST 18%, FC Surcharge Rs. 3.23/u |

---

## 5. Technology Stack

- **AI & Cloud:** Google Cloud Vertex AI, Gemini 2.5 Flash, Google Gen AI SDK (`google-genai`), Google Cloud Run, Cloud Firestore.
- **Backend:** Python 3.12, FastAPI, Pydantic v2, Pillow, Uvicorn, Pytest.
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Recharts.

---

## 6. Quick Start & Local Setup

### Prerequisites
- Python 3.11+
- Node.js 18+ and npm
- (Optional) Google Cloud SDK / Application Default Credentials (`gcloud auth application-default login`)

### 1. Clone & Set Up Backend
```bash
# Navigate to project directory
cd e:\bijlicheck

# Install backend dependencies
pip install -r backend/requirements.txt

# Generate sample bill images
python scripts/generate_sample_bills.py

# Run FastAPI backend server (port 8000)
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Set Up Frontend
```bash
# In a new terminal
cd e:\bijlicheck\frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to interact with BijliCheck!

### 3. Run Automated Tests
```bash
$env:PYTHONPATH="."
python -m pytest tests/test_e2e_investigation.py -v
```
All 6 integration tests will execute and verify the full multi-agent pipeline!

---

## 7. API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service health status and Gemini configuration |
| `GET` | `/sample-bills` | Metadata for 3 pre-configured sample bills |
| `POST` | `/upload-bill` | Validates and accepts PDF / PNG / JPEG up to 15MB |
| `POST` | `/extract-bill` | Multimodal extraction using Agent 1 (returns ExtractedBillData) |
| `POST` | `/investigate` | Coordinates all 5 agents and produces complete InvestigationReport |
| `GET` | `/report/{report_id}` | Retrieves persisted investigation report by ID |
| `GET` | `/bill-history` | Lists past investigated bills and summaries |

---

## 8. DevFest Submission & Google Cloud Verification

For Google Developer Group DevFest 2026 judges, detailed evidence of credit redemption, Cloud Run deployment commands, and architectural proofs are documented in [docs/GCP_DEPLOYMENT_AND_CREDITS.md](file:///docs/GCP_DEPLOYMENT_AND_CREDITS.md).
