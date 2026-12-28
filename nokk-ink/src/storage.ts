import fs from "node:fs";
import path from "node:path";
import { configPath } from "./config.js";

export interface Note {
  id: number;
  text: string;
  created_at: number;
}

export interface Reminder {
  id: number;
  text: string;
  when: string;
  created_at: number;
}

export function notesPath(forConfig = configPath()): string {
  return path.join(path.dirname(forConfig), "notes.json");
}

export function loadNotes(forConfig = configPath()): Note[] {
  try {
    const raw = fs.readFileSync(notesPath(forConfig), "utf8");
    const saved = JSON.parse(raw);
    const items = Array.isArray(saved) ? saved : Array.isArray(saved?.notes) ? saved.notes : [];
    const notes: Note[] = [];
    for (const item of items) {
      if (!item || typeof item !== "object") continue;
      const text = String((item as any).text || "").trim();
      if (!text) continue;
      const id = Number.isInteger((item as any).id) ? (item as any).id : notes.length + 1;
      const created = Number((item as any).created_at);
      notes.push({ id, text, created_at: Number.isFinite(created) ? created : Date.now() / 1000 });
    }
    return notes;
  } catch {
    return [];
  }
}

export function saveNotes(notes: Note[], forConfig = configPath()): void {
  const file = notesPath(forConfig);
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const tmp = path.join(path.dirname(file), `.${path.basename(file)}.tmp`);
  fs.writeFileSync(tmp, `${JSON.stringify({ version: 1, notes }, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(tmp, file);
}

export function remindersPath(forConfig = configPath()): string {
  return path.join(path.dirname(forConfig), "reminders.json");
}

export function loadReminders(forConfig = configPath()): Reminder[] {
  try {
    const raw = fs.readFileSync(remindersPath(forConfig), "utf8");
    const saved = JSON.parse(raw);
    const items = Array.isArray(saved) ? saved : Array.isArray(saved?.reminders) ? saved.reminders : [];
    const reminders: Reminder[] = [];
    for (const item of items) {
      if (!item || typeof item !== "object") continue;
      const text = String((item as any).text || "").trim();
      if (!text) continue;
      const id = Number.isInteger((item as any).id) ? (item as any).id : reminders.length + 1;
      const when = String((item as any).when ?? (item as any).due ?? (item as any).date ?? (item as any).datetime ?? "").trim();
      const created = Number((item as any).created_at);
      reminders.push({ id, text, when, created_at: Number.isFinite(created) ? created : Date.now() / 1000 });
    }
    return reminders;
  } catch {
    return [];
  }
}

export function saveReminders(reminders: Reminder[], forConfig = configPath()): void {
  const file = remindersPath(forConfig);
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const tmp = path.join(path.dirname(file), `.${path.basename(file)}.tmp`);
  fs.writeFileSync(tmp, `${JSON.stringify({ version: 1, reminders }, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(tmp, file);
}

function stripQuotes(value: string): string {
  const v = value.trim();
  if (v.length >= 2 && v[0] === v[v.length - 1] && (v[0] === '"' || v[0] === "'")) {
    return v.slice(1, -1).trim();
  }
  return v;
}

function looksLikeDateTime(value: string): boolean {
  const v = value.trim();
  if (!v || !/\d/.test(v)) return false;
  return /[-/:]/.test(v);
}

export function parseReminder(argument: string): [string, string] {
  const arg = (argument || "").trim();
  if (!arg) return ["", ""];
  for (const sep of [" | ", " :: ", " ::", "::", " -- "]) {
    if (arg.includes(sep)) {
      const [left, right] = arg.split(sep, 2);
      const l = stripQuotes(left);
      const r = stripQuotes(right);
      if (l && r) return [l, r];
    }
  }
  const m = arg.match(/\s(?:--at|--quando|@|il|quando)\s+(.+)$/i);
  if (m) {
    const text = stripQuotes(arg.slice(0, m.index).trim());
    const when = stripQuotes(m[1].trim());
    if (text) return [text, when];
  }
  const tokens = arg.split(/\s+/);
  if (tokens.length < 2) return [arg, ""];
  for (const count of [2, 1]) {
    if (tokens.length > count) {
      const candidate = tokens.slice(-count).join(" ");
      if (looksLikeDateTime(candidate)) {
        const text = stripQuotes(tokens.slice(0, -count).join(" ").trim());
        if (text) return [text, stripQuotes(candidate)];
      }
    }
  }
  for (const count of [2, 1]) {
    if (tokens.length > count) {
      const candidate = tokens.slice(0, count).join(" ");
      if (looksLikeDateTime(candidate)) {
        const text = stripQuotes(tokens.slice(count).join(" ").trim());
        if (text) return [stripQuotes(candidate), text];
      }
    }
  }
  return [arg, ""];
}