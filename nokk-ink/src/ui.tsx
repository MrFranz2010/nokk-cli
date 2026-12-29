import React, { type ReactNode, useEffect, useState } from "react";
import { Box, Text, useInput } from "ink";
import TextInput from "ink-text-input";
import Spinner from "ink-spinner";
import type { NokkConfig } from "./config.js";
import type { ViewMessage } from "./types.js";

let plainMode =
  !process.stdout.isTTY ||
  !!process.env.NO_COLOR ||
  process.env.TERM === "dumb" ||
  process.env.NOKK_PLAIN === "1";

export function isPlain(): boolean {
  return plainMode;
}
export function setPlainMode(value: boolean): void {
  plainMode = value;
}
export function boxBorder(): "round" | undefined {
  return plainMode ? undefined : "round";
}

const BASE_COLORS = {
  accent: "#d97757",
  accentSoft: "#f0b39d",
  green: "#7ee787",
  purple: "#bc8cff",
  blue: "#79c0ff",
  yellow: "#e3b341",
  red: "#ff7b72",
  dim: "#8b949e",
  text: "#e6edf3",
  border: "#30363d",
  panel: "#161b22",
};

export const COLORS = new Proxy(BASE_COLORS as Record<string, string>, {
  get(target, prop: string | symbol) {
    if (plainMode) return undefined;
    return (target as any)[prop];
  },
}) as typeof BASE_COLORS;

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <Text key={index} bold>{part.slice(2, -2)}</Text>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <Text key={index} color={COLORS.accentSoft}>{part.slice(1, -1)}</Text>;
    }
    return <Text key={index}>{part}</Text>;
  });
}

export function RichText({ text }: { text: string }): React.ReactElement {
  const blocks = text.split(/(```[\s\S]*?```)/g);
  return (
    <Box flexDirection="column">
      {blocks.map((block, index) => {
        if (block.startsWith("```")) {
          const body = block.replace(/^```[^\n]*\n?/, "").replace(/```$/, "").replace(/\n$/, "");
          return (
            <Box key={index} flexDirection="column" marginY={1} paddingX={1} borderStyle={boxBorder()} borderColor={COLORS.border}>
              {body.split("\n").map((line, lineIndex) => (
                <Text key={lineIndex} color={COLORS.text}>{line || " "}</Text>
              ))}
            </Box>
          );
        }
        return (
          <Text key={index} wrap="wrap">
            {inline(block)}
          </Text>
        );
      })}
    </Box>
  );
}

function Message({ message }: { message: ViewMessage }): React.ReactElement {
  if (message.role === "user") {
    return (
      <Box marginBottom={1} flexDirection="column">
        <Text color={COLORS.accent} bold>{"› tu"}</Text>
        <Box paddingLeft={2}><RichText text={message.content} /></Box>
      </Box>
    );
  }
  if (message.role === "assistant") {
    return (
      <Box marginBottom={1} flexDirection="column">
        <Text color={COLORS.purple} bold>{"✦ NOKK"}{message.streaming ? <Text color={COLORS.dim}> in scrittura…</Text> : null}</Text>
        <Box paddingLeft={2}><RichText text={message.content || " "} /></Box>
      </Box>
    );
  }
  if (message.role === "tool") {
    const color = message.exitCode === 0 ? COLORS.green : COLORS.red;
    return (
      <Box marginBottom={1} flexDirection="column">
        <Text color={color} bold>
          {"● shell"}<Text color={COLORS.dim}>{`  exit ${message.exitCode ?? "?"}`}</Text>
        </Text>
        <Box paddingLeft={2} flexDirection="column">
          <Text color={COLORS.dim}>{message.command || ""}</Text>
          <Text color={COLORS.text} wrap="wrap">{message.content || "(nessun output)"}</Text>
        </Box>
      </Box>
    );
  }
  if (message.role === "error") {
    return (
      <Box marginBottom={1} flexDirection="column">
        <Text color={COLORS.red} bold>{"✖ errore"}</Text>
        <Box paddingLeft={2}><Text color={COLORS.red} wrap="wrap">{message.content}</Text></Box>
      </Box>
    );
  }
  return <Box marginBottom={1}><Text color={COLORS.dim} wrap="wrap">{message.content}</Text></Box>;
}

