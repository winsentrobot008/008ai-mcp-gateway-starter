import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { DEFAULT_API_URL, createAppServer, resolveConfig } from "../src/server.js";

function parseResult(result) {
  const text = result && result.content && result.content[0] ? result.content[0].text : "";
  return JSON.parse(text);
}

async function withClient(options, fn) {
  const server = createAppServer(options);
  const client = new Client({ name: "test-client", version: "0.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  try {
    await fn(client);
  } finally {
    await client.close();
    await server.close();
  }
}

test("resolveConfig requires APP_API_KEY and normalizes APP_API_URL", () => {
  assert.throws(() => resolveConfig({}), /APP_API_KEY/);
  assert.throws(() => resolveConfig({ APP_API_KEY: "ak_x", APP_API_URL: "app.example.test" }), /http/);
  assert.deepEqual(resolveConfig({ APP_API_KEY: "  ak_test  ", APP_API_URL: "https://app.example.test///" }), {
    apiKey: "ak_test",
    apiUrl: "https://app.example.test"
  });
  assert.deepEqual(resolveConfig({ APP_API_KEY: "ak_test" }), {
    apiKey: "ak_test",
    apiUrl: DEFAULT_API_URL
  });
});

test("lists ping and mock_job tools", async () => {
  await withClient({ apiKey: "ak_test", apiUrl: "https://app.example.test" }, async (client) => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name).sort(), ["mock_job", "ping"]);
  });
});

test("ping sends the static bearer token to /health", async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return { ok: true, status: 200, json: async () => ({ status: "ok" }) };
  };
  await withClient({ apiKey: "ak_test", apiUrl: "https://app.example.test/", fetchImpl }, async (client) => {
    const result = await client.callTool({ name: "ping", arguments: {} });
    assert.ok(!result.isError);
    assert.deepEqual(parseResult(result), { ok: true, status: 200 });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "https://app.example.test/health");
    assert.equal(calls[0].options.headers.Authorization, "Bearer ak_test");
  });
});

test("mock_job echoes its input without network access", async () => {
  const fetchImpl = async () => {
    throw new Error("network should not be called");
  };
  await withClient({ apiKey: "ak_test", apiUrl: "https://app.example.test", fetchImpl }, async (client) => {
    const result = await client.callTool({ name: "mock_job", arguments: { input: "hello" } });
    assert.ok(!result.isError);
    assert.deepEqual(parseResult(result), {
      ok: true,
      job_id: "mock-job-1",
      status: "accepted",
      echo: "hello"
    });
  });
});
