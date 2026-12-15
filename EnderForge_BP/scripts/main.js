import { world, system, EntityDamageCause } from "@minecraft/server";

// ---------- Flux energy system ----------
// Flux is stored in each player's dynamic properties (0..1000).
// Nearby Arcane Crystals in the player inventory slowly charge Flux.

const MAX_FLUX = 1000;
const CRYSTAL_CHARGE = 5;      // Flux per crystal per tick-cycle
const WAND_COST_TELEPORT = 50;
const WAND_COST_SMITE = 120;
const SMITE_RANGE = 32;

function getFlux(player) {
  if (!player.hasProperty("enderforge:flux")) return 0;
  const v = player.getProperty("enderforge:flux");
  return typeof v === "number" ? v : 0;
}

function setFlux(player, value) {
  const v = Math.max(0, Math.min(MAX_FLUX, Math.round(value)));
  player.setProperty("enderforge:flux", v);
  return v;
}

function bar(flux) {
  const filled = Math.round((flux / MAX_FLUX) * 10);
  return "\u00A7b[" + "|".repeat(filled) + "\u00A77" + "-".repeat(10 - filled) + "\u00A7r\u00A7b] " + flux + "/" + MAX_FLUX;
}

// Passive: count crystals in inventory, charge Flux, update actionbar.
system.runInterval(() => {
  for (const player of world.getPlayers()) {
    let crystals = 0;
    const inv = player.getComponent("inventory");
    if (inv) {
      const container = inv.container;
      for (let i = 0; i < container.size; i++) {
        const item = container.getItem(i);
        if (item && item.typeId === "enderforge:arcane_crystal") crystals += item.amount;
      }
    }
    let flux = getFlux(player);
    if (crystals > 0 && flux < MAX_FLUX) {
      flux = setFlux(player, flux + Math.min(crystals, 8) * CRYSTAL_CHARGE);
    }
    // Light HUD, only on actionbar (cheap for low-end PCs)
    player.onScreenDisplay.setActionBar(bar(flux) + (crystals > 0 ? " \u00A7d+" + crystals + "\u27E8" : ""));
  }
}, 20);

// ---------- Flux Wand abilities ----------
// Sneak + use: teleport to the block you look at (50 Flux).
// Stand and use (no sneak): smite nearby hostile mobs with a Flux bolt (120 Flux).

function countHeld(player, typeId) {
  const inv = player.getComponent("inventory");
  if (!inv) return 0;
  const container = inv.container;
  for (let i = 0; i < container.size; i++) {
    const item = container.getItem(i);
    if (item && item.typeId === typeId) return item.amount;
  }
  return 0;
}

function consumeHeld(player, typeId, amount) {
  const inv = player.getComponent("inventory");
  const container = inv.container;
  for (let i = 0; i < container.size; i++) {
    const item = container.getItem(i);
    if (item && item.typeId === typeId) {
      const take = Math.min(amount, item.amount);
      if (take === item.amount) container.setItem(i, undefined);
      else { item.amount -= take; container.setItem(i, item); }
      amount -= take;
      if (amount <= 0) return true;
    }
  }
  return amount <= 0;
}

world.afterEvents.itemUse.subscribe((ev) => {
  const player = ev.source;
  if (ev.itemStack.typeId !== "enderforge:flux_wand") return;

  const flux = getFlux(player);
  const look = player.getBlockFromViewDirection({ maxDistance: 64 });
  const sneaking = player.isSneaking;

  if (sneaking) {
    // Teleport
    if (flux < WAND_COST_TELEPORT) {
      player.onScreenDisplay.setActionBar("\u00A7cNot enough Flux: need " + WAND_COST_TELEPORT);
      return;
    }
    if (!look || !look.block) {
      player.onScreenDisplay.setActionBar("\u00A7cNo block in sight to teleport to.");
      return;
    }
    const loc = look.block.location;
    system.run(() => {
      player.teleport({ x: loc.x + 0.5, y: loc.y + 1, z: loc.z + 0.5 });
      player.playSound("mob.endermen.portal");
      const newFlux = setFlux(player, flux - WAND_COST_TELEPORT);
      player.onScreenDisplay.setActionBar("\u00A75Teleported! " + bar(newFlux));
    });
  } else {
    // Smite hostile mobs nearby
    if (flux < WAND_COST_SMITE) {
      player.onScreenDisplay.setActionBar("\u00A7cNot enough Flux: need " + WAND_COST_SMITE);
      return;
    }
    const eye = player.getHeadLocation();
    const dir = player.getViewDirection();
    let hit = 0;
    for (const dim of [player.dimension]) {
      const entities = dim.getEntities({ location: eye, maxDistance: SMITE_RANGE, excludeTypes: ["minecraft:player"] });
      for (const e of entities) {
        if (e.typeId === "enderforge:flux_wand") continue;
        const fam = e.getComponent("minecraft:type_family");
        if (!fam || !fam.getTags().includes("monster")) continue;
        // Only mobs roughly in front of the player
        const to = e.location;
        const dx = to.x - eye.x, dy = to.y - eye.y, dz = to.z - eye.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const dot = (dx * dir.x + dy * dir.y + dz * dir.z) / dist;
        if (dot < 0.3) continue;
        system.run(() => {
          e.dimension.spawnParticle("minecraft:huge_explosion_emitter", e.location);
          e.dimension.spawnEntity("minecraft:lightning_bolt", e.location);
          e.applyDamage(12, { cause: EntityDamageCause.magic, damagingEntity: player });
        });
        hit++;
        if (hit >= 5) break;
      }
    }
    if (hit > 0) {
      const newFlux = setFlux(player, flux - WAND_COST_SMITE);
      player.onScreenDisplay.setActionBar("\u00A75Flux bolt hit " + hit + " target(s)! " + bar(newFlux));
      player.playSound("beacon.activate");
    } else {
      player.onScreenDisplay.setActionBar("\u00A7cNo hostile mobs in front of you.");
    }
  }
});

// Welcome message for new worlds / players
world.afterEvents.playerSpawn.subscribe((ev) => {
  if (!ev.initialSpawn) return;
  system.runTimeout(() => {
    ev.player.sendMessage("\u00A7d\u00A7l[EnderForge]\u00A7r Craft an \u00A7bArcane Crystal\u00A7r (amethyst + eyes + diamonds) to charge your \u00A75Flux\u00A7r. Craft the \u00A75Flux Wand\u00A7r and: \u00A7eSneak+Use\u00A7r = teleport, \u00A7eUse\u00A7r = smite hostiles.");
  }, 60);
});
