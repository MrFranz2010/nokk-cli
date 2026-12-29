import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToString } from "ink";
import { App } from "./app.js";
import { loadConfig } from "./config.js";

test("App si renderizza senza crash su larghezze diverse", () => {
  const config = loadConfig();
  for (const columns of [80, 120, 200]) {
    const output = renderToString(<App initialConfig={config} configFile="/tmp/cfg.json" />, { columns });
    assert.ok(output.length > 0);
    assert.match(output, /NOKK/);
  }
});