export function Header({
  config,
  connected,
}: {
  config: NokkConfig;
  connected: boolean | null;
}): React.ReactElement {
  return (
    <Box
      borderStyle={boxBorder()}
      borderColor={COLORS.border}
      paddingX={1}
      marginBottom={1}
      flexDirection="column"
    >
      <Box justifyContent="space-between">
        <Box>
          <Text color={COLORS.accent} bold>{"◆ NOKK"}</Text>
          <Text color={COLORS.dim}>{"  ink  "}</Text>
          <Text color={COLORS.accentSoft}>{config.mode || "predefinita"}</Text>
        </Box>
        <Text color={connected ? COLORS.green : connected === false ? COLORS.red : COLORS.dim}>
          {connected ? "● online" : connected === false ? "● offline" : "● connessione…"}
        </Text>
      </Box>
      <Text color={COLORS.dim} wrap="truncate">
        {`${config.profile} · ${shortPath(process.cwd(), 52)}`}
      </Text>
      {connected === false ? (
        <Text color={COLORS.yellow} wrap="wrap">
          {"Server non raggiungibile o chiave API assente: usa /settings (URL e chiave), /url, /key oppure /stato."}
        </Text>
      ) : null}
    </Box>
  );
}

export function Transcript({ messages }: { messages: ViewMessage[] }): React.ReactElement {
  return (
    <Box flexDirection="column">
      {messages.map((message, index) => <Message key={index} message={message} />)}
    </Box>
  );
}

export function StatusBar({
  busy,
  status,
  elapsed,
  autoApprove,
  model,
}: {
  busy: boolean;
  status: string;
  elapsed: number;
  autoApprove: boolean;
  model: string;
}): React.ReactElement {
  return (
    <Box justifyContent="space-between" paddingX={1}>
      <Box>
        {busy ? <Text color={COLORS.yellow}><Spinner type="dots" /> </Text> : <Text color={COLORS.green}>{"● "}</Text>}
        <Text color={COLORS.dim}>{status}</Text>
        {busy ? <Text color={COLORS.dim}>{`  ${elapsed.toFixed(1)}s`}</Text> : null}
      </Box>
      <Box>
        <Text color={autoApprove ? COLORS.yellow : COLORS.dim}>{autoApprove ? "auto" : "conferma"}</Text>
        <Text color={COLORS.dim}>{"  ·  "}</Text>
        <Text color={COLORS.dim}>{model || "modello server"}</Text>
      </Box>
    </Box>
  );
}

export function Composer({
  value,
  onChange,
  onSubmit,
  disabled,
  history = [],
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  history?: string[];
}): React.ReactElement {
  const [index, setIndex] = React.useState(-1);
  const [saved, setSaved] = React.useState("");

  React.useEffect(() => {
    setIndex(-1);
  }, [history.length]);

  useInput((_, key) => {
    if (disabled) return;
    if (key.upArrow) {
      if (!history.length) return;
      if (index === -1) setSaved(value);
      const next = index === -1 ? history.length - 1 : Math.max(0, index - 1);
      setIndex(next);
      onChange(history[next]);
    }
    if (key.downArrow) {
      if (index === -1) return;
      const next = index + 1;
      if (next >= history.length) {
        setIndex(-1);
        onChange(saved);
      } else {
        setIndex(next);
        onChange(history[next]);
      }
    }
  });

  return (
    <Box borderStyle={boxBorder()} borderColor={COLORS.accent} paddingX={1}>
      <Text color={COLORS.accent} bold>{"> "}</Text>
      <TextInput
        value={value}
        onChange={onChange}
        onSubmit={onSubmit}
        placeholder={disabled ? "attendi…" : "scrivi un messaggio o /help"}
        focus={!disabled}
      />
    </Box>
  );
}

export function CommandPalette({ query, commands }: { query: string; commands: string[] }): React.ReactElement {
  const matches = commands.filter((command) => command.startsWith(query)).slice(0, 8);
  return (
    <Box flexDirection="column" borderStyle={boxBorder()} borderColor={COLORS.border} paddingX={1} marginBottom={1}>
      <Text color={COLORS.dim}>comandi</Text>
      {matches.map((command) => <Text key={command} color={COLORS.text}>{command}</Text>)}
      {!matches.length ? <Text color={COLORS.dim}>nessuna corrispondenza</Text> : null}
    </Box>
  );
}

export function Banner(): React.ReactElement {
  return (
    <Box flexDirection="column" marginBottom={1} paddingX={1}>
      <Text color={COLORS.accent} bold>{"◆ NOKK"}</Text>
      <Text color={COLORS.dim}>{"Scrivi, usa /help per i comandi, !comando per la shell locale."}</Text>
    </Box>
  );
}

