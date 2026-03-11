# AI Employee Platform MVP

A monorepo for the digital employee subscription platform:

- `apps/web`: Next.js app (employee market, hire flow, task logs)
- `apps/api`: NestJS API (auth, employee, company, task, billing, workflow)
- `packages/shared`: shared domain types
- `packages/agent-runtime`: multi-agent orchestration and LLM gateway abstractions

## Architecture Summary

- Frontend: Next.js App Router + TypeScript + Tailwind
- Backend: NestJS + Prisma + PostgreSQL + BullMQ + Redis
- Agent Runtime: deterministic workflow graph with serial/parallel steps, retry and human checkpoint
- Billing: trial + monthly plans, extensible for upgrade packs

## Quick Start

1. Initialize git (first time only):

```bash
git init -b main
git config --local pull.rebase false
```

2. Start infra:

```bash
docker compose up -d
```

If Docker is unavailable, run local PostgreSQL (port `5432`) and Redis (port `6379`) manually.

3. Install deps:

```bash
npm install
```

4. Configure env:

```bash
cp .env.example .env
cp .env apps/api/.env
```

5. Generate Prisma client and migrate:

```bash
npm --workspace @ai-company/api run prisma:generate
npm --workspace @ai-company/api run prisma:migrate
npm --workspace @ai-company/api run prisma:seed
```

6. Run apps:

```bash
npm run dev
```

## Single Employee Closed Loop (Smoke)

Run the end-to-end MVP flow:

```bash
./scripts/smoke-single-employee.sh
```

See acceptance details in `docs/mvp-acceptance.md`.

## Core API Endpoints

- `POST /auth/invite/accept`
- `GET /employees`
- `GET /employees/:id`
- `POST /companies`
- `POST /companies/:id/hire`
- `POST /tasks`
- `GET /tasks/:id`
- `POST /tasks/:id/approve`
- `POST /subscriptions/checkout`
- `POST /webhooks/payment`

## Acceptance Scope (MVP)

- Invite-only onboarding
- 3 digital employees for marketing growth lane
- Hire flow and roster
- Task execution with execution trace and approval checkpoint
- Trial + Pro subscription
- Usage metering and cost trace skeleton
