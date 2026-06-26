# TaskFlow API

A production-style REST API for managing projects and tasks, built with
TypeScript, Express 5, and Node's built-in SQLite module. JWT auth,
Zod validation, rate limiting, structured logging, OpenAPI docs, and a full
test suite (37 tests, unit + integration) included.

## Why this exists

A portfolio piece demonstrating backend fundamentals: clean layering
(routes → controllers → services → repositories), input validation,
authorization (not just authentication), centralized error handling, and
tests that actually exercise the HTTP layer rather than just mocking
everything away.

## Stack

- **Express 5** + **TypeScript** (strict mode)
- **node:sqlite** — Node 22+'s built-in SQLite module. No native bindings to
  install, no `node-gyp`, works the same on every machine.
- **Zod** for request validation
- **JWT** (jsonwebtoken) + **bcryptjs** for auth
- **Vitest** + **Supertest** for testing
- **Swagger UI** for interactive API docs

## Getting started

Requires **Node 22.5+** (for `node:sqlite`).

```bash
npm install
cp .env.example .env
npm run dev
```

The server starts on `http://localhost:3000`. Interactive API docs are at
`http://localhost:3000/docs`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Run with hot reload (tsx watch) |
| `npm run build` | Compile to `dist/` |
| `npm start` | Run the compiled build |
| `npm test` | Run the full test suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run lint` | Lint with ESLint |
| `npm run format` | Format with Prettier |

## API overview

All `/api/projects` and `/api/tasks` routes require `Authorization: Bearer <token>`.

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/projects                      ?search=&page=&pageSize=
POST   /api/projects
GET    /api/projects/:id
PATCH  /api/projects/:id
DELETE /api/projects/:id

GET    /api/projects/:projectId/tasks     ?status=&priority=&page=&pageSize=
POST   /api/projects/:projectId/tasks

GET    /api/tasks/:id
PATCH  /api/tasks/:id
DELETE /api/tasks/:id
```

Full request/response schemas are in `openapi.yaml`, rendered at `/docs`.

### Example: register → create a project → add a task

```bash
TOKEN=$(curl -s -X POST localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"password123","name":"You"}' | jq -r .token)

PROJECT_ID=$(curl -s -X POST localhost:3000/api/projects \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Launch website"}' | jq -r .id)

curl -X POST localhost:3000/api/projects/$PROJECT_ID/tasks \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Write copy","priority":"high"}'
```

## Architecture

```
src/
  app.ts              Express app assembly (middleware, routes, docs)
  server.ts            Entry point — starts the HTTP server
  config/env.ts         Validated environment config (zod)
  db/
    database.ts         node:sqlite connection + migration runner
    migrations/          Plain SQL migration files
  middleware/
    auth.ts              JWT bearer-token guard
    validate.ts          Zod request validation
    errorHandler.ts       Central error → JSON response mapping
    rateLimiter.ts        Global + auth-specific rate limits
  modules/
    auth/                 register/login/me
    users/                 user repository
    projects/              CRUD + pagination/search, ownership checks
    tasks/                  CRUD + pagination/filtering, nested under projects
  utils/
    ApiError.ts            Typed HTTP errors
    jwt.ts / password.ts    Auth primitives
    asyncHandler.ts          Forwards rejected promises to error middleware
    logger.ts                pino logger
tests/
  unit/                Pure logic: password hashing, JWT, ownership rules
  integration/          Full HTTP request/response cycles via supertest
```

Each resource follows the same shape: **routes** wire HTTP verbs to
**controllers**, controllers extract/validate input and call a **service**,
services hold business rules (like "you can only touch your own projects")
and call a **repository**, and repositories are the only layer that talks
SQL. Swapping SQLite for Postgres later would mean rewriting the
repositories only — nothing above that layer changes.

## Authorization model

Every project belongs to exactly one user (`owner_id`). Every task belongs
to exactly one project. Services check ownership before any read/write —
a 403 if you don't own it, a 404 if it doesn't exist at all. This is
covered explicitly in the test suite (see `tests/integration/projects.test.ts`
and `tests/unit/project.service.test.ts`).

## Testing

```bash
npm test
```

37 tests across 6 files: unit tests for password hashing, JWT, and
ownership rules; integration tests that spin up the real Express app and
hit it with `supertest`, using a fresh in-memory SQLite database for every
single test (see `tests/setup.ts`) so tests never leak state into each
other or depend on run order.

## Docker

```bash
docker build -t taskflow-api .
docker run -p 3000:3000 -e JWT_SECRET=some-long-random-string taskflow-api
```

## Notes on `node:sqlite`

It's still flagged experimental by Node itself (you'll see a console
warning on startup) but is fully synchronous and dependency-free, which
sidesteps the native-binary install headaches of `better-sqlite3` or
`sqlite3` entirely. Swap in `pg` + a real Postgres instance for production
use — the repository layer is the only place that would need to change.
