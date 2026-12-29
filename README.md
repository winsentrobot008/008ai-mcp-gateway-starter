# Turn Your Existing SaaS Into a Paid MCP Server

> 中文一句话：这是一个最小的开源 MCP Server 骨架，帮你把现有 SaaS 以工具的形式接到 Claude Code / Codex 等 AI 客户端；完整的收费闭环（密钥管理、余额扣减、欠费引导、报告摘要、双语管理界面）在 Pro 版。

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

[![GitHub stars](https://img.shields.io/github/stars/winsentrobot008/008ai-mcp-gateway-starter?style=social)](https://github.com/winsentrobot008/008ai-mcp-gateway-starter)
[![Starter status](https://img.shields.io/badge/starter-skeleton-blue.svg)](#what-this-starter-can-and-cannot-do)

MCP (Model Context Protocol) gives Claude Code, Claude Desktop, Cursor and Codex a standard way to call your product's tools. What MCP does not give you is a way to get paid for those calls.

## The gap: MCP has no payment layer

If you already run a SaaS and want AI clients to use it and pay for it, the tool definition is the easy part. The hard part is everything around it:

- per-user API keys that are stored safely, shown once, listed by prefix and revoked instantly
- checking the caller's balance before any work starts, and refusing the call when the balance is empty
- deducting exactly once per accepted job even when the client retries the request
- sending the AI client a clear top-up link and guidance when the balance runs out
- an async job flow: accept, poll, then return a compact report the model can read
- a self-contained place where users can create, copy and revoke their keys, in their own language

This repository is the free starter skeleton. It shows the MCP wiring and the smallest possible authenticated API route. It deliberately does not implement the paid loop above.

## What this starter can and cannot do

| Capability | Starter (this repo) | Pro edition (separate, paid) |
| --- | --- | --- |
| MCP server shell on the official SDK + zod | Yes: `ping` and `mock_job` mock tools | Yes, plus real job submission and job report tools |
| Authenticated API route skeleton | Yes: one static bearer token, returns 401 on missing/wrong token | Yes, plus per-user key auth and the full async job contract |
| Key lifecycle (hashed at rest, one-time reveal, prefix listing, revoke) | No | Yes |
| Balance check, atomic deduction, replay-safe retries | No | Yes, including an empty-balance guard with top-up URL and guidance |
| Readable report digest for AI clients | No | Yes: JSON to Markdown digest with metrics, highlights and links |
| Bilingual key management web UI (English / 简体中文) | No | Yes, zero external assets, keyboard accessible |
| Demo host and end-to-end verification script | No | Yes: single-file FastAPI demo host and 44-assertion E2E script |
| Installation playbook for AI coding assistants | No | Yes: staged playbook |

The starter cannot store keys, enforce a balance, run real jobs or produce reports. It is a starting point to verify your MCP connection, not a finished product.

## What the Pro edition adds

The Pro edition turns the skeleton into the complete paid loop, packaged as a 19-file brick that plugs into your existing app:

- **Key lifecycle backed by your database.** Keys are stored hashed rather than in plain text, the full key is shown exactly once at creation, the list only ever shows a short prefix, and revocation takes effect immediately.
- **Balance enforcement.** One deduction per accepted job, retry-safe so a repeated request never deducts twice, and a hard stop with a top-up URL plus readable guidance when the balance is empty (no deduction, no job created).
- **Async job flow.** Submit, poll until completed, then receive structured data and a readable Markdown digest with metrics, highlights and links, plus a reachable report URL.
- **Bilingual key management UI.** English and 简体中文 out of the box, no CDN, no external dependencies, native focus styles and proper aria labels.
- **Working reference implementation.** A single-file FastAPI demo host with SQLite, plus an end-to-end script that exercises the whole flow.
- **AI-assistant installation playbook.** A staged playbook that lets Claude Code or Codex adapt the brick to your existing backend and your own balance column name.

### Verified so far

- End-to-end check on the bundled demo host: **44/44 assertions pass** (auth failures, one-time key reveal, 202 and deduction, idempotent replay, validation errors, completed digest, empty-balance guard, cross-account isolation, revocation).
- The installation playbook was cross-checked on a second host whose table, column and route names are all different: **E2E 44/44 again**, and **11 pitfalls** found during that pass were folded back into the playbook.
- The bilingual key management UI was exercised in a real headless Edge browser: **9/9 checks pass** (signed-out state, one-time reveal, prefix-only list, dismiss and reload, revoke, language toggle).

### Honest limits

- No payment provider is included. The brick stops at the top-up URL; checkout is handled through Gumroad in your own account.
- You need an existing backend with users and a balance field. The brick wires into your tables and hooks; it does not create a billing system for you.
- SQLite is the verified database path. PostgreSQL support is a placeholder conversion only and has not been tested against a live server.
- The MCP server subpackage is a Node.js package and works against any HTTP API; the backend templates and demo host are Python / FastAPI.
- The end-to-end check verifies the gateway contract, not your real job executor's output quality.

## Quick start

Requirements: Node.js 18 or newer.

```powershell
cd templates\mcp-server
npm install --no-fund
npm test
```

Run the starter server against your API:

```powershell
$env:APP_API_KEY = "your-static-token"
$env:APP_API_URL = "https://your-app.example.com"
npm start
```

Backend skeleton: set `APP_STATIC_TOKEN` to a long random value, then include `build_static_router()` from `templates/backend/api_v1_router.py` in your FastAPI app. It exposes `POST /api/v1/agent/jobs` and checks the static bearer token.

The MCP starter exports:

- `ping` - calls `GET /health` on your API with the static bearer token.
- `mock_job` - returns a canned response and never touches the network.

## Links

- 008ai.online product page: https://trial.008ai.online/
- TrialLens live example: https://trial.008ai.online/

## License

MIT. See [LICENSE](LICENSE).
