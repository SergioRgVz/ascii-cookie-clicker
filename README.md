# ASCII Cookie Clicker

A browser-based Cookie Clicker game with a full ASCII / terminal aesthetic.

## Features

- Clickable ASCII art cookie with glow + flash effects
- Floating `+N` feedback on every click
- Passive cookie production via **Buildings** (Auto Cursor, ASCII Grandma, Cookie Farm, Mine, Factory, Bank, Dough Portal)
- **Upgrades** that unlock based on ownership and total cookies baked
- Scanline CRT overlay for retro feel
- Milestone announcements in the event log

## Running

No build step needed — just open `index.html` in any modern browser:

```bash
# Quick local server (Python 3)
python3 -m http.server 8080
# then visit http://localhost:8080
```

## Project Structure

```
ascii-cookie-clicker/
├── index.html   # Layout & ASCII art markup
├── style.css    # Terminal / CRT theme
└── game.js      # Game state, shop, passive income loop
```
