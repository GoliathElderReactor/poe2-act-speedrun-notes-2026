# Developer notes

## What this companion is

A read-only desktop reference for Path of Exile 2 act speedruns. It holds three
data sets:

- **Act routes** — the step order for each act, the zones the route leaves out
  and the swap point where the build changes setup.
- **Gem vendor map** — the vendors that sell gems in each act and the stock the
  route buys from them.
- **Class notes** — the route lines that differ per class, plus the gems the
  route keeps for that class.

The companion never reads game memory, never attaches to the game process and
never writes to the game folder. The Python process only serves the snapshot;
the React window only renders it.

## Where the data comes from

The routes, vendor rows and class notes are **community-sourced**. They follow
the route shape that the speedrun community posts after a league start: act
order, skip list, swap points and the vendor detour. The snapshot in
`src/backend/` was written by hand from those posts and then trimmed to the
steps that matter for a text companion.

Vendor names and stock are a PoE-flavoured snapshot, not a live export. Treat
them as a route hint, not as a price list.

## Updating after a patch

1. Run a fresh act in game with the new patch and note the quest order.
2. Change `_ROUTE_DATA` in `src/backend/act_router.py`:
   - `quest_order` keeps the step text in walk order.
   - `zones_to_skip` keeps only zones that a full route can drop.
   - `swap_point` is one line: when and what to swap.
3. Update `_CLASS_SWAPS` for the classes whose swap moved.
4. Change `_VENDOR_DATA` in `src/backend/gem_vendor_map.py` for vendor stock.
5. Change `_NOTES_DATA` in `src/backend/class_notes.py` for class lines.
6. Run the checks:

   ```
   python -m py_compile src/backend/*.py
   python src/backend/main.py --summary
   ```

7. Start the API and open the window:

   ```
   python src/backend/main.py
   cd src/ui
   npm install
   npm run dev
   ```

## API

The backend listens on `127.0.0.1:8825` and answers JSON:

| Route | Query | Result |
| --- | --- | --- |
| `/api/health` | — | status and version |
| `/api/route` | `act`, `class` | act route with the class swap note |
| `/api/gems` | `act` | vendor rows for one act |
| `/api/classes` | — | acts, class roster, legacy flags, vendor count |
| `/api/notes` | `class` | route notes and key gems |

An act outside 1-6 answers `400`. A class name outside the roster falls back to
the shared route; `/api/notes` answers `404` for an unknown name.

## Limits

- **The optimal route moves with balance.** A damage nerf can turn a skipped
  zone into a required one, and a buff can move the swap point one act earlier.
  Re-check the route after every balance patch instead of trusting the snapshot.
- **Vendor stock is a snapshot.** A patch can add, remove or move a vendor row.
- **Class notes are route notes.** They describe what the route keeps, not a
  full build guide, and they do not cover every ascendancy choice.
- **No live data.** The companion does not read the game client, the ladder or
  any trade site. Everything comes from the local snapshot.
- **Route accuracy depends on RNG.** Layouts differ per run, so a skip list is a
  target, not a guarantee.

## Style rules for this repository

- Python stays on the standard library.
- All identifiers avoid the words that the project rules forbid.
- Comments and docs are in English.
- No key, token, address or personal data is stored anywhere.
