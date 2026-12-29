/**
 * Goblin Market — Persistent Goblin Gold & Upgrades System (js/upgrades.js)
 * Exposes `UpgradeStore` backed by `localStorage` with 4 purchasable upgrades
 * (3 ranks each):
 * - boots:   Swift Strider Boots (+12% move speed / rank)
 * - pouch:   Forager's Herb Pouch (+1 starting herb & faster regrowth / rank)
 * - tongue:  Merchant's Silver Tongue (+15% score & gold / rank)
 * - lantern: Chrono Street Lantern (+12s level timer / rank)
 */

const UPGRADE_DEFS = [
  {
    id: "boots",
    name: "Swift Strider Boots",
    icon: "👢",
    desc: "+12% movement speed per rank",
    maxRank: 3,
    costs: [40, 90, 160],
  },
  {
    id: "pouch",
    name: "Forager's Herb Pouch",
    icon: "🌿",
    desc: "+1 starting herb & faster regrowth per rank",
    maxRank: 3,
    costs: [45, 100, 175],
  },
  {
    id: "tongue",
    name: "Merchant's Silver Tongue",
    icon: "🪙",
    desc: "+15% score & Goblin Gold per rank",
    maxRank: 3,
    costs: [50, 110, 190],
  },
  {
    id: "lantern",
    name: "Chrono Street Lantern",
    icon: "🏮",
    desc: "+12s level countdown timer per rank",
    maxRank: 3,
    costs: [55, 120, 210],
  },
];

class UpgradeStore {
  constructor(storageKey = "goblin_market_upgrades_v1") {
    this.storageKey = storageKey;
    this.gold = 0;
    this.ranks = { boots: 0, pouch: 0, tongue: 0, lantern: 0 };
    this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (typeof data.gold === "number" && Number.isFinite(data.gold)) {
        this.gold = Math.max(0, Math.floor(data.gold));
      }
      if (data.ranks && typeof data.ranks === "object") {
        for (const def of UPGRADE_DEFS) {
          const r = parseInt(data.ranks[def.id] || 0, 10);
          this.ranks[def.id] = Number.isFinite(r)
            ? Math.max(0, Math.min(def.maxRank, r))
            : 0;
        }
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  save() {
    try {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify({ gold: this.gold, ranks: this.ranks })
      );
    } catch {
      // Ignore storage errors
    }
  }

  getDefinitions() {
    return UPGRADE_DEFS;
  }

  getRank(id) {
    return this.ranks[id] || 0;
  }

  getNextCost(id) {
    const def = UPGRADE_DEFS.find((d) => d.id === id);
    if (!def) return null;
    const rank = this.getRank(id);
    if (rank >= def.maxRank) return null;
    return def.costs[rank];
  }

  addGold(amount) {
    const val = Math.max(0, Math.round(amount || 0));
    if (val === 0) return this.gold;
    this.gold += val;
    this.save();
    return this.gold;
  }

  purchase(id) {
    const cost = this.getNextCost(id);
    if (cost === null || this.gold < cost) {
      return { ok: false, reason: cost === null ? "maxed" : "funds", gold: this.gold };
    }
    this.gold -= cost;
    this.ranks[id] = (this.ranks[id] || 0) + 1;
    this.save();
    return { ok: true, rank: this.ranks[id], cost, gold: this.gold };
  }

  getSpeedMultiplier() {
    return 1 + this.getRank("boots") * 0.12;
  }

  getBonusStartingHerbs() {
    return this.getRank("pouch");
  }

  getRegrowMultiplier() {
    // 18% faster regrowth per rank, clamped to a safe floor
    return Math.max(0.4, 1 - this.getRank("pouch") * 0.18);
  }

  getRewardMultiplier() {
    return 1 + this.getRank("tongue") * 0.15;
  }

  getBonusTimeSeconds() {
    return this.getRank("lantern") * 12;
  }

  getSummary() {
    return {
      gold: this.gold,
      ranks: { ...this.ranks },
      upgrades: UPGRADE_DEFS.map((d) => ({
        ...d,
        rank: this.getRank(d.id),
        nextCost: this.getNextCost(d.id),
      })),
    };
  }
}

window.UPGRADE_DEFS = UPGRADE_DEFS;
window.UpgradeStore = UpgradeStore;
