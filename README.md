# EnderForge - Magic Tech (Minecraft Bedrock Add-on)

A lightweight Minecraft Bedrock magic-tech add-on that adds a Flux energy system, a craftable Arcane Crystal and the Flux Wand: hold Arcane Crystals to passively charge Flux, then spend it on sneak-teleportation and lightning smite attacks, all with a minimal, low-end-friendly actionbar HUD instead of heavy particle spam.

## Contents (behavior pack `EnderForge_BP`)
- **Arcane Crystal** (`enderforge:arcane_crystal`) - custom item, crafted from amethyst shards, eyes of ender and diamonds (yields 2 per craft).
- **Flux Wand** (`enderforge:flux_wand`) - custom item, crafted from an Arcane Crystal and blaze rods.
- **Flux energy system** (script) - each player stores 0-1000 Flux. Arcane Crystals in your inventory charge Flux passively, shown on your actionbar.
- **Wand abilities** (script):
  - Sneak + Use: teleport to the block you look at (up to 64 blocks, costs 50 Flux).
  - Use (standing): smite up to 5 hostile mobs in front of you with lightning and magic damage (costs 120 Flux).
  - Recharge the wand by crafting Flux Wand + Arcane Crystal.
- **Recipes** for all items, plus a wand recharge recipe.

## Install
1. The platform packs the files into `EnderForge.mcaddon` after a successful build.
2. Open the `.mcaddon` file on any device with Minecraft Bedrock Edition - the game imports it automatically.
3. Create or edit a world, enable the **EnderForge** behavior pack and activate the **Beta APIs** experiment for the scripts.

## Use
1. Craft an **Arcane Crystal**: 4 diamonds + 4 eyes of ender around 1 amethyst shard.
2. Keep crystals in your inventory - Flux charges passively and the actionbar shows your progress.
3. Craft the **Flux Wand**: 2 blaze rods + 1 Arcane Crystal in a diagonal.
4. **Sneak + Use** the wand to teleport to the block you are looking at (50 Flux).
5. **Use** the wand while standing to smite hostile mobs in front of you (120 Flux).
6. If the wand runs low, craft it together with an Arcane Crystal to recharge it.

## Notes
- Textures: the items reference icons (`enderforge_arcane_crystal`, `enderforge_flux_wand`) that must be added as PNG files by hand in a resource pack if you want custom art; without them the game uses fallback rendering.
- A Bedrock add-on cannot speed up your PC. For low-end optimization, lower Render Distance, Fancy Graphics, Particles, and Simulation Distance in the game's Video Settings; this add-on is deliberately light (one script, actionbar HUD only, no particle spam).

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/0f47d2ec-f73c-462e-94ce-55e60588614e?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=0f47d2ec-f73c-462e-94ce-55e60588614e
