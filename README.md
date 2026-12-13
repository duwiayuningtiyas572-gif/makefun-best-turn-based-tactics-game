# makefun-best-turn-based-tactics-game

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/duwiayuningtiyas572-gif/makefun-best-turn-based-tactics-game/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/duwiayuningtiyas572-gif/makefun-best-turn-based-tactics-game/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**EMBERFALL TACTICS** — a complete, original turn-based tactics game. Lead six Emberwardens (Vanguard, Ranger, Embermage, Cleric) against the Cinderfiend horde across three missions on a volcanic frontier. The sharp mechanic: high ground (+25% damage) and flanking (+15% damage) reward positioning, and every class has a unique ability — Shieldwall, Volley, Ignite, Mend — that changes the plan. Grid, move/attack overlays, damage preview with hit chance, turn order bar, battle log, hazards (lava, forest cover, black water), particles, synth sound, and a three-mission campaign with victory and defeat screens. Playable with mouse and keyboard, fully offline from static files.

## Run it

```sh
python3 -m http.server 8000 --directory game
```

Then open http://localhost:8000/ in a desktop browser. No build step, no network requests.

- `?shot=1..4` stages a deterministic screenshot scene.
- `?autoplay=1` plays a mission hands-free until victory or defeat.
- `?mission=2` or `?mission=3` jumps to a later mission.

---

<sub>Entered on [make.fun](https://make.fun/?ref=duwi-ayuningtiyas&utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
