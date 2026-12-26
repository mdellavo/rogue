# AGENTS.md

Guidance for coding agents working in this repo.

## What this is

A multiplayer roguelike. The Python backend (FastAPI, `rogue/`) owns all game state: it generates the world at startup, ticks it in an asyncio loop and streams msgpack frames to each player over the `/session` WebSocket. The React/TypeScript frontend (`web/`, Create React App) renders frames on a canvas and sends player actions.

## Layout

- `rogue/main.py` – `create_app()` factory: seeds RNG, builds the world, starts the tick loop
- `rogue/server.py` – HTTP routes (`/`, `/asset/...`, `/admin`, `/admin/map/{id}`), WebSocket session, action dispatcher (`@dispatcher.register("<action>")`)
- `rogue/world.py`, `procgen.py`, `actions.py`, `actor.py`, `npcs.py`, `objects.py`, `tiles.py` – game model
- `data/` – `tileset.yaml`, `objects.yaml`, `gfx/tiles.png`, `music/`
- `web/src/` – `DataStore.tsx` (connection + protocol), `GameView.tsx` (input), `Renderer.tsx`, `Dialogs.tsx`
- `tools/` – ad hoc scripts (`print_dungeon.py` is currently out of date with `procgen`)

## Commands

Backend (Python 3.12 per the Dockerfile):

```bash
python -m venv venv && ./venv/bin/pip install -r requirements.txt
./venv/bin/uvicorn --port 6543 --factory rogue:main.create_app --reload
./venv/bin/flake8 rogue tools fabfile.py     # config in .flake8 (E501 ignored)
docker compose up --build                    # same server in a container on :6543
```

`python -m rogue` does not work (there is no `__main__.py`). On Python newer than 3.12, `bson` fails to build; it is not imported anywhere.

Frontend:

```bash
cd web && yarn install && yarn start   # dev server, API at http://localhost:6543
yarn build                             # production build into web/build
```

There are no automated tests in either part. CI only deploys the GitHub Pages site in `docs/`.

## Conventions

- 4-space Python, 2-space TS/JS, LF, final newline (`.editorconfig`)
- Game objects are dataclasses; new player actions need an `Action` subclass in `actions.py` and a handler registered in `server.py`, plus the matching `Action` enum entry in `web/src/DataStore.tsx`
- Keep the wire format (msgpack dicts with `action`, `_event`, `_id`) in sync between `server.py` and `DataStore.tsx`
- `web/` has both `yarn.lock` (current) and `package-lock.json` (stale); use yarn

## Verifying a change

1. Start the backend and check `curl localhost:6543/` returns `"status": "ok"`.
2. Open `/admin` and a map under `/admin/map/<id>`.
3. Run flake8 on touched files; avoid adding new warnings.
4. For gameplay or protocol changes, run the frontend and play: move, pick up, attack, enter a door.

## Changelog

`CHANGELOG.md` is maintained by hand. For notable changes, add a short past-tense bullet under today's date (`## YYYY-MM-DD`, newest first), creating the heading if needed.

## Safety

- Never commit secrets: AWS credentials for `fab deploy-web` come from the environment / `~/.aws`, and `.env*.local` files stay untracked.
- `fab deploy-web` uploads to a live S3 bucket; don't run it unless asked.
- `/admin` has no authentication; don't expose more state through it.
- Default branch is `master`; work on a branch and open a PR.
