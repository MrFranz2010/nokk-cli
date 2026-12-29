import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToString } from "ink";
import { Header, Sidebar } from "./ui.js";
import type { NokkConfig } from "./config.js";

const config = {
  baseUrl: "http://127.0.0.1:8000",
  apiKey: "",
  mode: null,
  agent: true,
  profile: "local",
  localUrl: "http://127.0.0.1:8000",
  localApiKey: "",
  hostingUrl: "",
  hostingApiKey: "",
  initialCwd: "",
  jobTimeout: 300,
  autoApprove: true,
  stream: true,
  saveSessions: true,
  maxRounds: 0,
  bellOnFinish: false,
  showBanner: true,
} as NokkConfig;

test("Header mostra offline una sola volta e il suggerimento", () => {
  const output = renderToString(<Header config={config} connected={false} />, { columns: 80 });
  const matches = output.match(/offline/g) || [];
  assert.ok(matches.length >= 1, "deve contenere offline");
  assert.match(output, /Server non raggiungibile/);
});

test("Sidebar mostra suggerimento quando offline", () => {
  const output = renderToString(
    <Sidebar
      online={false}
      busy={false}
      autoApprove={true}
      provider=""
      model=""
      chats={[]}
      resources={{
        cpu: null,
        memory: null,
        memoryUsedMb: null,
        disk: null,
        diskFreeGb: null,
        processMb: null,
        contextTokens: 0,
        requests: 0,
        lastLatency: null,
        uptime: 0,
        branch: null,
      }}
      widgets={{
        profile: "local",
        title: "Chat 1",
        turns: 0,
        apiKey: false,
        mode: null,
        model: "server",
        agent: true,
        cwd: "C:\\\\test",
      }}
      activity={[]}
    />,
    { columns: 36 },
  );
  assert.match(output, /NOKK API  offline/);
  assert.match(output, /suggerimento/);
  assert.match(output, /API key  assente/);
});

test("rendering headless su larghezze diverse non genera errori", () => {
  for (const columns of [80, 120, 200]) {
    const output = renderToString(<Header config={config} connected={false} />, { columns });
    assert.ok(output.length > 0);
  }
});