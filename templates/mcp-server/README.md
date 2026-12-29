# Starter MCP server

Minimal MCP server shell for `APP_NAME`.

## What it does

- `ping` calls `GET /health` on your API with the static bearer token from `APP_API_KEY`.
- `mock_job` returns a canned response and never touches the network.
- Works with the official `@modelcontextprotocol/sdk` and `zod`.

## Quick start

```powershell
npm install --no-fund
npm test
$env:APP_API_KEY = "your-static-token"
$env:APP_API_URL = "https://your-app.example.com"
npm start
```

`APP_API_KEY` is required. `APP_API_URL` must start with `http://` or `https://` and defaults to `https://your-app.example.com`.

## Customize

Edit `APP_NAME`, `DEFAULT_API_URL` and the tool arguments in `src/server.js`, then adjust the examples in this file and the placeholders in `package.json`.

## Where this goes next

This shell authenticates with a single static token and exposes mock tools only. A production setup with per-user keys, a balance guard, job polling and readable job reports is available in the Pro edition; see the repository README.
