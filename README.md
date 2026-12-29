# NOKK Terminal

Client da terminale per **NOKK**, con TUI a pannelli in stile Claude Code.
Contiene solo il client: si collega indifferentemente al NOKK locale o al NOKK
hosting, quindi non serve mantenere due copie del terminale.

## Requisiti

- Python 3.10 o successivo.
- Un server NOKK raggiungibile (locale o hosting).
- `textual` solo per la TUI: è una dipendenza opzionale del client, non del server.

## Avvio rapido

```bash
git clone https://github.com/MrFranz2010/nokk-cli.git
cd nokk-cli
python -m pip install -r requirements-tui.txt
cd nokk-ink && npm install && npm run build && cd ..
python nokk_cli.py            # avvia l'interfaccia Ink se Node è disponibile
```

La TUI apre la chat a sinistra e, a destra, la barra con:

- **Agenti:** stato di NOKK API, agente locale, terminale e approvazioni.
- **Chat:** sessioni della sessione corrente.
- **Risorse:** CPU, RAM, disco, token di contesto stimati, richieste, latenza e
  memoria del processo.
- **Widget:** profilo attivo, modalità, agente, directory corrente e branch Git.
- **Attività:** ultimi comandi e approvazioni.

Se `textual` non è installato, il client usa automaticamente la modalità a
righe. `--plain` la forza, mentre `--tui` richiede esplicitamente la TUI.

## Profili Locale e Hosting

Premi **`F2`** oppure scrivi **`/settings`**. Nella schermata puoi:

- scegliere il profilo **Locale** o **Hosting**;
- modificare URL del server e chiave API del profilo selezionato;
- scegliere la modalità (`codice`, `studio`, `analista`, `off`);
- attivare o disattivare i comandi locali proposti dall'agente;
- provare la connessione prima di salvare.

I due profili restano salvati separatamente in `~/.config/nokk/cli.json`,
creato con permessi `600`. Cambiare server non cancella la chiave dell'altro
profilo.

Valori predefiniti:

| Profilo | URL tipico | Chiave |
| --- | --- | --- |
| Locale | `http://127.0.0.1:8000` | di solito non serve |
| Hosting | `https://tuo-nokk.onrender.com` | `nokk_...` da Impostazioni → API |

Puoi anche usare le variabili d'ambiente, che hanno la precedenza sul file di
configurazione all'avvio:

```bash
NOKK_URL=https://tuo-nokk.onrender.com NOKK_API_KEY=nokk_... python nokk_cli.py
```

Non passare la chiave come argomento della riga di comando: finirebbe nella
cronologia della shell. Usa `F2` o `/key`.

## Uso

```bash
python nokk_cli.py                 # TUI
python nokk_cli.py --cwd /         # TUI partendo dalla radice
python nokk_cli.py --plain         # terminale a righe
python nokk_cli.py "domanda"       # one-shot
python nokk_cli.py --exec "git status"
```

