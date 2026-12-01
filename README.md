# Inclusor Planner

AI-powered financial planning for real-life financial needs.

Inclusor Planner is a financial planning application built to help people and families turn complex, long-term financial situations into clear and personalized plans.

The project was created with a particular focus on families affected by disability, whose financial planning can involve additional and often overlooked considerations such as care, accessibility, education, future independence, and long-term expenses.

## Why I built this

Financial planning is often presented as if everyone starts from the same place.

They don't.

Families have different incomes, expenses, responsibilities, goals, constraints, and future needs. Disability can add another layer of complexity to decisions that already require long-term planning.

I built Inclusor Planner to explore how software and AI can make this process more personalized and accessible.

The project was informed by direct conversations with 40+ Brazilian families and people with disabilities, alongside research into more than 100 scientific studies and other sources.

## What it does

Inclusor Planner uses AI to help users:

- understand their financial situation;
- organize financial goals;
- think through long-term financial needs;
- create personalized financial plans;
- account for individual circumstances rather than relying only on generic financial advice;
- translate complex financial concepts into clearer, more accessible explanations.

The application is designed around the user's context rather than assuming that a single financial strategy works for everyone.

## Product approach

One of the main challenges behind the project is translating an inherently personal problem into a software system.

The planner needs to account for:

**User context → financial situation → goals → constraints → recommendations → long-term planning**

Rather than treating financial planning as a static checklist, the project explores how AI can help interpret individual circumstances and generate useful, understandable planning guidance.

## Research-driven development

The product was developed through an iterative research process combining:

- 100+ scientific studies;
- interviews and conversations with 40+ Brazilian families and people with disabilities;
- analysis of financial-planning needs;
- product experimentation and user feedback.

The goal was not simply to build an AI interface, but to understand which information and decisions actually matter to the people using it.

## Impact

Inclusor Planner is part of the broader Inclusor AI initiative.

Across its products, Inclusor has reached 9,000+ users and generated 100,000+ interactions.

The Planner is currently available as a mobile application.

## Technical overview

### Stack

- **Frontend:** React 18, Vite, React Router, Tailwind CSS, shadcn/ui (Radix), TanStack Query, Recharts, Framer Motion
- **Data:** a small document store (`src/api/local`) persisted in the browser's localStorage, with one JSON Schema per collection in `src/api/schemas`
- **Auth:** local e-mail/password accounts (salted SHA-256), stored on the device
- **AI:** Anthropic Messages API, called through a tiny proxy in `server/aiProxy.js` that keeps the API key on the server side
- **Exports:** jsPDF, html2canvas and docx for reports

### Architecture

```text
React pages
   │  backend.entities / backend.auth / backend.integrations
   ▼
src/api/client.js ── src/api/local/        data store, auth, AI helpers
   │
   ▼
Vite dev / preview server
   └── POST /api/ai/messages  →  server/aiProxy.js  →  Anthropic API
```

```text
src/
├── api/
│   ├── client.js        the app's data layer (single entry point)
│   ├── local/           store, entities, auth, AI helpers
│   ├── schemas/         one JSON Schema per collection
├── components/
├── lib/
└── pages/
server/
└── aiProxy.js           AI proxy mounted on the Vite dev/preview server
```

## Running locally

Requirements: Node.js 18+ and an Anthropic API key (only needed for the AI features).

```bash
npm install
cp .env.example .env.local      # then add ANTHROPIC_API_KEY
npm run dev                     # http://localhost:5173
```

Other scripts:

```bash
npm run build      # production build in dist/
npm run preview    # serves the build, AI proxy included
npm run lint
```

### Notes on this edition

- Accounts and data are saved in the browser you use, so each browser starts empty. Clearing site data resets the app.
- No e-mails are sent: sign-up logs you in right away, and password recovery is not available.
- Google sign-in is not included; use e-mail and password.

