# PlaySphere - Handoff README

PlaySphere is a vanilla HTML/CSS/JS wellness-gaming website (no build step, no backend, no frameworks).
Fantasy RPG look, dark/light themes, responsive, reduced-motion support.

## Run it (Laragon)
1. Put this folder at `D:\laragon\www\playspheree` (or any folder under Laragon's `www`).
2. Start Laragon (Apache). Open: http://localhost/playspheree/ (two e's: `playsphere/PlaySphere` is an older copy)
Always use http://, not file:// (games run in iframes and post results to the page).

## Folder structure
```
PlaySphere/
  index.html  about.html  community.html  profile.html  games.html
  css/style.css                  all styles
  js/
    main.js                      CENTRAL PROGRESSION (PS object), nav, quests, badges, leaderboard, theme, toasts
    catalog.js                   the 24-game catalogue (ids, categories, goals, flags)
    games.js                     Game Library page: filters, search, launcher, completion validation
    profile.js                   Profile / Personal Dashboard, Rewards Vault, settings
    avatar.js, studio.js         character collection and saving + Avatar Studio (styles: css/studio.css)
    showcase.js                  Immersive mode: full-screen showcase of the Studio preview (plain HTML/CSS)
    companion.js                 companion widget on Home
  games/                         24 game HTML files + ps-bridge.js (completion bridge)
  assets/                        avatars/characters/ (the art in use); avatars/*.png, avatars/original/, avatar/, avatar-layers/, avatar3d/ (earlier art, kept but no longer loaded), icons/, images/
  docs/                          layer-system.md, aurelia-layer-spec.md, art-kit/ guide images
```

## Where things live
- **Game Library:** `games.html` + `js/games.js` + `js/catalog.js`; Home (`index.html`) also lists all 24 cards.
- **Central progression:** `js/main.js` (`PS` object, saved in localStorage key `ps_state2`): XP, PTS, level (1 per 1000 XP), ledger, sessions, quests, badges.
- **Completion bridge:** `games/ps-bridge.js` is loaded by every game and posts `{psgame:1,type:'complete',game,score,n}` to the parent. `js/games.js` accepts it only if it comes from its own game iframe, for the open game, at least 8 s after load, and not within 60 s of the previous completion of that game. `PS.completeGame` pays +150 XP / +75 PTS once per game per day (max 6 rewarded games/day). Opening a game is never rewarded.
- **Avatar Studio:** `js/studio.js` + `css/studio.css` on top of `js/avatar.js`, inline in `profile.html#avatar` (tabs: Characters, Glow, Backdrop). 40 complete characters, listed in `AVATARS` (`js/avatar.js`), art in `assets/avatars/characters/`. No colour, hair or accessory editing. UI says Glow / Backdrop; code and saved data say aura / realm. `js/showcase.js` is Immersive mode and draws the same preview. Sources and files left out: `docs/character-collection.md`.
- **Daily Challenges:** `QUESTS` in `js/main.js` (shown on Home). **Achievements:** `BADGES` in `js/main.js`. **Rewards Vault:** `VAULT` in `js/profile.js` (Profile page, spends PTS via `PS.spend`).
- **Leaderboard / Community:** `community.html`; demo players are tagged DEMO, only the "You" row is real.

## External dependencies / services
- Google Fonts (all pages and games). Tailwind via CDN in Cyber-Recon, Bingo, Snaker.io, Tic-Tac-Toe, World Flags Quiz.
- jsDelivr scripts in Lantern Fist, Last Delivery, Till Town; cdnjs in Star Circuit.
- PeerJS (unpkg) for online 2-player in 8-Ball Pool, Connect Four, Ping Pong. Firebase for online Tic-Tac-Toe. **Online modes were not tested**; solo/AI modes do not need them.
- World Flags Quiz has an optional Y8 embed button (needs internet).
- No paid services, no API keys, no secrets are in this project.

## Status, testing and known limitations
- **All 24 games are integrated and load in the launcher.** NOT all 24 real win paths have been individually verified.
  - Verified by real play through the UI: Tic-Tac-Toe (win vs Easy AI), Match It Up (all pairs).
  - Verified by calling the game's own win/lose functions: Pac-Man. Reward, duplicate and forged-message protection verified with the launcher.
  - Hooks are inserted but NOT play-tested: Snake (500 pts), Bull Rush (1500), Block Blast (500+ at game over), Candy Crush (level clear), Bingo, 8-Ball Pool, Liquid Sort, Lantern Fist (Arcade win), Clatter Street, Feather Rally, Star Circuit (1st place, single player), Till Town (profitable day). 2048, Clumsy Bird (25+), Connect Four, Ping Pong, World Flags Quiz, Sudoku, Cyber-Recon and Last Delivery rely on the games' own result events and were not played to a win.
  - Win thresholds for Snake, Bull Rush, Block Blast and Clumsy Bird are design choices, not original game win states.
  - Snaker.io has no completion event: it plays but is marked "No rewards yet".
- `games/tic-tac-toe.html` was missing its scoreboard HTML in the supplied file; a small block and null-guards were added. `games/2048.html` had stray trailing text removed. Otherwise games are unmodified except for the `ps-bridge.js` script tag and the few one-line completion hooks.
- **Avatar Studio:** tested in one Chromium browser at emulated sizes only; not on real phones, Safari or Firefox.
- Not tested: midnight daily reset, the 6-game daily cap, Leaderboard weekly/monthly tabs differences, online multiplayer, every game on mobile.
- Player data lives only in the browser's localStorage (`ps_state2`); nothing is sent anywhere.