import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { configPath } from "./config.js";
import {
  loadNotes,
  saveNotes,
  loadReminders,
  saveReminders,
  parseReminder,
  notesPath,
  remindersPath,
} from "./storage.js";

test("notes round trip", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nokk-ink-"));
  const cfg = path.join(dir, "cli.json");
  saveNotes([{ id: 1, text: "prima nota", created_at: 1 }], cfg);
  const loaded = loadNotes(cfg);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].text, "prima nota");
  assert.equal(path.basename(notesPath(cfg)), "notes.json");
});

test("reminders round trip", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nokk-ink-"));
  const cfg = path.join(dir, "cli.json");
  saveReminders([{ id: 1, text: "latte", when: "2026-12-31 10:00", created_at: 1 }], cfg);
  const loaded = loadReminders(cfg);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].text, "latte");
  assert.equal(loaded[0].when, "2026-12-31 10:00");
});

test("parseReminder splits text and date", () => {
  assert.deepEqual(parseReminder("Comprare latte 2026-12-31 10:00"), ["Comprare latte", "2026-12-31 10:00"]);
  assert.deepEqual(parseReminder('"Chiamare Mario" "2027-01-02 09:30"'), ["Chiamare Mario", "2027-01-02 09:30"]);
});