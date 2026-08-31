# My Architecture & Geno AI — Complete Project Documentation

> **AI-Powered Distributed System Design, Free-Form Visual Canvas, Interactive Topology Modeling, Time-Travel History, State Grounding, Interactive User Handbook & Architectural Decision Engine**
> 
> **Created & Built by**: **Mahmoud Galal**  
> **Email**: [`modegalalmn1234@gmail.com`](mailto:modegalalmn1234@gmail.com)  
> **LinkedIn**: [Mahmoud Galal on LinkedIn](https://www.linkedin.com/in/mahmoud-galal-bb6983321?utm_source=share_via&utm_content=profile&utm_medium=member_android)

---

## 🌟 Table of Contents
1. [Project Overview](#-project-overview)
2. [Three Core Design Workflows](#-three-core-design-workflows)
3. [Technology Stack](#-technology-stack)
4. [Project Structure & File Tree](#-project-structure--file-tree)
5. [Interactive Tutorial & User Guide Handbook (`/tutorial`)](#-interactive-tutorial--user-guide-handbook)
6. [Geno AI Architecture Studio (`/geno-ai`)](#-geno-ai-architecture-studio)
7. [Free Workspace Architecture & Features](#-free-workspace-architecture--features)
   - [Infinite Canvas & Interaction Model](#infinite-canvas--interaction-model)
   - [Comprehensive Component & Shape Library](#comprehensive-component--shape-library)
   - [Connector System & Protocols](#connector-system--protocols)
   - [Inspector & Customization Dock](#inspector--customization-dock)
   - [Group Containers & Layer Management](#group-containers--layer-management)
   - [Time-Travel History & Command Palette](#time-travel-history--command-palette)
   - [Starter Templates Gallery](#starter-templates-gallery)
   - [Optional Geno AI Review & Conversion Pipeline](#optional-geno-ai-review--conversion-pipeline)
8. [Logical Architecture Engine (Deterministic Source of Truth)](#-logical-architecture-engine)
   - [Connection Compatibility Pipeline](#connection-compatibility-pipeline)
   - [Graph Validation & Topological Analysis](#graph-validation--topological-analysis)
   - [Qualitative Architecture Status (Zero Numeric Scores)](#qualitative-architecture-status)
   - [Outage Blast Radius & 10x Scale Simulations](#outage-blast-radius--10x-scale-simulations)
9. [Backend & Geno AI Engine Architecture](#-backend--geno-ai-engine-architecture)
   - [Core Principle: State-Grounded Single Source of Truth](#core-principle-state-grounded-single-source-of-truth)
   - [Deterministic Rule & Diagnostic Engines](#deterministic-rule--diagnostic-engines)
   - [Zero-Hallucination Grounding Principles](#zero-hallucination-grounding-principles)
   - [HARD Constraint Conflict Resolution Protocol](#hard-constraint-conflict-resolution-protocol)
   - [Minimal Verified Graph Mutation Pipeline](#minimal-verified-graph-mutation-pipeline)
   - [Production-Ready Centralized API Client](#production-ready-centralized-api-client)
   - [API Endpoints Reference](#api-endpoints-reference)
10. [Getting Started, Production Deployment & Vercel Readiness](#-getting-started-production-deployment--vercel-readiness)
11. [Automated Verification & Test Suite](#-automated-verification--test-suite)
12. [Creator & Contact](#-creator--contact)

---

## 🚀 Project Overview

**My Architecture & Geno AI** is a full-stack, enterprise-grade software architecture, modeling, and diagramming platform. It empowers engineering teams, tech leads, software architects, and CTOs to design, validate, stress-test, score, and export distributed architectures before writing code.

The platform provides three primary workflows backed by a deterministic Logical Architecture Engine and Geno AI reasoning:

1. **Workflow 1 — Geno AI Prompt Studio (`/geno-ai`)**: Autonomous natural language architecture synthesis with a ChatGPT-style prompt composer, instant keyboard submission (<kbd>Enter</kbd> to generate), and enterprise presets.
2. **Workflow 2 — 8-Step Wizard Configurator (`/create`)**: Guided architectural decision funnel covering project archetype, scale/throughput, architecture patterns, database sharding strategies, multi-cloud bindings, and priority trade-offs.
3. **Workflow 3 — Free Architect (Free Workspace `/free-workspace`)**: A completely free-form infinite canvas where users manually drag and drop components, microservices, databases, and custom boundaries with 4-side connection handles and protocol tags.

---

## 🎨 Three Core Design Workflows

| Dimension | Workflow 1: Geno AI Prompt (`/geno-ai`) | Workflow 2: Wizard Configurator (`/create`) | Workflow 3: Free Workspace (`/free-workspace`) |
|---|---|---|---|
| **Control** | Conversational AI synthesis + Copilot | Step-by-step guided parameters | User controls 100% of canvas |
| **Input** | Natural language prompt | 8-step structured selection | Visual drag & drop from 30+ components |
| **State Model** | Canonical `ArchitectureState` | Canonical `ArchitectureState` | `FreeWorkspaceDoc` in `localStorage` |
| **Validation** | Continuous deterministic rule check | Continuous deterministic rule check | Real-time connection engine & AI review drawer |
| **ADR & Scoring** | Full Automated ADRs & Radar score | Full Automated ADRs & Radar score | Deterministic qualitative status + Blast radius |
| **Target Audience** | Rapid blueprinting & prototyping | Systematic enterprise system design | Custom cloud diagrams & infrastructure mapping |

---

## 💻 Technology Stack

| Layer | Technologies |
|---|---|
| **Backend Framework** | Python 3.11+, FastAPI, Pydantic v2, Pydantic Settings, Uvicorn |
| **Engines & Mathematics** | NetworkX, PyPDF, Pillow, Custom Deterministic Rule, Mutation, Evidence, and Scoring Engines |
| **Testing** | Pytest, Pytest-Asyncio, FastAPI TestClient (**120 Unit & Integration Tests**) |
| **Frontend UI** | React 18 (TypeScript), Vite 5, ReactFlow 11, Framer Motion 13 |
| **Exports & Imaging** | Terraform HCL generator, Docker Compose YAML, `html-to-image` (2× High-DPI rasterization), `jspdf` (Landscape Vector Blueprints) |
| **Styling & Effects** | Tailwind CSS 3, Custom CSS Tokens, Glassmorphism, Cybernetic Animated Magnetic Cursor |
| **State Management** | Zustand 5 with local persistence and 30-snapshot Undo/Redo history stack |
| **Deployment** | Vercel (Frontend SPA with `vercel.json` rewrites), Docker / Uvicorn (Backend on `0.0.0.0`) |

---

## 📁 Project Structure & File Tree

```
c:/Uni/project/
├── vercel.json                              # Vercel SPA routing & build configuration
├── .env.example                             # Frontend environment template (VITE_API_BASE_URL)
├── package.json                             # Frontend scripts & dependencies
├── tsconfig.json                            # TypeScript configuration
├── vite.config.ts                           # Vite configuration
│
├── backend/
│   ├── run.py                               # Root launcher script for FastAPI / Uvicorn
│   ├── requirements.txt                     # Backend Python dependencies
│   ├── .env.example                         # Backend environment template (CORS & AI keys)
│   ├── app/
│   │   ├── main.py                          # FastAPI app, CORS middleware, /health, route mounting
│   │   ├── config/settings.py               # Pydantic Settings with dynamic CORS parsing
│   │   ├── domain/                          # Enums & Models (State, Components, Evidence, ADRs, Diff)
│   │   ├── knowledge/                       # Static JSON catalogs & compatibility rules
│   │   ├── engine/                          # Rule, scoring, mutation, validation & explanation engines
│   │   ├── ai/                              # Model router, providers, and prompt templates
│   │   ├── services/                        # Geno natural language orchestrator & document service
│   │   ├── schemas/                         # Pydantic request & response contracts
│   │   └── api/routes/                      # /api/v1/geno, /api/v1/free-workspace, /api/v1/architecture, /health
│   └── tests/                               # 120 comprehensive unit and integration tests
│
└── src/                                     # React TypeScript Frontend
    ├── App.tsx                              # Navigation routing & app shell
    ├── pages/
    │   ├── Landing/LandingPage.tsx          # Hero, animated feature cards, Author showcase
    │   ├── Tutorial/TutorialPage.tsx        # Interactive User Guide & Architecture Handbook
    │   ├── GenoAI/GenoAIPage.tsx            # ChatGPT-style Geno AI prompt studio
    │   ├── CreateArchitecture/              # 8-step wizard configurator
    │   ├── Architecture/ArchitecturePage.tsx # ReactFlow 2D workspace, tabbed inspector, modify drawer
    │   └── FreeWorkspace/FreeWorkspacePage.tsx # Free Workspace 3-column studio & canvas
    ├── components/
    │   ├── free-workspace/                  # Canvas, ComponentLibrary, Inspectors, Toolbar, Modals
    │   ├── architecture/                    # Generated workspace components & score radar
    │   ├── layout/                          # Navbar, Footer, AnimatedGrid, ThemeToggle
    │   └── ui/                              # Button, Toast, Modal, CustomCursor
    ├── store/                               # Zustand stores (freeWorkspaceStore, architectureStore, configStore)
    ├── utils/                               # Catalogs, Templates, Export utilities, Graph layout
    └── services/                            # Centralized API client (api.ts) & mock fallback (mockApi.ts)
```

---

## 📚 Interactive Tutorial & User Guide Handbook (`/tutorial`)

The **Interactive Tutorial** page (`/tutorial`) provides an end-to-end interactive manual for architects:
- **Top Reading Scroll Progress Bar**: Smooth glowing Framer Motion progress bar tracking reading position.
- **Sticky Quick-Jump Ribbon**: Instantly navigate between 8 chapters (*Three Workflows, Geno AI Studio, Visual Canvas, Quantified Scoring, Live Copilot, Production Exports, Shortcuts & Pro Tips, FAQ*).
- **Interactive Workflow Sandbox**: Live tabbed demonstration of how requirements convert into architecture nodes and protocol connections with sample prompt copy actions.
- **Keyboard Shortcuts Cheatsheet**: Quick visual table of canvas navigation hotkeys (<kbd>Space + Drag</kbd>, <kbd>Scroll / Pinch</kbd>, <kbd>Del</kbd>, <kbd>Enter ↵</kbd> to generate).
- **Interactive FAQ Accordion**: Expandable answers to common questions regarding multi-cloud deployment, scaling, compliance, and custom IaC exports.

---

## 🧠 Geno AI Architecture Studio (`/geno-ai`)

The **Geno AI Architecture Studio** features a modernized, ChatGPT-inspired user experience:
- **Integrated Inline Composer**: Clean, dark-mode text area with an embedded **Generate** button directly inside the bottom-right corner.
- **Keyboard Submission**: Full support for pressing <kbd>Enter ↵</kbd> to generate instantly, or <kbd>Shift + Enter</kbd> for multi-line requirement writing.
- **Minimalist Prompt Cards**: Replaced noisy emojis with clean typography and category tags across enterprise presets (Enterprise RAG Copilot, Sub-millisecond Crypto Exchange, Realtime Collaborative Canvas, Digital Banking, Logistics Engine).
- **Responsive Balanced Layout**: Expanded example prompts across a responsive 3-column grid for seamless one-click loading.

---

## 🎨 Free Workspace Architecture & Features

### Infinite Canvas & Reactive Interaction Model
- **Infinite Canvas**: Smooth pan, zoom (0.1× to 3.0×), and fit-to-screen (<kbd>F</kbd>).
- **Direct Zustand Reactive Synchronization**: Controlled ReactFlow data bindings utilizing `applyNodeChanges` and `applyEdgeChanges` directly within the Zustand store. Eliminates state drift, prevents node disappearing/reverting bugs, and guarantees 100% synchronization across dragging, template loading, and time-travel.
- **Smart Staggered Placement**: Automatically calculates optimal cascading offsets when components are added rapidly via click/keyboard shortcuts, preventing stacked elements.
- **Grid & Alignment**: Background dot grid, snap-to-grid toggle (<kbd>G</kbd>), multi-selection box, and automated alignment tools (Align Left, Center, Right, Top, Middle, Bottom, Distribute Horizontally, Distribute Vertically).
- **Local Persistence**: Workspaces auto-save locally to browser storage with multi-workspace support (New, Rename, Duplicate, Delete, Switch).

### Comprehensive Component & Shape Library
- **Clients**: Web Application, Mobile App, Desktop App, IoT / Edge Device, Admin Panel.
- **API & Network**: API Gateway, Load Balancer, Reverse Proxy, CDN / Edge Cache, DNS, WAF & DDoS Shield, Firewall, VPN, Subnet.
- **Compute**: Microservices, Modular Monolith, Async Background Worker, Serverless Functions, Kubernetes Pods, GraphQL Federation.
- **Databases & Cache**: PostgreSQL, MySQL, MongoDB, Redis / Dragonfly, DynamoDB, ClickHouse OLAP, Elasticsearch, Vector Databases, S3 Object Storage.
- **Messaging & Streaming**: Apache Kafka, RabbitMQ, Redpanda, NATS JetStream, AWS SQS.
- **AI & ML**: LLM Orchestrator, Autonomous AI Agent, Embedding Generator, LLM Model Router / Gateway.
- **Security & Identity**: Keycloak / OAuth2 Auth Provider, HashiCorp Vault / KMS.
- **Observability**: OpenTelemetry Collector, Prometheus & Grafana.
- **Cloud-Specific Services**: Dedicated AWS, Azure, and GCP service libraries.
- **Shapes & Boundaries**: 
  - **VPC & Subnet Boundaries**: Resizable containers with live dimension syncing and 4-side connection ports.
  - **Kubernetes Clusters**: Cluster containers with collapsible headers and internal pod grouping.
  - **Geometric Shapes**: Dedicated visual renderers for `cylinder` (Datastores), `cloud` (Cloud WAN), `rectangle` (Generic Blocks), and `diamond` (Decision Routers).
  - **Sticky Notes & Text Callouts**: Markdown commentary and editable typography callouts.

### Connector System & 4-Side Multi-Handles
- **Protocols Supported**: `HTTPS`, `REST`, `gRPC`, `WebSocket`, `SQL`, `Cache`, `Kafka`, `Event`, `Storage`, `Vector`, `Custom`.
- **Geometries**: Smooth Bezier, Straight Line, Step / Orthogonal, SmoothStep.
- **Visuals**: Animated particle flow, custom stroke colors, stroke width, dashed lines, and interactive protocol badge renderers.
- **4-Side Multi-Handles**: Unique directional IDs (`top`, `left`, `right`, `bottom`) on all components, shapes, and boundary containers enabling bidirectional and cross-boundary connections.

---

## 🛡️ Logical Architecture Engine (Deterministic Source of Truth)

The **Logical Architecture Engine** makes the entire product architecture-aware without compromising visual freedom. A user may freely design anything on the canvas, while the engine deterministically verifies whether components, connections, protocols, deployment boundaries, security boundaries, and architectural patterns make logical sense.

> **Zero Hallucination Principle**: Geno AI acts as an advisor, explainer, and recommendation system, but **Geno is NOT the authority** on whether a connection is logically valid. The graph + knowledge base + deterministic rule engines are the sole authority.

### Connection Compatibility Pipeline
When any connection is drawn or evaluated, it runs through the multi-stage deterministic pipeline:
1. **Context Resolution**: Resolves semantic metadata for source and target components (`layer`, `category`, `technology`, `cloudProvider`, `accepted_protocols`).
2. **Directionality & Role Check**: Blocks passive stateful datastores from initiating outbound connections to client applications (`SEC-REVERSE-DB-CLIENT-001`).
3. **Security Exposure Check**:
   - Blocks direct client-to-database connections (`SEC-CLIENT-DATA-001`), providing a visual recommended path and a 1-click Quick Fix (`INSERT_INTERMEDIARY: Backend Service`).
   - Blocks public internet ingress directly into database subnets (`SEC-INTERNET-DB-001`).
   - Warns on unshielded public client connections directly to raw message brokers (`SEC-INTERNET-BROKER-001`).
4. **Protocol Compatibility Check**:
   - Verifies SQL protocol connects exclusively to relational databases (`PostgreSQL`, `MySQL`, `Aurora`).
   - Blocks Kafka protocol connecting to relational datastores (`PROTO-KAFKA-MISMATCH`).
   - Blocks raw REST protocol directly to relational database storage engines without an API tier (`PROTO-REST-RELATIONAL-MISMATCH`).
5. **Cross-Cloud Dependency Check**: Flags cross-cloud managed dependencies (e.g. AWS EKS to Azure Blob) with latency and bandwidth warnings (`CLOUD-CROSS-DEPENDENCY-001`).
6. **Decision Synthesis**: Produces `ALLOW`, `ALLOW_WITH_WARNING`, or `BLOCK` with evidence, explanations, and 1-click remediation actions.

### Qualitative Architecture Status (Strictly Zero Numeric Scores)
- 🟢 **Architecturally Sound**: All connections, boundaries, and communication tiers adhere to logical rules.
- 🟡 **Warnings**: Non-fatal considerations (SPOFs, cross-cloud latency, minor protocol warnings).
- 🔴 **High Risk**: Severe architectural exposure (circular dependency deadlocks, public broker exposure).
- 🚫 **Blocked**: Architecturally impossible or critical security violations (direct client to database access).
- ⚪ **Insufficient Information**: Fewer than 2 components on canvas.

---

## 🏛️ Backend & Geno AI Engine Architecture

### Production-Ready Centralized API Client
All frontend requests flow through [`src/services/api.ts`](file:///c:/Uni/project/src/services/api.ts), adhering strictly to environment configurations:
- **Base URL Mechanism**: `const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';`
- **Error Transparency**: When `VITE_MOCK_API=false`, API errors are surfaced cleanly to the user without masking backend failures or referencing hardcoded development URLs.
- **Fallback Mode**: In local development (`VITE_MOCK_API=true`), the system can run standalone using client-side generators in `mockApi.ts`.

### API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Minimal service health status check (`{"status": "ok"}`) |
| `GET` | `/api/v1/health` | Comprehensive health check with timestamp & version |
| `POST` | `/api/v1/geno/generate` | Synthesizes canonical architecture from natural language prompt |
| `POST` | `/api/v1/geno/chat` | Conversational architecture modification ("Make it cheaper", "Migrate to GCP") |
| `POST` | `/api/v1/geno/optimize` | Targeted optimizer (Cost, Scalability, Performance, Simplicity) |
| `POST` | `/api/v1/geno/migrate` | Cloud migration (AWS <-> Azure <-> GCP) with diff and steps |
| `POST` | `/api/v1/geno/analyze-document` | Multimodal parser for PDF, PNG, JPEG, SVG, JSON diagrams |
| `POST` | `/api/v1/architecture/generate` | 8-step visual configurator generation |
| `POST` | `/api/v1/architecture/regenerate`| Re-synthesizes graph with live visual and structural diff |
| `POST` | `/api/v1/architecture/validate` | SPOF and conflict diagnostic validator |
| `POST` | `/api/v1/architecture/diff` | Structural and visual diff between two architecture graphs |
| `POST` | `/api/v1/free-workspace/analyze` | Grounded review of free-form diagrams (SPOFs, bottlenecks) |
| `POST` | `/api/v1/free-workspace/convert` | Converts free diagram to canonical ArchitectureState |
| `POST` | `/api/v1/free-workspace/validate-connection` | Validates single connection compatibility deterministically |
| `POST` | `/api/v1/free-workspace/validate-graph` | Performs complete deterministic logical graph validation |
| `POST` | `/api/v1/free-workspace/simulate-failure` | Simulates component outage blast radius |
| `POST` | `/api/v1/free-workspace/simulate-scale` | Simulates 10x traffic bottlenecks across topology |
| `GET` | `/api/v1/technologies` | Lists supported technologies and capabilities |
| `GET` | `/api/v1/clouds` | Lists cloud providers and managed services |

---

## 🛠️ Getting Started, Production Deployment & Vercel Readiness

### 1. Local Development Setup

```bash
# 1. Install dependencies
npm install
cd backend && pip install -r requirements.txt && cd ..

# 2. Run local development servers
npm run dev        # Frontend on http://localhost:5173
npm run backend    # Backend on http://localhost:8000
```

### 2. Vercel & Production Environment Variables

#### Frontend (Vercel):
```env
VITE_API_BASE_URL=https://your-production-backend-domain.com
VITE_MOCK_API=false
```

#### Backend (Hosting / Server):
```env
FRONTEND_URL=https://my-architecture.vercel.app
CORS_ORIGINS="http://localhost:5173,http://localhost:3000,https://my-architecture.vercel.app"
APP_ENV=production
DEBUG=false
```

---

## 🧪 Automated Verification & Test Suite

```bash
# Run backend pytest suite (120 Unit & Integration Tests)
pytest backend/tests/ -v

# Run frontend typecheck
npm run typecheck

# Build frontend production bundle
npm run build
```

- **Backend Pytest**: **120 / 120 passed** with **100% success rate**.
- **Frontend Typecheck**: Passed with **0 errors**.
- **Frontend Production Build**: Compiled cleanly to `dist/` with **0 errors**.

---

## 👨‍💻 Creator & Contact

- **Author & Architect**: **Mahmoud Galal**
- **Email**: [`modegalalmn1234@gmail.com`](mailto:modegalalmn1234@gmail.com)
- **LinkedIn**: [https://www.linkedin.com/in/mahmoud-galal-bb6983321](https://www.linkedin.com/in/mahmoud-galal-bb6983321?utm_source=share_via&utm_content=profile&utm_medium=member_android)

