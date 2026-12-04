<div align="center">

<img src="docs/assets/banner.svg" alt="BijliCheck AI Agent Banner" width="100%" />

<br/>
<br/>

[![DevFest Pakistan 2026](https://img.shields.io/badge/DevFest_Pakistan_2026-Agents_of_Change-06B6D4?style=for-the-badge&logo=google&logoColor=white)](https://devfest.pk/)
[![Google Cloud Vertex AI](https://img.shields.io/badge/Google_Cloud-Vertex_AI-4285F4?style=for-the-badge&logo=google-cloud&logoColor=white)](https://cloud.google.com/vertex-ai)
[![Gemini 2.5 Flash](https://img.shields.io/badge/Gemini_2.5_Flash-Multimodal_Agent-8E75B2?style=for-the-badge&logo=google-gemini&logoColor=white)](https://ai.google.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React 19](https://img.shields.io/badge/React_19-TypeScript-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tests Passing](https://img.shields.io/badge/Tests-100%25_Passing-10B981?style=for-the-badge&logo=pytest&logoColor=white)](file:///tests/test_e2e_investigation.py)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

<br/>

<p align="center">
  <strong>An autonomous multi-agent electricity bill investigation platform for Pakistan.</strong><br/>
  Combines Google Gemini 2.5 Flash multimodal intelligence with deterministic arithmetic engines and official NEPRA tariff schedules to audit bills, verify meter dials, detect tariff cliff jumps, and generate AI-generated bill investigation reports with draft consumer complaint letters.
</p>

<p align="center">
  <a href="#-key-features">Key Features</a> •
  <a href="#-system-architecture">System Architecture</a> •
  <a href="#-the-5-specialized-agents">The 5 Agents</a> •
  <a href="#-live-screenshots--case-studies">Live Screenshots</a> •
  <a href="#-quick-start--local-setup">Quick Start</a> •
  <a href="#-rest-api-documentation">API Docs</a> •
  <a href="#-nepra-consumer-dispute--redressal-workflow">NEPRA Complaint Guide</a>
</p>

<img src="docs/assets/electricity_flow.svg" alt="Electricity Circuit Flow" width="100%" />

</div>

---

## 📑 Table of Contents

- [1. Executive Summary](#1-executive-summary)
- [2. The Pakistan Energy Billing Crisis](#2-the-pakistan-energy-billing-crisis)
- [3. Why BijliCheck? Deterministic Math vs. Hallucinating Chatbots](#3-why-bijlicheck-deterministic-math-vs-hallucinating-chatbots)
- [4. Core Capabilities & Key Features](#4-core-capabilities--key-features)
- [5. Live Application Screenshots & Audit Results](#5-live-application-screenshots--audit-results)
- [6. The 4 Standardized Investigation Verdicts](#6-the-4-standardized-investigation-verdicts)
- [7. Multi-Agent System Architecture](#7-multi-agent-system-architecture)
- [8. The 5 Specialized Autonomous Agents](#8-the-5-specialized-autonomous-agents)
- [9. Pakistan Electricity Tariff & NEPRA Rules Reference](#9-pakistan-electricity-tariff--nepra-rules-reference)
- [10. Technology Stack](#10-technology-stack)
- [11. Repository File Structure](#11-repository-file-structure)
- [12. Quick Start & Local Setup](#12-quick-start--local-setup)
- [13. Google Cloud & Vertex AI Configuration](#13-google-cloud--vertex-ai-configuration)
- [14. Running Automated Tests](#14-running-automated-tests)
- [15. REST API Documentation](#15-rest-api-documentation)
- [16. Real-World Case Study: K-Electric Bill Investigation](#16-real-world-case-study-k-electric-bill-investigation)
- [17. NEPRA Consumer Dispute & Redressal Workflow](#17-nepra-consumer-dispute--redressal-workflow)
- [18. Project Limitations & Ethical Boundaries](#18-project-limitations--ethical-boundaries)
- [19. Future Roadmap](#19-future-roadmap)
- [20. Submission & Author Credits](#20-submission--author-credits)

---

## 1. Executive Summary

Millions of electricity consumers across Pakistan—serviced by **K-Electric, LESCO, IESCO, MEPCO, FESCO, PESCO, and GEPCO**—face unprecedented surges in monthly utility bills. With complex progressive tariffs, volatile Fuel Price Adjustments (FPA), retroactive Tariff Rationalization surcharges, and penalizing 200-kWh "Protected vs. Unprotected" thresholds, ordinary citizens find bills impossible to verify manually.

Consumers often suspect overbilling but lack the mathematical and regulatory evidence required to lodge formal disputes with the **National Electric Power Regulatory Authority (NEPRA)**.

**BijliCheck AI Agent** was built for the **DevFest Pakistan 2026 Buildathon** under the theme **"Agents of Change"** to solve this systemic challenge. Rather than relying on simple chat prompts that hallucinate calculations, BijliCheck deploys an orchestrated multi-agent system powered by **Google Cloud Vertex AI** and **Gemini 2.5 Flash Multimodal**. It reads scanned utility bills or PDFs, extracts granular dial readings and itemized line items, recalculates every rupee against published NEPRA SRO schedules, audits 13-month consumption history, and issues an AI-generated bill investigation report with draft consumer complaint letters.

---

## 2. The Pakistan Energy Billing Crisis

Understanding an electricity bill in Pakistan requires navigating four interlocking layers of billing complexity:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      PAKISTANI ELECTRICITY BILL LAYERS                  │
├─────────────────────────────────────────────────────────────────────────┤
│ 1. Variable Energy Charges: Progressive slabs (Protected vs Unprotected)│
│ 2. Fuel Price Adjustments (FPA): Volatile retrospective monthly tariffs │
│ 3. Surcharges: FC Surcharge (Rs. 3.23/kWh), TR Surcharge, Quarterly QTA │
│ 4. Taxes & Duties: Electricity Duty (1.5%), GST (18%), TV Fee (Rs. 35)  │
└─────────────────────────────────────────────────────────────────────────┘
```

### The 200-Unit "Protected Status Cliff"
Under statutory NEPRA regulations, a residential consumer is classified as **"Protected"** only if their monthly consumption has remained at or below **200 units for the current month and the preceding 6 consecutive months**.
- At **200 kWh (Protected)**: Billed at subsidized rates (`Rs. 3.95` to `Rs. 10.06 / kWh`), and **100% exempt from GST**. Total base bill: ~**PKR 1,800 – 2,200**.
- At **201 kWh (Unprotected)**: Crossing the cliff by **just 1 unit** immediately revokes protected status, re-rates all units under higher unprotected tariffs (`Rs. 16.48` to `Rs. 27.14 / kWh`), and applies **18% GST across the entire bill**. Total bill jumps to over **PKR 7,500 – 9,500**!

BijliCheck explicitly models this discontinuity to explain whether a sudden spike was caused by mathematical overcharge or an unforgiving tariff cliff jump.

---

## 3. Why BijliCheck? Deterministic Math vs. Hallucinating Chatbots

General-purpose chatbots and naive LLM wrappers fail catastrophically when auditing utility bills:
1. **Mathematical Hallucinations:** LLMs cannot reliably multiply progressive tiered brackets, round fractions to paisas, or reconcile 14 interdependent surcharges.
2. **False Accusations:** Standard chatbots frequently declare an "overcharge of Rs. 3,500" merely because a bill appears large, creating unwarranted panic and unprovable claims.
3. **Outdated Tariff Memory:** Pre-trained models invent tariff rates or confuse 2022 slabs with 2026 gazette notifications.

### Deterministic Calculation vs. LLM Estimation:
| Feature | Generic LLM Chatbot | BijliCheck AI Agent |
| :--- | :--- | :--- |
| **Meter Dial Subtraction** | Inferred / Guessed | **Strictly calculated:** `Current Reading - Previous Reading` |
| **Progressive Slab Engine** | Approximate narrative | **Itemized calculation** across every published NEPRA tier |
| **Tariff Verification** | Unverified memory | **Tariff schedule lookup** (NEPRA SRO schedules) |
| **Taxes & Surcharges** | Often missed or lumped | **Independent calculation:** GST 18%, ED 1.5%, TV Fee Rs. 35 |
| **Discrepancy Proof** | Vague assertion | **Deterministic calculation verification** with delta values |
| **Verdict Standard** | Unregulated opinion | **4 standardized audit categories** |

---

## 4. Core Capabilities & Key Features

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <h3>⚡ Multi-Agent Swarm Orchestration</h3>
      <p>5 specialized autonomous agents (Extraction, Calculation, Tariff, Consumption, and Coordinator) collaborate in real time with typed Pydantic data interchange.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🔍 Multimodal Bill Intelligence</h3>
      <p>Powered by <strong>Google Gemini 2.5 Flash</strong> and deterministic regex parsers to ingest complex bilingual (Urdu/English) utility bills from KE, LESCO, IESCO, and MEPCO.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🧮 Independent Calculation Engine</h3>
      <p>Recalculates units from physical dial readings, checks meter multipliers, audits slab progressions, and verifies taxes with zero reliance on LLM arithmetic.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ NEPRA Tariff Rules Evaluation</h3>
      <p>Checks consumer tariff codes, evaluates 6-month continuous 200-kWh protected status, and flags slab cliff jumps with precise rupee impact.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📈 13-Month Trend Profiler</h3>
      <p>Parses historical consumption bars to detect abnormal month-over-month surges (>40%), off-season spikes, and maximum demand indicator (MDI) irregularities.</p>
    </td>
    <td width="50%" valign="top">
      <h3>⚖️ AI-Generated Bill Investigation Reports</h3>
      <p>Generates itemized mathematical calculation breakdowns and draft consumer complaint letters referencing applicable NEPRA tariff schedules for submission to DISCO billing officers.</p>
    </td>
  </tr>
</table>

---

## 5. Live Application Screenshots & Audit Results

BijliCheck provides an intuitive, high-performance web interface designed with an electricity-inspired color palette, interactive Three.js energy visualizer, and Recharts data visualizations.

<div align="center">

### Authentic Bill Investigation & Audit Dashboard

| **Side-by-Side K-Electric Bill Verification** | **Interactive AI Audit Report Dashboard** |
| :---: | :---: |
| <img src="docs/screenshots/k_electric_bill_comparison.jpg" alt="Real K-Electric Bill Comparison" width="480" /> | <img src="docs/screenshots/ai_audit_report.jpg" alt="AI Audit Findings & Itemized Slabs" width="480" /> |
| *Genuine September 2026 K-Electric bill audited against NEPRA tariff rules* | *Itemized progressive slab breakdown, verified dial math, and investigation verdict* |

</div>

<br/>

<div align="center">
  <img src="docs/screenshots/landing_hero_preview.png" alt="BijliCheck Landing Interface" width="650" />
  <p><em>BijliCheck interactive landing interface featuring 3D energy canvas, drag-and-drop bill uploader, and quick sample audit selector.</em></p>
</div>

---

## 6. The 4 Standardized Investigation Verdicts

To prevent unsupported overcharge claims and maintain rigorous auditing standards, BijliCheck assigns every analyzed bill into one of four standardized investigation categories:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   STANDARDIZED INVESTIGATION VERDICTS                  │
├────────────────────────────────────────────────────────────────────────┤
│  ✓  Verified – No Calculation Error                                   │
│     All printed readings match billed units; base energy charges,     │
│     surcharges, and statutory taxes reconcile within standard rounding.│
├────────────────────────────────────────────────────────────────────────┤
│  ⚠  Possible Discrepancy                                              │
│     A mathematical discrepancy or tariff anomaly exists, such as an   │
│     unexpected surcharge, unexplained arrears, or questionable status. │
├────────────────────────────────────────────────────────────────────────┤
│  ✗  Confirmed Calculation Error                                        │
│     Irrefutable mathematical failure: dial subtraction does not equal  │
│     billed units, or itemized sub-charges do not equal total payable.  │
├────────────────────────────────────────────────────────────────────────┤
│  ℹ  Needs Tariff Verification                                         │
│     Sanctioned load or consumer classification requires physical       │
│     inspection or verification against DISCO master records.          │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Multi-Agent System Architecture

BijliCheck is architected around separation of concerns: **multimodal perception** is decoupled from **deterministic arithmetic** and **regulatory evaluation**.

<div align="center">
  <img src="docs/assets/architecture.svg" alt="BijliCheck Multi-Agent System Architecture" width="100%" />
</div>

### Data & Execution Flow
1. **Consumer Upload:** The consumer uploads a photo or PDF of their utility bill via the React 19 web application.
2. **FastAPI Gateway:** Validates file signatures, file sizes (up to 15MB), and forwards the payload to the orchestrator.
3. **Investigation Coordinator:** Instantiates the specialized sub-agent swarm and manages the lifecycle of the audit.
4. **Extraction Agent:** Uses Gemini 2.5 Flash Multimodal to transcribe consumer credentials, meter dial readings, dates, itemized surcharges, and historical consumption bars into typed Pydantic models.
5. **Parallel Specialized Audits:**
   - `CalculationAgent` executes deterministic meter arithmetic and progressive slab formulas.
   - `TariffAgent` cross-references the tariff code with NEPRA statutory gazettes and checks protected status.
   - `ConsumptionAgent` builds a 13-month statistical profile to detect seasonal or meter-tamper anomalies.
6. **Synthesis & Tool Anomaly Check:** The coordinator calls `identify_unusual_charges()` to evaluate FPA ratios and arrears, resolves conflicting findings, and issues the standardized verdict.
7. **Persistence & Presentation:** Audit reports are persisted in Google Cloud Firestore (or local JSON fallback) and rendered interactively with itemized tables and exportable dispute documents.

---

## 8. The 5 Specialized Autonomous Agents

### 1. Extraction Agent (`ExtractionAgent`)
- **Engine:** Google Gemini 2.5 Flash Multimodal + PyPDF / Tesseract fallback.
- **Role:** Extracts structural parameters from low-resolution photos or complex PDF bills:
  - Consumer account number, consumer name, billing month, and issue/due dates.
  - Previous and current meter dial readings, meter number, and sanctioned load (kW).
  - Itemized charges: Variable energy charges, Fuel Price Adjustments (FPA), Tariff Rationalization (TR), Financing Cost (FC) Surcharge, Electricity Duty (ED), General Sales Tax (GST), and TV Fee.
  - 13-month historical consumption array for trend profiling.
- **Output:** Validated `ExtractedBillData` Pydantic model with confidence score.

### 2. Calculation Verification Agent (`CalculationAgent`)
- **Engine:** Deterministic Python Mathematical Engine (`app.services.calculation_engine`).
- **Role:** Never trusts printed subtotals. Independently calculates:
  $$\text{Units Consumed} = (\text{Current Reading} - \text{Previous Reading}) \times \text{Multiplier}$$
  $$\text{Base Energy Cost} = \sum_{i=1}^{n} (\text{Units in Slab } i \times \text{Approved Rate } i)$$
  $$\text{ED} = \text{Base Cost} \times 1.5\%, \quad \text{GST} = (\text{Base Cost} + \text{Surcharges}) \times 18\%$$
- **Output:** `CalculationAudit` detailing expected vs. printed amounts, unit differences, and rounding tolerances.

### 3. Tariff Investigation Agent (`TariffAgent`)
- **Engine:** Statutory NEPRA SRO Gazette Engine.
- **Role:** Audits consumer classification under official NEPRA tariff schedules:
  - Classifies residential tariffs into `A-1 Residential (Protected)` vs. `A-1 Residential (Unprotected)`.
  - Audits the statutory rule: Did the consumer exceed 200 units in the current month or any of the preceding 6 months?
  - Calculates the exact cost impact of crossing the 200-kWh cliff boundary.
- **Output:** Itemized slab breakdown and tariff evaluation findings.

### 4. Consumption Analysis Agent (`ConsumptionAgent`)
- **Engine:** Time-Series Statistical Profiler.
- **Role:** Evaluates seasonal volatility and sudden anomalies:
  - Analyzes 13 months of usage history to establish baseline consumption.
  - Flags abnormal surges ($> 40\%$ month-over-month increase) without corresponding seasonal temperature changes.
  - Audits Maximum Demand Indicator (MDI) readings for commercial and industrial consumers.
- **Output:** Consumption curve metrics and anomaly flags.

### 5. Investigation Coordinator (`InvestigationCoordinator`)
- **Engine:** Agentic Arbiter & Anomaly Tool Suite.
- **Role:** Coordinates pipeline execution, executes anomaly inspection tools (`identify_unusual_charges`), resolves edge-case conflicts, computes overall confidence scores, and determines the final standardized verdict.

---

## 9. Pakistan Electricity Tariff & NEPRA Rules Reference

BijliCheck embeds statutory NEPRA tariff schedules (A-1 Residential Tariffs, effective FY 2025–2026):

### Protected vs. Unprotected Residential Slabs

| Category | Slab Range (kWh) | Approved Rate (PKR/kWh) | GST Status | Surcharges & Duties |
| :--- | :--- | :--- | :--- | :--- |
| **Protected** | 1 – 50 | Rs. 3.95 | Exempt (0%) | ED 1.5%, FC Surcharge Rs. 3.23/kWh |
| **Protected** | 51 – 100 | Rs. 7.74 | Exempt (0%) | ED 1.5%, FC Surcharge Rs. 3.23/kWh |
| **Protected** | 101 – 200 | Rs. 10.06 | Exempt (0%) | ED 1.5%, FC Surcharge Rs. 3.23/kWh |
| **Unprotected** | 1 – 100 | Rs. 16.48 | Exempt (0%) | ED 1.5%, FC Surcharge Rs. 3.23/kWh, TV Fee Rs. 35 |
| **Unprotected** | 101 – 200 | Rs. 22.95 | Exempt (0%) | ED 1.5%, FC Surcharge Rs. 3.23/kWh, TV Fee Rs. 35 |
| **Unprotected** | 201 – 300 | Rs. 27.14 | **18% GST** | ED 1.5%, FC Surcharge Rs. 3.23/kWh, TV Fee Rs. 35 |
| **Unprotected** | 301 – 400 | Rs. 32.03 | **18% GST** | ED 1.5%, FC Surcharge Rs. 3.23/kWh, TV Fee Rs. 35 |
| **Unprotected** | 401 – 500 | Rs. 35.24 | **18% GST** | ED 1.5%, FC Surcharge Rs. 3.23/kWh, TV Fee Rs. 35 |
| **Unprotected** | 501 – 600 | Rs. 36.66 | **18% GST** | ED 1.5%, FC Surcharge Rs. 3.23/kWh, TV Fee Rs. 35 |
| **Unprotected** | 601 – 700 | Rs. 37.80 | **18% GST** | ED 1.5%, FC Surcharge Rs. 3.23/kWh, TV Fee Rs. 35 |
| **Unprotected** | Above 700 | Rs. 42.72 | **18% GST** | ED 1.5%, FC Surcharge Rs. 3.23/kWh, TV Fee Rs. 35 |

> **Statutory Rule (NEPRA Notification):** A consumer who consumes more than 200 units in a single month immediately loses Protected classification and is billed under Unprotected slabs for that month and the subsequent 5 months.

---

## 10. Technology Stack

<div align="center">

| Layer | Technologies |
| :--- | :--- |
| **AI & Multimodal Agents** | Google Gemini 2.5 Flash, Google Gen AI SDK (`google-genai`), Vertex AI |
| **Backend Framework** | Python 3.12, FastAPI 0.115+, Pydantic v2, Uvicorn, PyPDF, Pillow |
| **Frontend Framework** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React |
| **3D & Visualizations** | Three.js / Canvas 3D Floating Meter, Recharts Historical Curves |
| **Cloud & Storage** | Google Cloud Run, Cloud Firestore (with automatic local JSON fallback) |
| **Testing & Quality** | Pytest, End-to-End Multi-Agent Integration Tests (100% passing) |

</div>

---

## 11. Repository File Structure

```text
e:\bijlicheck
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   │   ├── calculation_agent.py      # Agent 2: Deterministic math engine
│   │   │   ├── consumption_agent.py      # Agent 4: 13-month historical profiler
│   │   │   ├── coordinator.py            # Agent 5: Swarm coordinator & arbiter
│   │   │   ├── extraction_agent.py       # Agent 1: Gemini 2.5 multimodal OCR
│   │   │   └── tariff_agent.py           # Agent 3: NEPRA SRO schedule matcher
│   │   ├── models/
│   │   │   └── bill.py                   # Pydantic v2 models & schemas
│   │   ├── services/
│   │   │   ├── calculation_engine.py     # Independent progressive slab calculator
│   │   │   ├── firestore_service.py      # Dual persistence: Firestore + local JSON
│   │   │   └── nepra_tariff_service.py   # Statutory NEPRA tariff rates & rules
│   │   ├── tools/
│   │   │   └── anomaly_tools.py          # Deterministic charge & FPA anomaly tools
│   │   ├── config.py                     # App configuration & environment settings
│   │   └── main.py                       # FastAPI application & REST routing
│   └── requirements.txt                  # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── canvas3d/                 # Three.js 3D floating meter visualizer
│   │   │   ├── workflow/                 # Real-time multi-agent progress stepper
│   │   │   ├── BillHistory.tsx           # Past audited investigations list
│   │   │   ├── CalculationAuditCard.tsx  # Itemized slab & dial math breakdown
│   │   │   ├── DisputeLetterModal.tsx    # Formal NEPRA dispute letter generator
│   │   │   ├── FindingsCard.tsx          # Categorized audit findings & badges
│   │   │   ├── HistoricalTrendsCard.tsx  # Recharts 13-month consumption graph
│   │   │   └── TariffBreakdownCard.tsx   # Progressive NEPRA rate table
│   │   ├── services/
│   │   │   └── api.ts                    # Axios API client & error handling
│   │   ├── App.tsx                       # Main application shell
│   │   └── main.tsx                      # React root
│   ├── package.json                      # Node dependencies (React 19, Vite, Tailwind v4)
│   └── vite.config.ts                    # Vite build & proxy configuration
├── docs/
│   ├── assets/                           # High-res SVG banners & diagrams
│   │   ├── banner.svg                    # Wide horizontal GitHub banner
│   │   ├── architecture.svg              # Multi-agent architecture diagram
│   │   └── electricity_flow.svg          # Animated circuit divider
│   ├── screenshots/                      # Authentic application screenshots
│   └── GCP_DEPLOYMENT_AND_CREDITS.md     # Cloud Run deployment & DevFest proofs
├── tests/
│   └── test_e2e_investigation.py         # Full integration test suite (6 passing tests)
├── scripts/
│   └── generate_sample_bills.py          # Sample bill generator for local testing
└── README.md                             # Project documentation
```

---

## 12. Quick Start & Local Setup

Follow these steps to run BijliCheck on your local machine:

### Prerequisites
- **Python 3.11 or 3.12** installed
- **Node.js 18+** and `npm` installed
- *(Optional)* Google Cloud Vertex AI credentials or Gemini API key. (BijliCheck includes built-in sample bills and mock fallbacks so you can test immediately without cloud credentials).

### 1. Clone & Set Up Backend

```powershell
# Navigate to project root
cd e:\bijlicheck

# Create and activate Python virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1   # On Windows (or 'source venv/bin/activate' on Linux/macOS)

# Install backend dependencies
pip install -r backend/requirements.txt

# Generate sample utility bills for testing
python scripts/generate_sample_bills.py

# Start FastAPI server on port 8000
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

The FastAPI Swagger documentation will be live at: **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**

### 2. Set Up & Run Frontend

```powershell
# Open a new terminal and navigate to frontend
cd e:\bijlicheck\frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

Open your browser and navigate to: **[http://localhost:5173](http://localhost:5173)**

---

## 13. Google Cloud & Vertex AI Configuration

BijliCheck runs seamlessly in two environments:
1. **Local Development Mode:** Zero-configuration mode with local JSON file persistence and mock bill generation.
2. **Production GCP Mode:** Fully connected to Google Cloud Vertex AI and Cloud Firestore.

### Environment Variables (`backend/.env`)

Create a `.env` file inside `backend/`:

```ini
# Google Cloud Vertex AI Settings
GCP_PROJECT_ID=your-gcp-project-id
GCP_LOCATION=us-central1
GEMINI_MODEL=gemini-2.5-flash

# Optional Gemini API Key (if not using GCP Application Default Credentials)
GEMINI_API_KEY=your_gemini_api_key_here

# Persistence Mode ('firestore' for Cloud Firestore, 'local' for local JSON)
STORAGE_MODE=local

# Server Port
PORT=8000
```

To authenticate with Google Cloud Application Default Credentials (ADC):
```bash
gcloud auth application-default login
gcloud config set project your-gcp-project-id
```

---

## 14. Running Automated Tests

BijliCheck includes an end-to-end integration test suite that verifies all 5 agents, the calculation engine, and the FastAPI REST endpoints.

```powershell
# From project root
$env:PYTHONPATH="."
python -m pytest tests/test_e2e_investigation.py -v
```

### Verified Test Results:
```text
tests/test_e2e_investigation.py::TestMultiAgentPipeline::test_sample_normal_bill_no_significant_issue PASSED [ 16%]
tests/test_e2e_investigation.py::TestMultiAgentPipeline::test_sample_calc_error_verified_error PASSED         [ 33%]
tests/test_e2e_investigation.py::TestMultiAgentPipeline::test_sample_slab_jump_potential_anomaly PASSED       [ 50%]
tests/test_e2e_investigation.py::TestFastAPIEndpoints::test_health_check PASSED                              [ 66%]
tests/test_e2e_investigation.py::TestFastAPIEndpoints::test_sample_bills_endpoint PASSED                     [ 83%]
tests/test_e2e_investigation.py::TestFastAPIEndpoints::test_upload_and_investigate_flow PASSED                 [100%]

================================= 6 passed in 62.45s =================================
```

---

## 15. REST API Documentation

| Method | Endpoint | Description | Request Payload | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Health check & agent status | None | Service status & Gemini model info |
| `GET` | `/sample-bills` | Retrieves pre-configured sample bills | None | List of sample bills with expected verdicts |
| `POST` | `/upload-bill` | Validates and stores bill image/PDF | `multipart/form-data` | `upload_id`, file metadata, path |
| `POST` | `/extract-bill` | Executes Agent 1 (Multimodal OCR) | `{ upload_id: str }` | `ExtractedBillData` model |
| `POST` | `/investigate` | Coordinates full 5-agent investigation | `{ upload_id: str }` | Complete `InvestigationReport` |
| `GET` | `/report/{report_id}` | Retrieves past audit report | None | `InvestigationReport` JSON |
| `GET` | `/bill-history` | Lists previously investigated bills | None | Array of audited bill summaries |
| `GET` | `/nepra/tariffs` | Returns active NEPRA tariff tables | None | SRO schedule rates and slab definitions |

---

## 16. Real-World Case Study: K-Electric Bill Investigation

### The Context
A consumer in Karachi submitted their **September 2026 K-Electric bill** (Consumer #`0400055443322`):
- **Previous Meter Reading:** `13044`
- **Current Meter Reading:** `13262`
- **Units Billed:** `218 kWh`
- **Total Amount Payable:** **PKR 10,732**

### The Chatbot Failure (Naive Prompting)
When submitted to generic AI chatbots, the chatbot claimed:
> *"Your bill contains a verified overcharge of PKR 3,506.81! You are being charged too much."*

This claim was **completely false**—the chatbot assumed all residential consumers pay Rs. 10/unit, oblivious to the fact that consuming 218 units crossed the 200-kWh boundary into Unprotected slabs with mandatory 18% GST.

### The BijliCheck Audit Result
BijliCheck’s orchestrated multi-agent engine audited the bill line-by-line:
1. **Meter Dial Math:** `13262 - 13044 = 218 units`. Billed units match meter difference **exactly (0 discrepancy)**.
2. **Tariff Categorization:** `218 kWh` exceeds 200 units. Consumer is correctly classified under **A-1 Residential (Unprotected)**.
3. **Itemized Progressive Slab Calculation:**
   - Units 1–100 @ Rs. 16.48 = **Rs. 1,648.00**
   - Units 101–200 @ Rs. 22.95 = **Rs. 2,295.00**
   - Units 201–218 (18 units) @ Rs. 27.14 = **Rs. 488.52**
   - **Total Base Variable Charges:** **Rs. 4,431.52**
4. **Surcharges & Taxes Audited:**
   - Financing Cost (FC) Surcharge: `218 units × Rs. 3.23` = **Rs. 704.14**
   - Fuel Charges Adjustment (FPA) & TR: Reconciled to printed schedule.
   - General Sales Tax (GST @ 18%): Correctly applied to unprotected bill.
   - Electricity Duty (1.5%) + TV Fee (Rs. 35): Verified.
5. **Verdict:** `Verified – No Calculation Error` (Confidence: 95%).
6. **Consumer Insight Provided:** The consumer was not overcharged; rather, they suffered from the **200-Unit Tariff Cliff Jump**. Had they consumed 18 fewer units (staying at 200 kWh), their bill would have been approximately **PKR 2,150 instead of PKR 10,732**—a savings of over **PKR 8,500**!

---

## 17. Draft Consumer Complaint Letter & Redressal Workflow

When BijliCheck detects a **Confirmed Calculation Error** or **Possible Discrepancy**, it automatically drafts a template consumer complaint letter referencing relevant billing items and NEPRA tariff notifications:

```text
To:
The Executive Engineer (XEN) / Incharge Billing,
K-Electric / LESCO Customer Care Center.

Subject: Formal Dispute Regarding Calculation Error in Electricity Bill
Consumer Account No: 0400055443322 | Billing Month: September 2026

Dear Sir/Madam,

I am writing to formally dispute the charges levied on my electricity bill for the month of September 2026. 
An AI-generated bill investigation report produced by BijliCheck has identified an arithmetic discrepancy:

1. Billed Units: 218 kWh
2. Dial Reading Difference: (13262 - 13044) = 218 units
3. Discrepancy Item: Discrepancy identified in fuel adjustment / surcharge compounding.
4. Total Disputed Delta: PKR [Amount]

Under Section 38 of the Regulation of Generation, Transmission and Distribution of Electric Power Act, 1997, 
and NEPRA Consumer Eligibility Regulations, consumers are entitled to transparent arithmetic billing.

I request an immediate review of these charges while this bill is revised.

Sincerely,
[Consumer Name]
```

---

## 18. Project Limitations & Disclaimers

> [!IMPORTANT]
> **Regulatory & Legal Disclaimer:** BijliCheck is an independent educational and AI-assisted bill analysis project. It is **not** affiliated with, authorized, endorsed, or certified by NEPRA, K-Electric, or any government power distribution company (DISCO). Investigation reports, tariff breakdowns, and generated dispute text are **AI-assisted informational drafts** intended to assist consumer awareness. They do not constitute formal legal advice, official certifications, or binding administrative determinations.

To maintain transparency and ethical clarity, BijliCheck explicitly defines its capabilities and operational boundaries:

- **What BijliCheck DOES:**
  - Performs deterministic calculation verification on physical meter dial arithmetic (`Current - Previous`).
  - Audits base variable charges against published NEPRA progressive residential slabs.
  - Recalculates published taxes and surcharges (GST, ED, TV Fee).
  - Highlights tariff cliff jumps and historical consumption anomalies.
- **What BijliCheck DOES NOT do:**
  - Does not provide official legal representation or certified regulatory determinations.
  - Cannot inspect physical meter internal tampering or hardware defects without smart telemetry.
  - Requires legible photos: blurred, obstructed, or cropped meter dials will trigger an `Insufficient Information` verdict.

---

## 19. Future Roadmap

- [ ] **Urdu Voice & WhatsApp Bot:** Direct bill analysis via WhatsApp voice notes and photo uploads for low-literacy consumers.
- [ ] **Solar Net-Metering Bi-Directional Audit:** Auditing peak/off-peak unit export credits and green-meter tariff calculations.
- [ ] **Computer Vision Dial Verification:** OCR validation directly from smartphone camera photos of the physical meter dial compared against the bill.
- [ ] **Direct NEPRA CMS API Integration:** One-click submission of substantiated complaints directly into the NEPRA Complaint Management Portal.

---

## 20. Submission & Author Credits

### DevFest Pakistan 2026 Buildathon
- **Hackathon:** DevFest Pakistan 2026 Buildathon
- **Theme:** *Agents of Change*
- **Track:** AI Agents for Social Impact & Consumer Empowerment
- **Author:** **Hirtik** ([@Hirtik786](https://github.com/Hirtik786))
- **Contact:** `karwahirtik@gmail.com`
- **License:** [MIT License](LICENSE)

> *"BijliCheck empowers Pakistani households with billing transparency, deterministic calculation verification, and draft consumer complaint letters against utility billing opacity."*

---

<div align="center">
  <p>Made with ⚡ for Pakistan • Powered by Google Cloud Vertex AI &amp; Gemini 2.5 Flash</p>
</div>