const HELP_LINES = [
  ["/new", "nuova chat"],
  ["/clear", "pulisce il transcript"],
  ["/cd [dir]", "cambia directory locale"],
  ["/run <cmd>", "esegue un comando locale"],
  ["/agent [on|off]", "comandi locali proposti da NOKK"],
  ["/mode [modalità]", "codice, studio, analista, off"],
  ["/model [provider/modello]", "modello per la sessione"],
  ["/profile [local|hosting]", "profilo salvato"],
  ["/url [url]", "server NOKK"],
  ["/key", "chiave API"],
  ["/settings", "impostazioni interattive"],
  ["/status", "stato sessione e server"],
  ["/stato", "controlla server e modelli"],
  ["/note <testo>", "aggiungi nota locale"],
  ["/promemoria <t> <data>", "aggiungi promemoria"],
  ["/apri", "apre NOKK OS nel browser"],
  ["/quit", "esci"],
  ["/history", "gestisci la cronologia"],
  ["/sessions", "sessioni salvate"],
  ["/resume <n>", "riapre una sessione"],
  ["/delete [n|all]", "elimina chat salvate"],
  ["/rename <titolo>", "rinomina la chat"],
  ["/export [file]", "esporta in Markdown"],
  ["/copy [n|all]", "copia risposta"],
  ["/retry", "ripete l'ultima domanda"],
  ["/diff", "/git status", "Git"],
  ["/jobs", "attività recenti"],
  ["/update", "aggiorna il repository"],
  ["/cancel", "annulla il job"],
  ["/exit", "esci"],
];

export function HelpPanel({ onClose }: { onClose: () => void }): React.ReactElement {
  useInput((input, key) => {
    if (key.escape || key.return || input === "q") onClose();
  });
  return (
    <Box flexDirection="column" borderStyle={boxBorder()} borderColor={COLORS.border} paddingX={1}>
      <Text color={COLORS.accent} bold>{"Comandi NOKK"}</Text>
      {HELP_LINES.map(([command, description]) => (
        <Box key={command}>
          <Box width={26}><Text color={COLORS.accentSoft}>{command}</Text></Box>
          <Text color={COLORS.dim}>{description}</Text>
        </Box>
      ))}
      <Text color={COLORS.dim}>{"Esc o Invio per chiudere"}</Text>
    </Box>
  );
}

export interface HistoryEntry {
  title: string;
  count: number;
  active: boolean;
}

export function HistoryPanel({
  chats,
  onResume,
  onDelete,
  onClose,
}: {
  chats: HistoryEntry[];
  onResume: (index: number) => void;
  onDelete: (index: number) => void;
  onClose: () => void;
}): React.ReactElement {
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setIndex((value) => Math.max(0, Math.min(value, chats.length - 1)));
  }, [chats.length]);

  useInput((input, key) => {
    if (confirming) {
      if (input === "y" || input === "s") {
        setConfirming(false);
        onDelete(index);
      } else if (input === "n" || key.escape) {
        setConfirming(false);
      }
      return;
    }
    if (key.escape || input === "q") return onClose();
    if (key.upArrow) setIndex((value) => Math.max(0, value - 1));
    if (key.downArrow) setIndex((value) => Math.min(chats.length - 1, value + 1));
    if (key.return) return onResume(index);
    if (input === "d" || key.delete) setConfirming(true);
  });

  return (
    <Box flexDirection="column" borderStyle={boxBorder()} borderColor={COLORS.border} paddingX={1}>
      <Text color={COLORS.accent} bold>{"Cronologia"}</Text>
      {chats.length ? chats.map((chat, at) => (
        <Box key={`${chat.title}-${at}`}>
          <Box width={2}><Text color={at === index ? COLORS.accent : COLORS.dim}>{at === index ? "›" : " "}</Text></Box>
          <Box width={2}><Text color={chat.active ? COLORS.green : COLORS.dim}>{chat.active ? "●" : " "}</Text></Box>
          <Box width={38}><Text color={at === index ? COLORS.text : COLORS.dim} wrap="truncate">{chat.title}</Text></Box>
          <Text color={COLORS.dim}>{`${chat.count} msg`}</Text>
        </Box>
      )) : <Text color={COLORS.dim}>{"Nessuna chat salvata."}</Text>}
      {confirming ? (
        <Text color={COLORS.yellow}>{`Eliminare «${chats[index]?.title || ""}»? y conferma · n annulla`}</Text>
      ) : (
        <Text color={COLORS.dim}>{"↑↓ scegli · Invio riapre · d elimina · Esc chiude"}</Text>
      )}
    </Box>
  );
}