La cartella indicata con `--cwd` è solo il punto di partenza: i comandi locali
girano con i permessi del tuo utente e possono leggere o modificare tutto il
sistema, anche con percorsi assoluti fuori da quella cartella. Nella TUI puoi
cambiarla con `/cd /` (Linux/macOS), `/cd C:\` (Windows) o `/cd ~`.

Se un comando usa `sudo`, la TUI mostra una richiesta nascosta per la password e
la passa a sudo tramite stdin (`sudo -S`); nella modalità a righe la password
viene chiesta con `getpass`. La password resta solo in memoria, non viene
salvata, non compare nel transcript e non viene inviata al modello.

Da `F2` (`/settings`) configuri anche: cartella iniziale, timeout delle attività,
numero massimo di round dell'agente (`0` = illimitato), esecuzione automatica
dei comandi locali,
streaming della risposta, salvataggio delle sessioni, segnale acustico finale e
pannello di benvenuto. Le stesse impostazioni restano nel file `cli.json` e
valgono anche per la CLI.

- `!comando` esegue subito un comando locale e aggiunge l'output al contesto.
- Con l'agente attivo, se NOKK propone un comando nel blocco `nokk-run`, il
  client lo esegue subito **sulla macchina locale** (auto-approvazione
  predefinita) e rimanda l'output al modello. Il client disattiva il terminale
  del server per quella richiesta: anche collegandosi all'hosting, i comandi
  girano sul PC.
- La pagina web non può accedere al computer dell'utente: lì il terminale agisce
  sulla macchina che ospita NOKK. Per lavorare sul proprio PC serve la CLI o la
  TUI.
- L'auto-approvazione dei comandi locali è attiva per impostazione predefinita:
  non serve `--yes`. Puoi disattivarla da `F2` oppure impostando
  `"auto_approve": false` in `cli.json`. I comandi locali non hanno un limite
  fisso di round, di comandi per risposta o di durata. I blocchi `nokk-run`
  chiusi con tag XML come `</parameter>` sono accettati e i tag vengono rimossi
  prima dell'esecuzione.
- `/new`, `/cd`, `/run`, `/agent`, `/mode`, `/url`, `/key`, `/server`,
  `/status`, `/stato`, `/note`, `/promemoria`, `/apri`, `/config`,
  `/settings`, `/export`, `/copy` e `/retry` sono disponibili anche come
  comandi slash.
- `/note <testo>` aggiunge una nota locale; `/note list` le elenca e
  `/note search <testo>` le cerca. `/promemoria <testo> <data/ora>` aggiunge
  un promemoria locale; `/promemoria` li elenca e `/promemoria del <n>` ne
  rimuove uno. `/apri` apre NOKK OS nel browser. `/stato` controlla il server
  locale di NOKK e mostra i modelli disponibili.
- `/export [file]` salva la chat corrente in Markdown, `/copy [numero|all]`
  copia l'ultima risposta, una risposta precedente o tutto il transcript,
  `/retry` ripete l'ultima domanda e `/status` riassume connessione, provider,
  modello, directory e configurazione.
- Le sessioni sono salvate in `sessions.json` accanto a `cli.json`:
  `/sessions`, `/delete [n|all]`, `/resume <n>` e `/rename <titolo>`.
- `/model <provider>/<modello>` sceglie il modello per la sessione;
  `@file` allega file al contesto; `/diff`, `/git status` e `/git log`
  mostrano il repository.
- `/cancel` o `Ctrl+X` annulla il job in corso. Con i provider
  OpenAI-compatibili la risposta compare mentre viene generata.

### Tasti della TUI

| Tasto | Azione |
| --- | --- |
| `Ctrl+Q` | esci |
| `Ctrl+N` | nuova chat |
| `Ctrl+B` | mostra/nascondi la barra laterale |
| `Ctrl+E` | esporta la chat in Markdown |
| `Ctrl+Y` | copia l'ultima risposta |
| `Ctrl+R` | ripete l'ultima domanda |
| `Ctrl+L` | pulisci il transcript |
| `F1` | aiuto |
| `F2` | impostazioni |

Su terminali stretti la barra laterale si nasconde automaticamente.

## NOKK Ink (client React)

La cartella `nokk-ink/` contiene un secondo client da terminale, costruito con
Ink e React, pensato per chi preferisce una UI essenziale in stile Claude Code.
Usa lo stesso backend, lo stesso `cli.json` e lo stesso `sessions.json` della
TUI Python, quindi sessioni e profili restano condivisi.

```bash
cd nokk-ink
npm install        # richiede Node 22 o successivo
npm run build
node dist/cli.js --url http://127.0.0.1:8000
```

Ha transcript con risposta in streaming, palette dei comandi, auto-approvazione
locale predefinita, esecuzione dei blocchi `nokk-run`, password `sudo` nascosta,
menzioni `@file`, sessioni, profili locale/hosting e tutti i comandi slash della
TUI Python (`/new`, `/cd`, `/run`, `/agent`, `/mode`, `/url`, `/key`, `/server`,
`/status`, `/stato`, `/note`, `/promemoria`, `/apri`, `/config`, `/settings`,
`/export`, `/copy`, `/retry`, `/model`, `/sessions`, `/delete`, `/resume`,
`/rename`, `/diff`, `/git`, `/jobs`, `/update`, `/cancel`, `!comando`,
`@file`). Nessun limite locale di round, comandi o durata; `Ctrl+C` annulla il
job o il comando locale in corso e un secondo `Ctrl+C` esce.

Tasti aggiuntivi: `F1` aiuto, `F2` impostazioni, `Ctrl+B` mostra/nasconde la
barra laterale con stato agenti, sessioni, risorse (CPU, RAM, disco, token
stimati, richieste, latenza), widget (profilo, modalità, agente, directory,
branch Git) e attività recenti. `Ctrl+Q` esce, `Ctrl+N` nuova chat, `Ctrl+E`
esporta, `Ctrl+Y` copia, `Ctrl+R` ripete, `Ctrl+L` pulisce, frecce su/giù
cronologia input.

Impostazioni (`/settings` o `F2`): profili Locale e Hosting con URL e chiave
API separati, modalità, auto-approvazione, streaming, salvataggio sessioni,
segnale acustico finale, pannello di benvenuto, cartella iniziale, timeout
delle attività, round massimi dell'agente (0 = illimitato), prova connessione
prima di salvare. Stesso file `~/.config/nokk/cli.json` (permessi 600) e
variabili `NOKK_URL`/`NOKK_API_KEY` con precedenza.

Schermata (descritta a parole): in alto una cornice con il titolo **NOKK** e lo
stato della connessione (online/offline) e del modello in uso; al centro il
transcript che scorre (messaggi con colori diversi per ruolo: tu, NOKK, shell,
errore) con la risposta che arriva a pezzi; in basso la barra di stato (attività,
tempo, auto-approvazione, modello) e il campo di input con il cursore, dove
Invio invia e le frecce su/giù richiamano la cronologia dei messaggi. Se il
terminale non supporta colori o grafica (variabile `NO_COLOR`, `TERM=dumb` o
output non interattivo), la CLI ripiega automaticamente in modalità testo
semplice, senza cornici né colori.

I dettagli e gli altri tasti sono in `nokk-ink/README.md`.

## MCP

`nokk_mcp.py` espone NOKK come server MCP su stdio con i tool `nokk_health` e
`nokk_chat`.

```json
{
  "mcpServers": {
    "nokk": {
      "command": "python3",
      "args": ["/percorso/nokk_mcp.py"],
      "env": {"NOKK_URL": "https://tuo-nokk.onrender.com"}
    }
  }
}
```

Se un job richiede approvazione, il tool restituisce un errore: l'approvazione
resta un'azione esplicita nella web o nella TUI.

## Rami

| Ramo | Contenuto |
| --- | --- |
| `nokk-cli-unified` | solo client e TUI; funziona con locale e hosting |
| `nokk-cli` | app desktop/locale + client |
| `nokk-cli-hosting` | app hosting (Render/Fly + Supabase) + client |

I rami server restano separati: `AGENTS.md` vieta il merge tra la variante
desktop e quella hosting. Il ramo unificato non è un merge, è il client comune
che parla con entrambi tramite le API HTTP.

## API usate

Il client usa le rotte stabili di NOKK:

- `POST /api/v1/chat`
- `GET /api/v1/jobs/<id>`
- `POST /api/v1/jobs/<id>/approval`

Con una chiave API usa sempre `/api/v1/*`; senza chiave usa le rotte del
browser, comode su un NOKK locale. Le approvazioni dal terminale richiedono una
versione del server che esponga la rotta `/api/v1/jobs/<id>/approval`.

## Aggiornamenti automatici

Il client controlla all'avvio il branch Git corrente e confronta `HEAD` con
`origin`. Se ci sono nuovi commit applica solo un **fast-forward**, senza merge e
senza perdere lavoro locale.

L'aggiornamento viene saltato quando ci sono modifiche non committate, commit
locali non pubblicati, un branch senza remote, Git o rete non disponibili, o
quando cambiano `requirements.txt`/`requirements-tui.txt`. In quel caso
reinstalla le dipendenze e riavvia.

Per controllare o installare manualmente usa `/update` nella CLI o nella TUI.
L'avvio automatico si disattiva con `NOKK_AUTO_UPDATE=0` oppure con
`--no-update`.

## Attività persistenti

Il server conserva i metadati delle richieste in `jobs.json` (o in Supabase
nell'hosting), quindi restano disponibili dopo un riavvio; le attività rimaste
in corso vengono chiuse come fallite. Gli errori transitori del provider
(`408`, `425`, `429`, `5xx`, timeout e connessione interrotta) vengono ritentati
fino a tre volte con attesa crescente, mentre gli errori di autenticazione,
modello o richiesta non vengono ritentati.

Usa `/jobs` per vedere attività recenti, provider, modello, durata, tentativi e
ultimo errore. La stessa lista è disponibile su `GET /api/jobs` e
`GET /api/v1/jobs`.

## Test

```bash
python -m unittest discover -s tests
```

I test del client non richiedono il backend: usano un server simulato e la
test harness headless di Textual.
