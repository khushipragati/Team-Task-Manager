# Team Task Manager (Full-Stack)

A full-stack web platform for structured human evaluation of language model responses — built to support **RLHF (Reinforcement Learning from Human Feedback)**, **SFT data collection**, and **model evaluation pipelines**.

---

## Overview

EvalLab lets human annotators rate multiple model responses to the same prompt across four quality dimensions — accuracy, relevance, coherence, and safety — and select the preferred response. This kind of structured preference data is the backbone of RLHF pipelines used in post-training workflows for LLMs.

The platform is role-aware (annotators vs reviewers), prevents duplicate evaluations, tracks aggregate scores, and supports JSON export of the full evaluation dataset.

---

## Features

- **Prompt Management** — Create prompts with 2–5 model responses, each tagged with a model name and timestamp
- **Structured Evaluation** — Rate each response on accuracy, relevance, coherence, and safety (1–5 scale); select the best response
- **Annotation Workflow** — Each evaluator submits once per prompt; evaluator ID is tracked; full schema is consistent
- **Dashboard** — Total prompts, total evaluations, per-dimension average scores, and a recent activity feed
- **Authentication** — JWT-based register/login with `annotator` and `reviewer` roles
- **Export (reviewers only)** — Download all evaluations as a structured JSON file
- **Validation** — All ratings must be complete before submission; clear error messages surface missing fields

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Tailwind CSS, Axios |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth | JWT + bcrypt |

---

## Project Structure

```
llm-eval-platform/
├── server/
│   ├── config/         # MongoDB connection
│   ├── controllers/    # Route handlers (auth, prompts, evaluations)
│   ├── middleware/      # JWT protect + role guard
│   ├── models/         # Mongoose schemas (User, Prompt, Evaluation)
│   ├── routes/         # Express routers
│   └── index.js        # Entry point
│
└── client/
    └── src/
        ├── components/  # Navbar, RatingInput, StatCard, ProtectedRoute
        ├── context/     # AuthContext (JWT state management)
        ├── pages/       # Dashboard, EvaluatePage, EvaluateDetailPage, AddPromptPage, AuthPage
        └── services/    # Axios instance with interceptors
```

---

## Setup Instructions

### Prerequisites

- Node.js v18+
- MongoDB running locally (or a MongoDB Atlas connection string)

### 1. Clone and configure

```bash
git clone <repo-url>
cd llm-eval-platform
```

### 2. Backend setup

```bash
cd server
cp .env.example .env
# Edit .env: set MONGO_URI and JWT_SECRET
npm install
npm run dev
```

The server starts on `http://localhost:5000`

### 3. Frontend setup

```bash
cd client
cp .env.example .env
# VITE_API_URL defaults to http://localhost:5000/api
npm install
npm run dev
```

The client starts on `http://localhost:5173`

---

## API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create a new user account |
| POST | `/api/auth/login` | Log in and receive JWT |
| GET | `/api/auth/me` | Get current user (auth required) |

### Prompts
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/prompts` | Create a prompt with responses |
| GET | `/api/prompts` | List all prompts |
| GET | `/api/prompts/:id` | Get a single prompt |

### Evaluations
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/evaluations` | Submit an evaluation |
| GET | `/api/evaluations/prompt/:promptId` | Get evaluations for a prompt |
| GET | `/api/evaluations/stats` | Dashboard aggregate stats |
| GET | `/api/evaluations/export` | Export all evaluations as JSON (**reviewer only**) |

---

## Database Schema

### Prompt
```js
{
  text: String,
  responses: [{ content, modelName, createdAt }],  // min 2 required
  tags: [String],
  createdBy: ObjectId (ref: User)
}
```

### Evaluation
```js
{
  promptId: ObjectId,
  evaluatorId: ObjectId,
  ratings: [{ responseIndex, accuracy, relevance, coherence, safety }],
  bestResponseIndex: Number,
  feedback: String
}
// unique index on (promptId + evaluatorId) — one eval per user per prompt
```

### User
```js
{
  name, email, password (hashed), role: "annotator" | "reviewer"
}
```

---

## Why This Matters for AI Workflows

Human preference data is what separates base models from instruction-following assistants. RLHF requires:

1. **Diverse prompts** covering the capability space you want to improve
2. **Multiple candidate responses** from different model versions or decoding strategies
3. **Structured human ratings** across multiple quality dimensions
4. **Preference labels** (which response is better) to train a reward model
5. **Evaluator tracking** to detect bias or inconsistency across annotators

EvalLab handles all of this in a clean, auditable web interface. The export format is ready to be ingested by a reward model training pipeline.

---
