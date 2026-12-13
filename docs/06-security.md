# 06 - Security

What's already in place and what you should still do before a real production release.

## Done

| Area               | What we did                                                                 |
| ------------------ | --------------------------------------------------------------------------- |
| SQL injection      | Only parameterised queries (`.input()`), never string building              |
| Input validation   | Server validates type, length, email and phone format on every POST. Body limit 10kb |
| XSS                | React escapes output by default, we never use `dangerouslySetInnerHTML`     |
| Security headers   | `helmet` (nosniff, frame protection, etc.), `x-powered-by` removed          |
| CORS               | Only the origin in `CORS_ORIGIN`, only GET and POST                         |
| Abuse protection   | Rate limit 100 req/min per IP                                               |
| Error leakage      | Unknown errors return a shared generic 500 JSON, details only in server logs |
| Error consistency  | `response.js` and `errorHandler.js` provide standard JSON for 400/404/409/413/429/500 |
| Secrets            | Only in `.env.dev` / `.env.*` (git-ignored), `.env.dev` has placeholders               |
| Fail fast          | Server refuses to start if DB config is missing                             |
| DB connection      | Encrypted by default (`DB_ENCRYPT=true`)                                    |
| Data integrity     | Unique constraints in DB handle race conditions                             |
| Dependencies       | Exact versions pinned in package.json (lock files committed)                |

## Still to do for production

- **Authentication / authorization** (out of scope for the assignment). Right now anyone who can reach the API can add data.
- **HTTPS** at the load balancer / reverse proxy, and set `trust proxy` in Express so rate limiting sees the real client IP.
- Use a **least-privilege SQL login** (only `SELECT, INSERT` on the two tables), not `sa`.
- Keep secrets in a secret manager (AWS Secrets Manager, Azure Key Vault) instead of a `.env` file.
- A Content-Security-Policy on the site that serves the built frontend.
- Run `npm audit` in CI.
- Pagination on the lists (limits how much one request can pull).
