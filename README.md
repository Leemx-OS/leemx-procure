# Procure · LEEMX Studio

**A full-stack purchase request, approval and department budget management application.** Independent portfolio demonstration, not commissioned client work. All accounts and business records are fictional.

## Problem

Small teams often coordinate purchases through scattered emails, spreadsheets and chat messages. Procure models a controlled workflow: employees submit a purchase request, departmental managers verify the business need, and finance checks the available budget before final approval. Each action creates a history record. No actual purchases or payments are made.

## Features

- Employee, manager and finance roles with server-enforced record visibility and action permissions.
- Two-stage approval workflow, rejection with a required explanation, and requester cancellation of pending items.
- Department budgets and transaction-protected final approval; monetary values use integer cents.
- Search, status filters, request detail dialogs and activity history.
- Persistent SQLite storage and a responsive browser interface; no external services or runtime dependencies.
- Password hashing with scrypt, randomly generated session tokens stored as hashes, HttpOnly SameSite cookies, parameterized SQL, JSON validation, origin checks and security headers.

## Run locally

Requirements: Node.js 22.13+ (the built-in SQLite module may emit an experimental-feature warning).

```bash
npm test
npm start
```

Open **http://127.0.0.1:8790**. Use the role selector on the login page, or enter one of these fictional accounts. All use `DemoOnly2026!`.

| Account | Role | Department |
| --- | --- | --- |
| employee@demo.local | Employee | Operations |
| manager@demo.local | Manager | Operations |
| finance@demo.local | Finance | Finance |
| design@demo.local | Employee | Design |
| design-manager@demo.local | Manager | Design |

Try submitting a request as an employee, signing in as the relevant department manager to send it to finance, and signing in as finance to approve it. To reset the demo, stop the server and delete its generated `data/` directory. `PORT` and `DATA_DIR` are optional environment variables.

## Architecture

```text
Browser (HTML / CSS / JavaScript)
          ↓ JSON over HTTP, same origin
Node HTTP API (src/server.js)
          ↓ role checks + validation + transactions
Domain/store (src/domain.js)
          ↓ parameterized SQL
SQLite (users, departments, requests, events, sessions)
```

| API | Purpose |
| --- | --- |
| POST /api/login | Authenticate and issue a session |
| POST /api/logout | Revoke session |
| GET /api/dashboard | Scoped requests and department budgets |
| POST /api/requests | Submit employee request |
| GET /api/requests/:id | Scoped request detail and audit history |
| POST /api/requests/:id/action | Review, approve, reject or cancel |

`submitted → manager_reviewed → approved` is the normal workflow. Rejection and cancellation are terminal. Only finance can commit spending, and the budget check and audit insertion happen in the same database transaction as the status update.

## Verification

Run `npm test` for automated domain and HTTP integration tests. GitHub Actions configuration is included. Tests cover role isolation, authentication and logout, valid and invalid inputs, state transitions, audit history and over-budget approval rejection.

## Deployment boundaries

This is a **local evaluation prototype**, bound to loopback, with intentionally public demo passwords and fictional data. Do not expose it on the internet or use it for real company records. Production deployment requires real identity provisioning, password and brute-force protections, TLS and secure cookies, stronger authorization review, database backup/retention policies, audit immutability requirements, monitoring, multi-tenant design if needed, and further accessibility, security and load testing. No integrations, notifications, payments, or real purchase-order issuance are implemented. The project is a portfolio demonstration, not production-ready procurement software.

## Hosted portfolio sandbox

Vercel builds a separate browser interface with `node scripts/build-hosted.js`. Visitors select fictional roles rather than authenticate. Each tab holds at most 20 actions in session storage. The API reconstructs an isolated in-memory SQLite database from the sample dataset and supplied actions, applies the original server-side validation and role rules, and discards the database after each call. No shared user database, real identity verification, durable records, or tamper-proof audit trail is provided. Audit timestamps are reconstructed on replay. Use only fictional input. This sandbox is not a production deployment; the local authenticated application is unchanged. Reset clears the tab's history. Serverless platform request limits and logging may apply.
