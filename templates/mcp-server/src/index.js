#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createAppServer, resolveConfig } from "./server.js";

async function main() {
  let config;
  try {
    config = resolveConfig(process.env);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }
  const server = createAppServer(config);
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  process.stderr.write(`app-mcp-starter failed: ${error && error.message ? error.message : String(error)}\n`);
  process.exit(1);
});