const ROUND_VALUES = [0, 3, 6, 10, 20];
const TIMEOUT_VALUES = [60, 300, 900, 3600];

export function SettingsPanel({
  config,
  onChange,
  onProfile,
  onClose,
  onEditUrl,
  onEditKey,
  onEditCwd,
  onTest,
  testStatus,
}: {
  config: NokkConfig;
  onChange: (patch: Partial<NokkConfig>) => void;
  onProfile: () => void;
  onClose: () => void;
  onEditUrl: () => void;
  onEditKey: () => void;
  onEditCwd: () => void;
  onTest: () => void;
  testStatus?: string;
}): React.ReactElement {
  const [index, setIndex] = useState(0);
  const MODES = ["", "codice", "studio", "analista"];
  const ROUND_VALUES = [0, 3, 6, 10, 20];
  const TIMEOUT_VALUES = [60, 300, 900, 3600];
  const rows: Array<{ label: string; value: string; act: () => void }> = [
    { label: "Profilo", value: config.profile, act: onProfile },
    { label: "URL server", value: config.baseUrl, act: onEditUrl },
    { label: "Chiave API", value: config.apiKey ? "••••" : "assente", act: onEditKey },
    { label: "Modalità", value: config.mode || "predefinita", act: () => {
      const at = MODES.indexOf(config.mode || "");
      onChange({ mode: (MODES[(at + 1) % MODES.length] || null) as NokkConfig["mode"] });
    } },
    { label: "Agente locale", value: config.agent ? "on" : "off", act: () => onChange({ agent: !config.agent }) },
    { label: "Auto-approvazione", value: config.autoApprove ? "on" : "off", act: () => onChange({ autoApprove: !config.autoApprove }) },
    { label: "Streaming", value: config.stream ? "on" : "off", act: () => onChange({ stream: !config.stream }) },
    { label: "Salva sessioni", value: config.saveSessions ? "on" : "off", act: () => onChange({ saveSessions: !config.saveSessions }) },
    { label: "Campanello finale", value: config.bellOnFinish ? "on" : "off", act: () => onChange({ bellOnFinish: !config.bellOnFinish }) },
    { label: "Banner iniziale", value: config.showBanner ? "on" : "off", act: () => onChange({ showBanner: !config.showBanner }) },
    { label: "Round agente", value: config.maxRounds ? String(config.maxRounds) : "illimitati", act: () => {
      const at = ROUND_VALUES.indexOf(config.maxRounds);
      onChange({ maxRounds: ROUND_VALUES[(at + 1) % ROUND_VALUES.length] });
    } },
    { label: "Timeout attività", value: `${config.jobTimeout}s`, act: () => {
      const at = TIMEOUT_VALUES.indexOf(config.jobTimeout);
      onChange({ jobTimeout: TIMEOUT_VALUES[(at + 1) % TIMEOUT_VALUES.length] });
    } },
    { label: "Cartella iniziale", value: config.initialCwd || "—", act: onEditCwd },
    { label: "Prova connessione", value: testStatus || "↩", act: onTest },
    { label: "Chiudi", value: "↩", act: onClose },
  ];

  useInput((input, key) => {
    if (key.escape || input === "q") return onClose();
    if (key.upArrow) setIndex((value) => Math.max(0, value - 1));
    if (key.downArrow) setIndex((value) => Math.min(rows.length - 1, value + 1));
    if (key.return || input === " ") rows[index].act();
  });

  return (
    <Box flexDirection="column" borderStyle={boxBorder()} borderColor={COLORS.border} paddingX={1}>
      <Text color={COLORS.accent} bold>{"Impostazioni"}</Text>
      {rows.map((row, at) => (
        <Box key={row.label}>
          <Box width={24}><Text color={at === index ? COLORS.accent : COLORS.text}>{`${at === index ? "› " : "  "}${row.label}`}</Text></Box>
          <Text color={COLORS.dim} wrap="truncate">{row.value}</Text>
        </Box>
      ))}
      <Text color={COLORS.dim}>{"↑↓ scegli · Invio modifica · Esc chiude"}</Text>
    </Box>
  );
}

