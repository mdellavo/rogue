# Changelog

Notable changes by date. Add an entry under the date when you make a notable change.

## 2026-12-26

- Rewrote the README and added AGENTS.md, this changelog and a GitHub Pages landing page in `docs/`
- Fixed the admin map render crashing on current Pillow and unknown asset types returning a server error instead of 404
- Fixed the Dockerfile's unbuffered-output setting and broadened `.gitignore`
- Licensed the project under the GNU General Public License v3.0 or later
- Moved the frontend from Create React App to Vite with React 19 and a single npm lockfile, clearing all npm audit advisories
- Fixed frontend type errors, including a stray character in the data store and the explored map not being drawn
- Pinned Python dependencies and removed unused packages
- Added CI (flake8, backend smoke test, frontend build) and weekly Dependabot updates, and updated GitHub Actions to current versions

## 2026-12-02

- Split the frontend's single `App.tsx` into data store, game view, renderer, dialog and utility modules
- Mounted the source into the container in `docker-compose.yaml`
- Committed pending server and world work in progress

## 2024-05-04

- Fixed the build and the Docker image

## 2024-05-02

- Fixed assorted issues

## 2022-11-26

- Made a batch of updates, reformatted the code and added an editorconfig

## 2022-08-11

- Fixed msgpack handling

## 2022-06-28

- Fixed assorted issues

## 2022-06-01

- Finished porting the frontend to TypeScript

## 2022-05-20

- Started porting the frontend to TypeScript
- Added HTTPS handling
- Removed an extra socket close

## 2021-08-04

- Ported the backend to FastAPI

## 2021-08-02

- Switched to async frame sending

## 2020-05-03

- Made minor changes

## 2020-05-02

- Made minor changes

## 2019-12-02

- Enabled monsters
- Adjusted the size of the game display

## 2019-11-17

- Fixed pathfinding
- Fixed assorted issues and cleaned up code

## 2019-11-16

- Added boxes and signs

## 2019-11-10

- Added autotiling
- Fixed rendering and server issues and added a guard

## 2019-10-30

- Added zoom
- Added offscreen rendering

## 2019-10-26

- Added reviving of killed monsters as skeletons
- Tweaked NPC behavior

## 2019-10-22

- Fixed an issue

## 2019-10-21

- Added a context menu
- NPCs now pick up items
- Fixed dungeon generation and the admin page

## 2019-10-20

- Added bones

## 2019-10-19

- Added traps
- Added messaging

## 2019-10-16

- Fixed the progress bar

## 2019-10-14

- Added indexed object lookups
- Fixed click handling and JavaScript issues
- Fixed lint warnings

## 2019-10-11

- Fixed waypoints

## 2019-10-09

- Added scaling

## 2019-10-07

- Changed logging

## 2019-10-06

- Added an admin page and a large GUI update
- Added touch events and improved key handling
- Added attacking at waypoints
- Resized whole tiles

## 2019-10-05

- Made a large update to rendering

## 2019-09-16

- Cleared the minimap when entering an area

## 2019-09-13

- Added area IDs
- Fixed frames always sending unexplored tiles

## 2019-09-04

- Passed the tilemap to the client

## 2019-08-30

- Added command-line arguments

## 2019-08-29

- Added a minimap

## 2019-08-16

- Added settings storage
- Added a leave-page warning while connected
- Fixed dungeons and CSS

## 2019-08-14

- Fixed Docker setup

## 2019-08-12

- Added a progress bar and a player dialog
- Added reviving
- Fixed tile loading

## 2019-05-22

- Added maze generation

## 2019-05-02

- Fixed assorted issues

## 2019-04-27

- Improved actions

## 2019-04-19

- Fixed actions and cleaned up code

## 2019-04-17

- Added waypoints and reworked movement

## 2019-03-24

- Added pathfinding

## 2019-03-19

- Added energy

## 2019-03-14

- Switched to action-based turns

## 2019-02-24

- Added a fabfile for deployment
- Added audio cues

## 2019-02-23

- Added a dungeon generator

## 2019-02-21

- Added a join screen and music

## 2019-02-20

- Cleaned up code

## 2019-02-17

- Added items and health potions
- Added music
- Added a tiles API and tile cache
- Fixed socket closing and names

## 2019-02-16

- Added an updater
- Adjusted wording

## 2019-02-15

- Cleaned up code

## 2019-02-12

- Added weapons and armor

## 2019-02-09

- Made updates and fixes

## 2019-02-07

- Added NPC attacking
- Added a footer

## 2019-02-05

- Only active areas are ticked

## 2019-02-04

- Added cave generation
- Added stats and an FPS display
- Added messaging and logging

## 2019-02-03

- Added health and battle
- Enhanced the UI

## 2019-02-02

- Added notices and attacking

## 2019-02-01

- Added a basic melee attack
- Fixed sessions and refactored the GUI

## 2019-01-29

- Added static tiles

## 2019-01-28

- Made a minor fix

## 2019-01-26

- Made input faster

## 2019-01-25

- Added deployment and requirements

## 2019-01-23

- Added the web client

## 2019-01-06

- Added an inventory, items and coins

## 2018-12-31

- Added doors and exits

## 2018-12-30

- Added doors, caves and entering areas

## 2018-12-28

- Added areas

## 2018-12-26

- Added procedural generation

## 2018-12-16

- Added field of view and exploring
- Fixed object drawing

## 2018-12-11

- Initial import with movement, NPCs, a world tick and blocking
