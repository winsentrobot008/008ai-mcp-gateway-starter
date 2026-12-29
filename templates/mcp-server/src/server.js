import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export const APP_NAME = "APP_NAME";
export const DEFAULT_API_URL = "https://your-app.example.com";
export const SERVER_VERSION = "0.1.0";

export function resolveConfig(env = process.env) {
  const apiKey = String(env.APP_API_KEY || "").trim();
  if (!apiKey) {
    throw new Error("APP_API_KEY is required (set it to the static token expected by your API).");
  }
  const rawUrl = String(env.APP_API_URL || DEFAULT_API_URL).trim();
  if (!/^https?:\/\//i.test(rawUrl)) {
    throw new Error("APP_API_URL must start with http:// or https://");
  }
  return { apiKey, apiUrl: rawUrl.replace(/\/+$/, "") };
}

function jsonResult(payload, isError = false) {
  const result = {
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }]
  };
  if (isError) {
    result.isError = true;
  }
  return result;
}

export function createAppServer({ apiKey, apiUrl, fetchImpl = fetch }) {
  if (!apiKey) {
    throw new Error("apiKey is required");
  }
  if (!apiUrl) {
    throw new Error("apiUrl is required");
  }
  const base = String(apiUrl).replace(/\/+$/, "");

  const server = new McpServer(
    { name: "app-mcp-starter", version: SERVER_VERSION },
    { instructions: `Starter server for ${APP_NAME}. Use ping to verify the static bearer token reaches your API, and mock_job to test tool wiring.` }
  );

  server.registerTool(
    "ping",
    {
      title: `Ping ${APP_NAME}`,
      description: "Send GET /health to the API with the configured static bearer token.",
      inputSchema: {}
    },
    async () => {
      let response;
      try {
        response = await fetchImpl(`${base}/health`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            Accept: "application/json"
          }
        });
      } catch (error) {
        return jsonResult(
          {
            ok: false,
            status: 0,
            code: "NETWORK_ERROR",
            message: `Could not reach ${base}/health: ${error && error.message ? error.message : String(error)}`
          },
          true
        );
      }
      return jsonResult({ ok: response.ok, status: response.status });
    }
  );

  server.registerTool(
    "mock_job",
    {
      title: `Mock ${APP_NAME} job`,
      description: "Return a canned job object without calling the network.",
      inputSchema: {
        input: z.string().min(1).describe("Example job input.")
      }
    },
    async ({ input }) => {
      return jsonResult({
        ok: true,
        job_id: "mock-job-1",
        status: "accepted",
        echo: input
      });
    }
  );

  return server;
}