export function ConfirmPanel({
  title,
  detail,
  onResolve,
}: {
  title: string;
  detail: string;
  onResolve: (approved: boolean) => void;
}): React.ReactElement {
  useInput((input, key) => {
    if (input === "y" || input === "s" || key.return) onResolve(true);
    if (input === "n" || key.escape) onResolve(false);
  });
  return (
    <Box flexDirection="column" borderStyle={boxBorder()} borderColor={COLORS.yellow} paddingX={1}>
      <Text color={COLORS.yellow} bold>{title}</Text>
      <Text color={COLORS.text} wrap="wrap">{detail}</Text>
      <Text color={COLORS.dim}>{"y per confermare · n per annullare"}</Text>
    </Box>
  );
}

export function PasswordPanel({
  title,
  detail,
  onSubmit,
  onCancel,
}: {
  title: string;
  detail: string;
  onSubmit: (value: string) => void;
  onCancel: () => void;
}): React.ReactElement {
  const [value, setValue] = useState("");
  useInput((_input, key) => {
    if (key.escape) onCancel();
  });
  return (
    <Box flexDirection="column" borderStyle={boxBorder()} borderColor={COLORS.yellow} paddingX={1}>
      <Text color={COLORS.yellow} bold>{title}</Text>
      <Text color={COLORS.dim}>{detail}</Text>
      <Box>
        <Text color={COLORS.accent}>{"> "}</Text>
        <TextInput value={value} onChange={setValue} onSubmit={onSubmit} mask="*" focus />
      </Box>
      <Text color={COLORS.dim}>{"Invio conferma · Esc annulla"}</Text>
    </Box>
  );
}

export function shortPath(value: string, limit: number): string {
  const home = process.env.HOME;
  let text = home && value.startsWith(home) ? `~${value.slice(home.length)}` : value;
  if (text.length > limit) text = `…${text.slice(-(limit - 1))}`;
  return text;
}

function meter(percent: number | null, width = 8): string {
  if (percent === null) return "░".repeat(width);
  const filled = Math.max(0, Math.min(width, Math.round((percent / 100) * width)));
  return "█".repeat(filled) + "░".repeat(width - filled);
}

export interface SidebarProps {
  online: boolean | null;
  busy: boolean;
  autoApprove: boolean;
  provider: string;
  model: string;
  chats: Array<{ title: string; count: number; active: boolean }>;
  resources: {
    cpu: number | null;
    memory: number | null;
    memoryUsedMb: number | null;
    disk: number | null;
    diskFreeGb: number | null;
    processMb: number | null;
    contextTokens: number;
    requests: number;
    lastLatency: number | null;
    uptime: number;
    branch: string | null;
  };
  widgets: {
    profile: string;
    title: string;
    turns: number;
    apiKey: boolean;
    mode: string | null;
    model: string;
    agent: boolean;
    cwd: string;
  };
  activity: string[];
}

