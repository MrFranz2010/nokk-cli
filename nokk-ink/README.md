# NOKK Ink

Terminale interattivo per NOKK costruito con Ink e React. Usa lo stesso backend,
lo stesso `cli.json` e lo stesso `sessions.json` della TUI Python, ma con una
interfaccia più essenziale: transcript, palette dei comandi, stato del job e
composer.

## Avvio

Richiede Node 22 o successivo.

```bash
cd nokk-ink
npm install
npm run build
node dist/cli.js --url http://127.0.0.1:8000
```

Durante lo sviluppo:

```bash
npm run dev
```

Opzioni: `--url`, `--mode`, `--agent/--no-agent`, `--cwd`, `--key`,
`--config` e `--help`.

## Funzioni

- Chat con polling del job, risposta parziale in streaming e cronometro.
- Auto-approvazione locale attiva per impostazione predefinita; disattivabile
  da `/settings` o con `"auto_approve": false`.
- Blocchi `nokk-run` eseguiti sulla macchina locale, chiusi sia con il
  delimitatore Markdown sia con `</parameter>`; nessun limite locale di round,
  comandi o durata.
- Password `sudo` richiesta in modo nascosto e passata via stdin.
- Menzioni `@file` lette nel contesto della richiesta.
- Tutti i comandi slash della TUI Python: `/new`, `/cd`, `/run`, `/agent`,
  `/mode`, `/model`, `/profile`, `/url`, `/key`, `/settings`, `/server`,
  `/status`, `/stato`, `/note`, `/promemoria`, `/apri`, `/config`, `/history`,
  `/sessions`, `/resume`, `/delete`, `/rename`, `/export`, `/copy`, `/retry`,
  `/diff`, `/git`, `/jobs`, `/update`, `/cancel`, `/exit`, `/quit`, `/help`.
- `!comando` e `/run <comando>` per la shell locale.
- Comandi locali proposti dall'agente eseguiti sul PC, mai sul server.
- Impostazioni complete: profili Locale/Hosting con URL e chiave, modalità,
  auto-approvazione, streaming, salvataggio sessioni, campanello finale, banner,
  cartella iniziale, timeout, round massimi, prova connessione.
- Barra laterale (Ctrl+B) con stato agenti, sessioni, risorse (CPU, RAM, disco,
  token stimati, richieste, latenza), widget (profilo, modalità, agente,
  directory, branch Git) e attività recenti; si nasconde su terminali stretti.

Tasti: `Ctrl+C` interrompe il job o il comando locale in corso; premuto di
nuovo esce. `Ctrl+Q` esce, `Ctrl+N` nuova chat, `Ctrl+B` mostra/nasconde la
barra laterale, `Ctrl+E` esporta, `Ctrl+Y` copia, `Ctrl+R` ripete, `Ctrl+L`
pulisce, `Ctrl+X` annulla, `F1` aiuto, `F2` impostazioni, frecce su/giù
cronologia input.

## Test

```bash
npm test
```

I test coprono protocollo HTTP, parser `nokk-run`, file `@`, sessioni e
configurazione.
