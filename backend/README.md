# Geno AI & My Architecture — Backend Engine

> **High-Performance AI Software Architecture Designer, Reviewer, Optimizer & Decision Engine**
> 
> **Created & Built by**: **Mahmoud Galal**  
> **Email**: [`modegalalmn1234@gmail.com`](mailto:modegalalmn1234@gmail.com)  
> **LinkedIn**: [Mahmoud Galal LinkedIn Profile](https://www.linkedin.com/in/mahmoud-galal-bb6983321?utm_source=share_via&utm_content=profile&utm_medium=member_android)

---

## 🏛️ Core Architectural Principle

> **The LLM is NOT the source of truth.**
> 
> The source of truth is:
> `Architecture Domain Model` + `Technology Knowledge Base` + `Architecture Rules` + `Validation Engine` + `Decision Engine` + `Scoring Engine`.
> 
> The AI layer handles natural language requirement extraction, multimodal diagram understanding, and reasoning with graceful fallback to the deterministic engine when AI is offline.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd backend
python -m pip install -r requirements.txt
```

### 2. Configure Environment
```bash
cp .env.example .env
```

### 3. Start Uvicorn Server

**Option A (From Project Root `C:\Uni\project`):**
```bash
# Using npm script:
npm run backend

# Or using Python launcher:
python run.py

# Or using uvicorn directly with --app-dir:
uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000 --reload
```

**Option B (From `backend/` directory):**
```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
Open API Docs: **`http://localhost:8000/docs`**

### 4. Run Test Suite (66 Tests)
```bash
python -m pytest tests/ -v
```

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/geno/generate` | Synthesizes full canonical architecture from natural language prompt |
| `POST` | `/api/v1/geno/chat` | Conversational architecture modification ("Make it cheaper", "Migrate to GCP", etc.) |
| `POST` | `/api/v1/geno/optimize` | Targeted optimizer for Cost, Scalability, Performance, or Simplicity |
| `POST` | `/api/v1/geno/migrate` | Automated cloud migration (AWS <-> Azure <-> GCP) with diff & steps |
| `POST` | `/api/v1/geno/analyze-document` | Multimodal parser for PDF, PNG, JPEG, SVG, JSON diagrams |
| `POST` | `/api/v1/geno/compare` | Side-by-side comparative trade-off analyzer with percentage metrics |
| `POST` | `/api/v1/architecture/generate` | Wizard structured configurator generation |
| `POST` | `/api/v1/architecture/regenerate` | Re-synthesizes graph with live visual and structural diff |
| `POST` | `/api/v1/architecture/validate` | SPOF, security boundaries, and conflict diagnostic validator |
| `POST` | `/api/v1/architecture/diff` | Compares graph A and B for added/removed/changed nodes and edges |
| `GET` | `/api/v1/technologies` | Lists all supported database, cache, queue, and container technologies |
| `GET` | `/api/v1/clouds` | Lists supported cloud providers and native managed services |
| `GET` | `/api/v1/architecture-patterns` | Lists architectural topologies and trade-offs |
| `GET` | `/api/v1/health` | Service health status check |
| `POST` | `/api/architecture/generate` | **Frontend compatibility route** for existing React frontend |

---

## 🐳 Docker Deployment
```bash
docker build -t my-architecture-backend .
docker run -p 8000:8000 --env-file .env my-architecture-backend
```
