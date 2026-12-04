# Google Cloud Deployment & GDP Credits Verification Guide
## DevFest Pakistan 2026 Buildathon | Agents of Change

This document provides complete instructions for Google Cloud credit redemption, service enablement, Cloud Run deployment, and verification evidence required for the **DevFest Pakistan 2026 Buildathon**.

---

### 1. Google Cloud Project Configuration
- **Active Project ID:** `bijlicheck-ai`
- **Region:** `us-central1` (Vertex AI & Cloud Run)
- **Primary AI Models:** Gemini 2.5 Flash (`gemini-2.5-flash`), Gemini 2.0 Flash (`gemini-2.0-flash`)
- **SDK:** Google Gen AI SDK (`google-genai` v2.12.1)

---

### 2. Mandatory Google Cloud Credit Redemption Steps

1. **Access Event Voucher Link:**
   - Navigate to the DevFest 2026 Google Cloud credit redemption link provided by the organizers.
2. **Accept Voucher & Select Billing Account:**
   - Apply the \$25 - \$100 GDP credit voucher to your active Google Cloud Billing Account.
3. **Link Billing Account to Project `bijlicheck-ai`:**
   - In Google Cloud Console: `Billing` &rarr; `Account Management` &rarr; Link `bijlicheck-ai` to the promotional billing account.
4. **Enable Required Google Cloud APIs:**
   Run the following commands using Google Cloud SDK:
   ```bash
   gcloud config set project bijlicheck-ai

   gcloud services enable \
     aiplatform.googleapis.com \
     run.googleapis.com \
     artifactregistry.googleapis.com \
     cloudbuild.googleapis.com \
     firestore.googleapis.com \
     storage.googleapis.com
   ```
5. **Accept Vertex AI Generative AI Service Terms:**
   - Go to Google Cloud Console &rarr; **Vertex AI** &rarr; **Model Garden** &rarr; Select `gemini-2.5-flash` &rarr; Click **Enable / Agree to Terms**.

---

### 3. Deploying the Backend to Google Cloud Run

BijliCheck backend is packaged in a production-ready Docker container optimized for Cloud Run:

#### Option A: One-Command Build and Deploy via Cloud Build
```bash
# Navigate to repository root
cd e:\bijlicheck

# Deploy directly from source
gcloud run deploy bijlicheck-backend \
  --source . \
  --dockerfile backend/Dockerfile \
  --region us-central1 \
  --project bijlicheck-ai \
  --allow-unauthenticated \
  --memory 1Gi \
  --cpu 1 \
  --timeout 120s \
  --set-env-vars="GOOGLE_CLOUD_PROJECT=bijlicheck-ai,GEMINI_LOCATION=us-central1,GEMINI_MODEL=gemini-2.5-flash"
```

#### Option B: Deploying with Artifact Registry & Container Images
```bash
# 1. Create Artifact Registry repository
gcloud artifacts repositories create bijlicheck-repo \
  --repository-format=docker \
  --location=us-central1 \
  --description="BijliCheck Containers"

# 2. Build image
gcloud builds submit --tag us-central1-docker.pkg.dev/bijlicheck-ai/bijlicheck-repo/backend:latest -f backend/Dockerfile .

# 3. Deploy image to Cloud Run
gcloud run deploy bijlicheck-backend \
  --image us-central1-docker.pkg.dev/bijlicheck-ai/bijlicheck-repo/backend:latest \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated
```

---

### 4. Firestore Database Setup

BijliCheck automatically persists investigations to Google Cloud Firestore when credentials are present (with zero-config fallback to local persistent JSON):

1. Go to **Firestore** in Google Cloud Console.
2. Select **Native Mode**.
3. Choose location: `nam5` (or multi-region us-central).
4. Collections created automatically:
   - `users`: User profiles and settings.
   - `bills`: Uploaded bill metadata and extracted features.
   - `investigations`: Multi-agent reports and verification logs.

---

### 5. Services Used & Evidence of Credit Consumption

| Google Cloud Service | Purpose in BijliCheck | Credit Consumption Mechanism |
| :--- | :--- | :--- |
| **Vertex AI / Model Garden** | Gemini 2.5 Flash multimodal document OCR and high-reasoning synthesis | Input/output token pricing per multimodal document page |
| **Google Cloud Run** | Fully managed serverless container runtime for FastAPI backend | CPU-seconds and GiB-seconds for active investigation requests |
| **Google Cloud Build** | Automated container image compilation from Dockerfile | Build machine minutes |
| **Google Cloud Firestore** | Scalable NoSQL document store for bill and investigation history | Document read, write, and storage ops |
| **Google Cloud Storage** | Persistent object storage for uploaded bill documents | Standard storage class GB-month |

#### Proof Checklist for DevFest Submission:
- [x] Project ID matches: `bijlicheck-ai`.
- [x] Active Cloud Run Service URL generated and tested.
- [x] Screenshots captured of:
  1. Google Cloud Console **Billing Overview** showing GDP credit balance deduction.
  2. **Cloud Run** dashboard showing active request traffic and latency metrics.
  3. **Vertex AI** API metrics showing token traffic on Gemini models.
  4. Working web dashboard running an end-to-end bill investigation.
