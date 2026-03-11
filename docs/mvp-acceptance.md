# MVP Acceptance: Platform Skeleton + Single Employee Loop

## Preconditions

- PostgreSQL and Redis running via `docker compose up -d`
- API started via `npm run dev:api`
- Web started via `npm run dev:web`
- Prisma initialized:

```bash
npm --workspace @ai-company/api run prisma:generate
npm --workspace @ai-company/api run prisma:migrate
npm --workspace @ai-company/api run prisma:seed
```

## End-to-End Smoke Test

```bash
./scripts/smoke-single-employee.sh
```

Expected:

- Invite accepted with `user.id`
- Company created with trial subscription
- Employee hired successfully
- Task created and ends in `SUCCEEDED` or `WAITING_APPROVAL`
- `GET /tasks/:id` returns execution traces and output (or approval gate trace)

## Manual Approval Path

If task status is `WAITING_APPROVAL`:

```bash
curl -X POST http://localhost:3001/tasks/<TASK_ID>/approve
```

Expected:

- Task transitions to `SUCCEEDED`
- New execution traces appended
- Result payload returned
