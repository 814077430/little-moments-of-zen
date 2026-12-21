# Little Moments of Zen · 一点点治愈

A relaxing, multilingual HTML5 mini-game collection with 30 levels, a gently animated whale welcome screen, and soothing ambient audio. Includes animal care, cleaning, organizing, gardening, repairs, and cake decorating.

## Run locally

No build step or dependency installation is required. From the repository root:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser. Mouse and touch controls are supported. Audio begins after the Start or Continue gesture, respecting browser autoplay restrictions. Choose Chinese, English, or Russian in the language menu.

## Source and release

- `index.html`, `game.js`, `extra.js`, `expansion.js`, `levels.css`: game and 30 levels.
- `welcome.js`, `welcome.css`: animated welcome page, music, and navigation.
- `site-start.js`, `release.js`: standalone storage, localization, and game lifecycle.
- `*.webp`, `thumbs/`: original scenes and level thumbnails.
- `platforms/playgama/`: platform-specific overrides and reproducible ZIP packaging. Run `python3 platforms/playgama/build.py` from the repository root to produce the Playgama build ZIP.

## Version 2.2.0

Improved touchscreen visibility: offset tool aiming, release-triggered pimple and barnacle animations, lifted drag objects and vibration feedback where supported. Desktop mouse handling remains available.

## Version 2.1.0

30 levels, new welcome screen, continue and resume, three languages, and compatible existing completion records. The Playgama edition uses Bridge SDK storage, game-ready and analytics messages, pause/audio lifecycle integration, and interstitials at natural level transitions.

Play the current web version: https://whale-spa-blue.alightpond262144.chatgpt.site

No open-source license has been granted.