export function Sidebar(props: SidebarProps): React.ReactElement {
  const { resources } = props;
  const minutes = Math.floor(resources.uptime / 60);
  const seconds = Math.floor(resources.uptime % 60);
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const memoryAmount =
    resources.memoryUsedMb === null
      ? ""
      : resources.memoryUsedMb >= 1024
        ? `${(resources.memoryUsedMb / 1024).toFixed(1)}G`
        : `${resources.memoryUsedMb.toFixed(0)}M`;

  return (
    <Box flexDirection="column" width={36} paddingLeft={1} borderStyle={boxBorder()} borderColor={COLORS.border}>
      <Text color={COLORS.accent} bold>{"AGENTI"}</Text>
      <Text color={props.online ? COLORS.green : props.online === false ? COLORS.red : COLORS.dim}>
        {`● NOKK API  ${props.online ? "online" : props.online === false ? "offline" : "connessione…"}`}
      </Text>
      {props.online === false ? (
        <Text color={COLORS.yellow} wrap="wrap">{"suggerimento: /settings per URL e chiave, /stato per i modelli"}</Text>
      ) : null}
      <Text color={props.busy ? COLORS.yellow : COLORS.green}>{`● Agente locale  ${props.busy ? "al lavoro" : "pronto"}`}</Text>
      <Text color={COLORS.blue}>{`● Terminale  ${props.autoApprove ? "automatico" : "conferma"}`}</Text>
      <Text color={props.autoApprove ? COLORS.yellow : COLORS.green}>{`● Approvazioni  ${props.autoApprove ? "automatiche" : "manuali"}`}</Text>
      {props.provider ? <Text color={COLORS.dim}>{`  ${props.provider} · ${props.model || "—"}`}</Text> : null}

      <Text color={COLORS.accent} bold>{"CHAT"}</Text>
      {props.chats.slice(0, 8).map((chat, index) => (
        <Box key={`${chat.title}-${index}`}>
          <Text color={chat.active ? COLORS.green : COLORS.dim}>{chat.active ? "● " : "  "}</Text>
          <Text color={index === props.chats.findIndex((c) => c.active) ? COLORS.text : COLORS.dim} wrap="truncate">
            {`${index + 1}. ${chat.title}`}
          </Text>
          <Text color={COLORS.dim}>{`  ${chat.count}`}</Text>
        </Box>
      ))}
      {!props.chats.length ? <Text color={COLORS.dim}>{"nessuna chat"}</Text> : null}

      <Text color={COLORS.accent} bold>{"RISORSE"}</Text>
      <Text color={COLORS.text}>{`CPU   ${meter(resources.cpu, 8)}  ${resources.cpu === null ? "n/d" : `${resources.cpu.toFixed(0)}%`}`}</Text>
      <Text color={COLORS.text}>{`RAM   ${meter(resources.memory, 8)}  ${resources.memory === null ? "n/d" : `${resources.memory.toFixed(0)}% · ${memoryAmount}`}`}</Text>
      <Text color={COLORS.text}>{`Disco ${meter(resources.disk, 8)}  ${resources.disk === null ? "n/d" : `${resources.disk.toFixed(0)}% · ${resources.diskFreeGb?.toFixed(1) ?? "?"}G`}`}</Text>
      <Text color={COLORS.dim}>{`Ctx   ${resources.contextTokens >= 1000 ? `${(resources.contextTokens / 1000).toFixed(1)}k` : resources.contextTokens} token`}</Text>
      <Text color={COLORS.dim}>{`Req   ${resources.requests} · ${resources.lastLatency ? `${(resources.lastLatency * 1000).toFixed(0)}ms` : "—"}`}</Text>
      <Text color={COLORS.dim}>{`Proc  ${(resources.processMb ?? 0).toFixed(0)}M · ${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`}</Text>

      <Text color={COLORS.accent} bold>{"SESSIONE"}</Text>
      <Text color={COLORS.dim}>{`Profilo  ${props.widgets.profile}`}</Text>
      <Text color={COLORS.dim}>{`Chat     ${props.widgets.title} · ${props.chats.find((c) => c.active)?.count ?? 0} msg`}</Text>
      <Text color={COLORS.dim}>{`Turni    ${props.widgets.turns}`}</Text>
      <Text color={COLORS.dim}>{`API key  ${props.widgets.apiKey ? "configurata" : "assente"}`}</Text>
      <Text color={COLORS.dim}>{`Mode     ${props.widgets.mode || "predefinita"}`}</Text>
      <Text color={COLORS.dim}>{`Modello  ${props.widgets.model}`}</Text>
      <Text color={COLORS.dim}>{`Agente   ${props.widgets.agent ? "on" : "off"}`}</Text>
      <Text color={COLORS.dim} wrap="truncate">{`CWD      ${props.widgets.cwd}`}</Text>
      <Text color={COLORS.dim}>{`Git      ${props.resources.branch || "—"}`}</Text>

      <Text color={COLORS.accent} bold>{"ATTIVITÀ"}</Text>
      {props.activity.slice(-6).map((line, index) => (
        <Text key={index} color={COLORS.dim} wrap="truncate">{line}</Text>
      ))}
      {!props.activity.length ? <Text color={COLORS.dim}>{"sessione avviata"}</Text> : null}
    </Box>
  );
}

export function TextPromptPanel({
  title,
  initial,
  secret,
  onSubmit,
  onCancel,
}: {
  title: string;
  initial: string;
  secret: boolean;
  onSubmit: (value: string) => void;
  onCancel: () => void;
}): React.ReactElement {
  const [value, setValue] = useState(initial);
  useInput((_, key) => {
    if (key.escape) onCancel();
  });
  return (
    <Box flexDirection="column" borderStyle={boxBorder()} borderColor={COLORS.yellow} paddingX={1}>
      <Text color={COLORS.yellow} bold>{title}</Text>
      <Box>
        <Text color={COLORS.accent}>{"> "}</Text>
        <TextInput value={value} onChange={setValue} onSubmit={onSubmit} mask={secret ? "*" : undefined} focus />
      </Box>
      <Text color={COLORS.dim}>{"Invio conferma · Esc annulla"}</Text>
    </Box>
  );
}
