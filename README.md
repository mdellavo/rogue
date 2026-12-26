# Rogue

A multiplayer roguelike with an asyncio Python backend (FastAPI + WebSockets) and a React/TypeScript canvas frontend.

## Features

- Multiplayer: every connected player shares one world that ticks in real time on the server
- Procedurally generated overworld with cave, dungeon and maze areas reached through doors
- Orcs that wander and fight back, and rise again as skeletons after they are killed; coins, chests, signs, swords, shields, health potions and traps; an inventory with equipment slots
- msgpack-encoded messages over a WebSocket; field of view computed server-side
- Music and tile art served by the backend

## Layout

- `rogue/` – backend (`main.py` app factory, `server.py` HTTP/WebSocket routes, `world.py`, `procgen.py`, `actions.py`, …)
- `data/` – tileset, object definitions, tile graphics and music
- `web/` – React (Create React App) frontend
- `tools/` – one-off helper scripts
- `fabfile.py` – build the frontend and upload it to S3

## Development

Backend (Python 3.12, as in the Dockerfile), listening on port 6543:

```bash
python -m venv venv
./venv/bin/pip install -r requirements.txt
./venv/bin/uvicorn --port 6543 --factory rogue:main.create_app --reload
```

Or with Docker:

```bash
docker compose up --build
```

Frontend (talks to `http://localhost:6543`, set in `web/.env.development`):

```bash
cd web
yarn install
yarn start
```

`/admin` on the backend lists the generated areas and renders their maps.

## Controls

`w/a/s/d` move, `.` enter a door, `p` pick up, `f` attack, `i` inventory, `h` help, `+`/`-` zoom. Click or tap a tile to path-find to it; clicking a monster, box or sign attacks, opens or reads it. Ctrl + scroll wheel also zooms.

## Deploy

```bash
./venv/bin/fab build-web deploy-web   # yarn build, then upload web/build to the rogue.quuux.org S3 bucket
```

The production frontend uses the API at `https://rogue-api.quuux.org` (`web/.env.production`).

## Changelog

[CHANGELOG.md](CHANGELOG.md) is generated from the git history by `scripts/changelog.sh` and regenerated automatically on every push to `master`. Don't edit it by hand.

## Todo

- experience, leaderboard
- ranged weapons, magic
- towns / prefabs / stores
- animations, noises / chat

## Author

Marc DellaVolpe (marc.dellavolpe@gmail.com)

## License

No license has been chosen yet.

## Credits

Artwork from [Dungeon Crawl Stone Soup](https://github.com/crawl/tiles). Music from [Purple Planet](https://www.purple-planet.com/).
