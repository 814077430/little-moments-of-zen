# Little Moments of Zen · 一点点治愈

A bilingual, relaxing HTML5 mini-game collection with 15 levels, including whale barnacle removal, face cleansing, horseshoe care and room organization.

## Run locally

No build step or dependency installation is required. From the repository root:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser. Mouse and touch controls are supported. Audio begins after the first interaction, as required by browser autoplay policies.

## Project structure

- `index.html` — game shell and primary UI
- `game.js` — core gameplay and audio
- `extra.js` — additional levels and interactions
- `levels.css` — level-specific styles
- `release.js` — localization and optional publisher SDK hooks
- `*.webp` — original game scene assets

## Release notes

This source reflects the published game version with the first-interaction audio fix. The web version selects the language according to the browser and allows manual switching. For the CrazyGames Basic Launch submission, default to English and package the game files with index.html at the ZIP root. Platform review and complete independent desktop/mobile QA are still pending.

Play the current web version: https://whale-spa-blue.alightpond262144.chatgpt.site

No open-source license has been granted.
