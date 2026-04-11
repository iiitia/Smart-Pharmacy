# 💊 Smart Pharmacy — AI-Powered Medicine Recommendation & Inventory System

<div align="center">

![Smart Pharmacy Banner](https://img.shields.io/badge/Smart%20Pharmacy-AI%20Powered-blue?style=for-the-badge&logo=react)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-336791?style=for-the-badge&logo=postgresql&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Active-brightgreen?style=for-the-badge)

> **A full-stack healthcare platform that uses OCR, Hybrid Semantic Search (MiniLM + BioBERT), and a RAG-based pipeline to intelligently match prescriptions to pharmacy inventory — and recommend alternatives when medicines are unavailable.**

[Features](#-features) • [Architecture](#-system-architecture) • [AI Pipeline](#-ai-pipeline) • [Tech Stack](#-tech-stack) • [Setup](#-installation--setup) • [API Docs](#-api-reference) • [Interview Guide](#-interview-ready-summary)

</div>

---

## 📌 Project Overview

**Smart Pharmacy** is a real-world healthcare application designed to bridge the gap between patients, prescriptions, and pharmacies. Users upload a prescription (image or PDF), and the system:

1. **Extracts** medicine names using OCR (Google Cloud Vision / Tesseract)
2. **Corrects** OCR errors using fuzzy matching
3. **Matches** extracted medicines against a live PostgreSQL pharmacy inventory
4. **Recommends** semantically similar alternatives when a medicine is out of stock — using a hybrid pipeline combining **MiniLM** (fast retrieval) and **BioBERT** (medical re-ranking)
5. **Locates** nearby pharmacies via Google Maps API
6. **Reminds** users of medicine schedules via Twilio SMS

This system demonstrates the real-world integration of **AI/ML, NLP, full-stack development, and cloud APIs** in the healthcare domain.

---

## ✨ Features

### 🧠 AI & NLP Capabilities
- 🔍 **OCR Prescription Parsing** — Upload image or PDF; extracts medicine names using Google Cloud Vision API or Tesseract
- 🔤 **Fuzzy Matching** — Corrects OCR typos and misspellings using `rapidfuzz` before querying inventory
- 🤖 **Hybrid Semantic Search** — Two-stage retrieval pipeline:
  - **Stage 1 (MiniLM)**: Fast approximate nearest-neighbor retrieval of candidate medicines
  - **Stage 2 (BioBERT)**: Medical-domain re-ranking of candidates for precise recommendations
- 🏗️ **RAG Architecture** — Retrieved medicine context is passed to the recommendation engine to generate intelligent, grounded suggestions

### 🏥 Pharmacy & Inventory
- 📦 **Live Inventory Matching** — Checks real-time stock, price, and availability in PostgreSQL
- 🗺️ **Nearby Pharmacy Finder** — Google Maps API integration to locate stocked pharmacies near the user
- 📊 **Pharmacy Dashboard** — Pharmacists can update stock, price, and availability in real time
- 📁 **User History Tracking** — Stores past prescriptions and recommendations per user

### 📲 Communication & UX
- 💬 **SMS Reminders** — Twilio-powered medicine schedule reminders sent to users
- 🖥️ **Responsive Frontend** — Built with React + Vite for fast, interactive UI
- 🔐 **REST API Backend** — Clean, versioned APIs via Flask/FastAPI

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          USER INTERFACE (React + Vite)              │
│   Upload Prescription │ View Results │ Pharmacy Map │ History       │
└────────────────────────────────┬────────────────────────────────────┘
                                 │ REST API calls
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       BACKEND (Flask / FastAPI)                     │
│                                                                     │
│  ┌─────────────┐   ┌──────────────┐   ┌──────────────────────────┐ │
│  │  OCR Module │   │ Fuzzy Matcher│   │  Inventory Lookup API    │ │
│  │ (GCV/Tess.) │──▶│  (rapidfuzz) │──▶│  (PostgreSQL queries)    │ │
│  └─────────────┘   └──────────────┘   └────────────┬─────────────┘ │
│                                                     │               │
│                                        ┌────────────▼─────────────┐ │
│                                        │   Medicine Found?         │ │
│                                        │   YES → Return details    │ │
│                                        │   NO  → AI Pipeline ──┐  │ │
│                                        └───────────────────────┘  │ │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │              HYBRID SEMANTIC SEARCH PIPELINE (RAG)             │ │
│  │                                                                 │ │
│  │  Query Embedding (MiniLM)                                       │ │
│  │       │                                                         │ │
│  │       ▼                                                         │ │
│  │  FAISS / Vector Store ──▶ Top-K Candidates                      │ │
│  │       │                                                         │ │
│  │       ▼                                                         │ │
│  │  BioBERT Re-ranker ──▶ Final Ranked Alternatives                │ │
│  │       │                                                         │ │
│  │       ▼                                                         │ │
│  │  RAG Context Builder ──▶ Structured Recommendation Response     │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────────────────┐ │
│  │ Google Maps  │   │    Twilio    │   │    User History DB       │ │
│  │ (Nearby Rx)  │   │ (SMS Alerts) │   │    (PostgreSQL)          │ │
│  └──────────────┘   └──────────────┘   └──────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                                  │
│   PostgreSQL (Inventory, Users, History)  │  CSV/JSON (Medicine DB) │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🤖 AI Pipeline

### Overview: Hybrid Semantic Search with RAG

The core intelligence of Smart Pharmacy lies in its **two-stage hybrid retrieval pipeline** combined with a **RAG (Retrieval-Augmented Generation) architecture**.

---

### Stage 1: Fast Retrieval with MiniLM

```
User Query: "Paracetamol 500mg" (not in stock)
       │
       ▼
Sentence Embedding ──▶ MiniLM (all-MiniLM-L6-v2)
       │
       ▼
FAISS Vector Index ──▶ Top-20 Candidate Medicines
```

- **Model**: `sentence-transformers/all-MiniLM-L6-v2`
- **Purpose**: Extremely fast approximate nearest-neighbor search
- **Why MiniLM?** — Lightweight (22M params), optimized for semantic similarity, runs in milliseconds — ideal for real-time retrieval from large medicine datasets
- **Index**: FAISS IndexFlatL2 pre-built on the full medicine catalog

---

### Stage 2: Medical Re-ranking with BioBERT

```
Top-20 Candidates from MiniLM
       │
       ▼
BioBERT Cross-Encoder (dmis-lab/biobert-base-cased-v1.2)
       │
       ▼
Re-ranked Top-5 Alternatives (with confidence scores)
```

- **Model**: `dmis-lab/biobert-base-cased-v1.2` (fine-tuned on PubMed + PMC)
- **Purpose**: Medical-domain-aware semantic re-ranking
- **Why BioBERT?** — Understands biomedical terminology, drug classes, generic vs. brand names — far more accurate than general-purpose models for medicine recommendations
- **Scoring**: Computes cross-attention similarity between query medicine and each candidate

---

### Stage 3: RAG-Based Recommendation Generation

```
Top-5 Re-ranked Alternatives
       │
       ▼
Context Builder: medicine name, drug class, dosage, availability, price
       │
       ▼
Recommendation Response (structured JSON with rationale)
```

- Retrieved medicine details serve as **grounded context**
- Prevents hallucination by anchoring recommendations in real inventory data
- Returns: alternative name, drug class match, dosage equivalence, price, pharmacy location

---

### Fuzzy Matching (Pre-processing)

Before semantic search, OCR output is cleaned:

```python
from rapidfuzz import process, fuzz

# Example: OCR output "Paracetamoll" → corrected to "Paracetamol"
match, score, _ = process.extractOne(
    ocr_text, medicine_catalog, scorer=fuzz.WRatio
)
if score > 85:
    corrected_name = match
```

- Handles common OCR errors: extra characters, swapped letters, missing spaces
- Threshold-based: low-confidence matches are flagged for manual review

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 18, Vite, HTML5, CSS3, JavaScript | Interactive UI, fast builds |
| **Backend** | Python 3.10+, Flask / FastAPI | REST APIs, business logic |
| **Database** | PostgreSQL 15+ | Inventory, user data, history |
| **Data** | CSV, JSON datasets | Medicine catalog, drug class mappings |
| **AI — Retrieval** | SentenceTransformers (MiniLM), FAISS | Fast semantic vector search |
| **AI — Re-ranking** | BioBERT (HuggingFace Transformers) | Medical-domain re-ranking |
| **OCR** | Google Cloud Vision API, Tesseract | Prescription text extraction |
| **Maps** | Google Maps API | Nearby pharmacy geolocation |
| **SMS** | Twilio API | Medicine reminder notifications |
| **Dev Tools** | Docker, Git, Postman, pgAdmin | Development & testing |

---

## 📁 Project Structure

```
smart-pharmacy/
│
├── frontend/                         # React + Vite frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UploadPrescription.jsx   # Prescription upload UI
│   │   │   ├── MedicineResults.jsx      # Inventory match results
│   │   │   ├── AlternativeCards.jsx     # AI-recommended alternatives
│   │   │   ├── PharmacyMap.jsx          # Google Maps integration
│   │   │   └── Dashboard.jsx            # Pharmacy admin dashboard
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── History.jsx
│   │   │   └── PharmacyLogin.jsx
│   │   ├── services/
│   │   │   └── api.js                   # Axios API calls
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/                          # Python Flask/FastAPI backend
│   ├── app/
│   │   ├── __init__.py
│   │   ├── routes/
│   │   │   ├── prescription.py          # OCR + medicine extraction
│   │   │   ├── inventory.py             # Inventory CRUD APIs
│   │   │   ├── recommend.py             # AI recommendation APIs
│   │   │   ├── pharmacy.py              # Pharmacy finder + dashboard
│   │   │   └── sms.py                   # Twilio SMS routes
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── medicine.py
│   │   │   └── inventory.py
│   │   ├── services/
│   │   │   ├── ocr_service.py           # Google Cloud Vision / Tesseract
│   │   │   ├── fuzzy_matcher.py         # rapidfuzz correction
│   │   │   ├── embedding_service.py     # MiniLM embeddings
│   │   │   ├── reranker_service.py      # BioBERT re-ranking
│   │   │   ├── rag_pipeline.py          # RAG context + response builder
│   │   │   ├── maps_service.py          # Google Maps API
│   │   │   └── sms_service.py           # Twilio integration
│   │   └── utils/
│   │       ├── db.py                    # PostgreSQL connection
│   │       └── helpers.py
│   ├── data/
│   │   ├── medicines.csv                # Medicine catalog with embeddings
│   │   ├── drug_classes.json            # Drug class mappings
│   │   └── faiss_index.bin             # Pre-built FAISS vector index
│   ├── config.py
│   ├── requirements.txt
│   └── run.py
│
├── database/
│   ├── schema.sql                       # PostgreSQL schema
│   └── seed_data.sql                    # Sample pharmacy inventory
│
├── tests/
│   ├── test_ocr.py
│   ├── test_fuzzy.py
│   ├── test_semantic_search.py
│   └── test_api.py
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL 15+
- Google Cloud Vision API key
- Twilio account SID + auth token
- Google Maps API key

---

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/smart-pharmacy.git
cd smart-pharmacy
```

---

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate       # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp ../.env.example .env
# Edit .env with your API keys (see .env.example)
```

**`.env.example`**
```env
# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/smart_pharmacy

# Google Cloud Vision
GOOGLE_APPLICATION_CREDENTIALS=./credentials/gcloud_key.json

# Google Maps
GOOGLE_MAPS_API_KEY=your_google_maps_key

# Twilio
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# App
SECRET_KEY=your_flask_secret_key
DEBUG=True
```

---

### 3. Database Setup

```bash
# Create database
psql -U postgres -c "CREATE DATABASE smart_pharmacy;"

# Run schema
psql -U postgres -d smart_pharmacy -f database/schema.sql

# Seed sample data
psql -U postgres -d smart_pharmacy -f database/seed_data.sql
```

---

### 4. Build FAISS Vector Index

```bash
cd backend
python -c "from app.services.embedding_service import build_index; build_index()"
# This pre-computes MiniLM embeddings for the medicine catalog and saves to data/faiss_index.bin
```

---

### 5. Run Backend

```bash
# Flask
python run.py

# OR FastAPI
uvicorn app.main:app --reload --port 8000
```

Backend runs at: `http://localhost:8000`

---

### 6. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

### 7. Docker (Optional — Full Stack)

```bash
docker-compose up --build
```

This spins up the backend, frontend, and PostgreSQL together.

---

## 📡 API Reference

### `POST /api/v1/prescription/upload`

Upload a prescription image or PDF for OCR extraction.

**Request:**
```bash
curl -X POST http://localhost:8000/api/v1/prescription/upload \
  -H "Content-Type: multipart/form-data" \
  -F "file=@prescription.jpg" \
  -F "user_id=42"
```

**Response:**
```json
{
  "status": "success",
  "extracted_medicines": ["Paracetamol 500mg", "Amoxicillin 250mg"],
  "confidence_scores": [0.94, 0.89],
  "fuzzy_corrections": {
    "Paracetamoll": "Paracetamol 500mg"
  }
}
```

---

### `POST /api/v1/inventory/check`

Check pharmacy inventory for extracted medicines.

**Request:**
```json
{
  "medicines": ["Paracetamol 500mg", "Amoxicillin 250mg"],
  "user_location": { "lat": 28.6139, "lng": 77.2090 }
}
```

**Response:**
```json
{
  "results": [
    {
      "medicine": "Paracetamol 500mg",
      "available": true,
      "stock": 150,
      "price": 25.50,
      "pharmacy": {
        "name": "HealthPlus Pharmacy",
        "address": "12, MG Road, Delhi",
        "contact": "+91-9876543210",
        "distance_km": 1.2
      }
    },
    {
      "medicine": "Amoxicillin 250mg",
      "available": false,
      "alternatives": null
    }
  ]
}
```

---

### `POST /api/v1/recommend/alternatives`

Get AI-powered alternative medicine recommendations.

**Request:**
```json
{
  "medicine": "Amoxicillin 250mg",
  "top_k": 5
}
```

**Response:**
```json
{
  "query": "Amoxicillin 250mg",
  "pipeline": "MiniLM → BioBERT → RAG",
  "alternatives": [
    {
      "rank": 1,
      "name": "Ampicillin 250mg",
      "drug_class": "Penicillin Antibiotic",
      "similarity_score": 0.91,
      "biobert_score": 0.88,
      "available": true,
      "price": 32.00,
      "rationale": "Same drug class, equivalent dosage, broad-spectrum antibiotic"
    },
    {
      "rank": 2,
      "name": "Azithromycin 250mg",
      "drug_class": "Macrolide Antibiotic",
      "similarity_score": 0.84,
      "biobert_score": 0.79,
      "available": true,
      "price": 45.00,
      "rationale": "Alternative class for penicillin-resistant cases"
    }
  ]
}
```

---

### `POST /api/v1/sms/reminder`

Schedule an SMS medicine reminder.

**Request:**
```json
{
  "phone": "+919876543210",
  "medicine": "Paracetamol 500mg",
  "schedule": "08:00 AM daily",
  "duration_days": 5
}
```

**Response:**
```json
{
  "status": "scheduled",
  "message_sid": "SMxxxxxxxxxx",
  "next_reminder": "2024-01-15T08:00:00Z"
}
```

---

### `GET /api/v1/pharmacy/nearby?lat=28.61&lng=77.20&radius=5`

Find nearby pharmacies stocking a medicine.

**Response:**
```json
{
  "pharmacies": [
    {
      "name": "MedLife Pharmacy",
      "lat": 28.615,
      "lng": 77.205,
      "distance_km": 0.8,
      "medicines_available": ["Paracetamol 500mg"],
      "contact": "+91-9876543210",
      "hours": "8AM - 10PM"
    }
  ]
}
```

---

## ⚡ Performance Optimizations

| Optimization | Technique | Impact |
|---|---|---|
| **FAISS Indexing** | Pre-built ANN index for MiniLM embeddings | O(log N) retrieval vs O(N) brute force |
| **Embedding Cache** | Redis / in-memory cache for frequent queries | Avoids redundant model inference |
| **Async APIs** | FastAPI async endpoints for OCR & external API calls | Non-blocking, handles concurrent users |
| **Batch OCR** | Process multi-page PDFs in parallel chunks | Reduces OCR latency for long prescriptions |
| **DB Indexing** | PostgreSQL indexes on `medicine_name`, `pharmacy_id` | Sub-10ms inventory lookups |
| **BioBERT Pruning** | Only re-rank Top-20 MiniLM candidates | Avoids full-catalog BioBERT inference |
| **Lazy Loading** | Models loaded once at startup (singleton pattern) | Eliminates per-request model loading overhead |
| **Connection Pooling** | SQLAlchemy connection pool for PostgreSQL | Efficient concurrent DB access |

---

## 🚀 Future Improvements

- [ ] **Drug Interaction Checker** — Flag dangerous medicine combinations using a medical knowledge graph
- [ ] **Multilingual OCR** — Support prescriptions in Hindi, Bengali, and other regional languages
- [ ] **Doctor Verification** — Digital signature + QR code validation for e-prescriptions
- [ ] **Insurance Integration** — Automatically check medicine coverage via insurance APIs
- [ ] **Mobile App** — React Native version with camera-based prescription scanning
- [ ] **Fine-tuned BioBERT** — Fine-tune on Indian drug datasets for higher accuracy
- [ ] **Real-time Inventory Sync** — WebSocket-based live stock updates from pharmacy POS systems
- [ ] **Analytics Dashboard** — Aggregated demand trends for pharmacies and health authorities
- [ ] **Voice Prescription** — Speech-to-text pipeline for elderly or visually impaired users
- [ ] **Kubernetes Deployment** — Auto-scaling for high-traffic production deployment

---

## 🎯 Interview-Ready Summary

> *Use this section to confidently explain the project in technical interviews.*

**What does this project do?**
> Smart Pharmacy lets users upload a prescription. We use OCR to extract medicine names, fuzzy matching to fix errors, PostgreSQL to check live inventory, and a two-stage AI pipeline (MiniLM + BioBERT) to recommend alternatives when medicines are unavailable.

**Why two AI models instead of one?**
> MiniLM is extremely fast (sub-millisecond) and handles large-scale vector retrieval — it narrows 10,000+ medicines down to 20 candidates. BioBERT is a medical-domain model trained on PubMed — it understands drug classes and biomedical semantics better than general models, so it re-ranks those 20 candidates accurately. Using both gives us the speed of MiniLM and the precision of BioBERT.

**What is RAG and how is it used here?**
> RAG (Retrieval-Augmented Generation) means we retrieve real, grounded data before generating recommendations. Instead of relying purely on model weights (which can hallucinate), we retrieve actual medicine details from our database and pass them as context to the recommendation engine — ensuring our suggestions are based on real inventory data.

**What were the key technical challenges?**
> 1. OCR errors from handwritten prescriptions — solved with fuzzy matching (rapidfuzz)
> 2. General-purpose embedding models performing poorly on drug names — solved by adding BioBERT re-ranking
> 3. Latency from running BioBERT on the full catalog — solved by using FAISS + MiniLM to pre-filter candidates

**What is the real-world impact?**
> In India, prescription medicines are frequently out of stock at local pharmacies. Patients either don't get treatment or buy the wrong alternative. This system bridges that gap with AI-powered, medically accurate suggestions — at scale.

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/drug-interaction-checker`)
3. Commit your changes (`git commit -m 'Add drug interaction module'`)
4. Push to the branch (`git push origin feature/drug-interaction-checker`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Shruti**
- GitHub: [@yourusername](https://github.com/iiitia/Smart-Pharmacy-Full-stack-project)
- LinkedIn: [linkedin.com/in/yourprofile](https://www.linkedin.com/in/shruti-jha-366668252/)

---

<div align="center">

**⭐ If this project helped you, please give it a star!**

*Built with ❤️ for better healthcare access*

</div>
