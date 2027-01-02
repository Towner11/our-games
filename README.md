# Rainbow Games Club

Free games for kids. No ads, no purchases, no accounts, no tracking.

Open the games page once on Wi-Fi, add it to the iPad Home Screen, and they work offline.

- `docs/` is the finished website.
- `games/` holds each game, and `node build.mjs` packs them into `docs/`.
- `voices/`, `sounds/` and `art/` hold the recorded voices, the music and sounds, and the bigger pictures. Both build scripts stop if one that a game needs is missing.
- To change a game without Node, edit its page in `games/` and run `python3 pack.py`.
- Notices for the open-licensed parts are in `docs/licenses.txt`.
- The music and sound effects in `sounds/` (and each game's `sounds.js`) are not covered by the MIT licence. Please don't reuse them outside the games or share them as a sound library.
