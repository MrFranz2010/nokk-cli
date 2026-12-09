# Istruzioni per chi lavora su NOKK Terminal

Questo repository contiene **solo** il client da terminale di NOKK: la CLI a
righe (`nokk_cli.py`), la TUI a pannelli (`nokk_tui.py`), il client Ink in
`nokk-ink/` e il server MCP `nokk_mcp.py`.

Il server NOKK vive nel repository `ai` (<https://github.com/MrFranz2010/ai>):
non aggiungere qui file del server e non modificare l'API. Il client usa le
rotte esistenti (`/api/chat`, `/api/jobs/{id}`, `/api/v1/`, `/api/health`).

- Configurazione: `~/.config/nokk/cli.json` (permessi 600). Non inserire chiavi
  API, password o altri segreti nel repository.
- Test: `python -m unittest discover -s tests`.
- La TUI richiede `textual`; senza, il client usa la modalità a righe.
