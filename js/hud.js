/**
 * Goblin Market — Homepage Overlay & HUD Controller (js/hud.js)
 * Manages the fullscreen Homepage overlay with tabs for:
 * - Image Tutorial (3 illustrated anime canvas cards)
 * - Levels (1–7)
 * - Upgrades (persistent Goblin Gold shop)
 */

class MarketHUD {
  constructor(game) {
    this.game = game;
    this.overlay = document.getElementById("home-overlay");
    this.tabs = Array.from(document.querySelectorAll(".home-tab"));
    this.panels = {
      tutorial: document.getElementById("tab-tutorial"),
      levels: document.getElementById("tab-levels"),
      upgrades: document.getElementById("tab-upgrades"),
    };
    this.levelsGrid = document.getElementById("home-levels-grid");
    this.upgradesList = document.getElementById("home-upgrades-list");
    this.playBtn = document.getElementById("btn-home-play");

    this._bind();
    this.renderTutorials();
    this.renderLevels();
    this.renderUpgrades();
  }

  _bind() {
    this.tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        this.setTab(tab.getAttribute("data-tab"));
      });
    });

    if (this.playBtn) {
      this.playBtn.addEventListener("click", () => {
        this.hide();
        if (this.game && this.game.audio) this.game.audio.ensureContext();
      });
    }
  }

  setTab(tabId) {
    this.tabs.forEach((t) =>
      t.classList.toggle("is-active", t.getAttribute("data-tab") === tabId)
    );
    Object.entries(this.panels).forEach(([key, el]) => {
      if (el) el.hidden = key !== tabId;
    });
    if (tabId === "tutorial") this.renderTutorials();
    if (tabId === "levels") this.renderLevels();
    if (tabId === "upgrades") this.renderUpgrades();
  }

  show(tabId = "tutorial") {
    if (!this.overlay) return;
    this.overlay.hidden = false;
    this.setTab(tabId);
  }

  hide() {
    if (!this.overlay) return;
    this.overlay.hidden = true;
  }

  renderTutorials() {
    if (typeof window.renderTutorialCard !== "function") return;
    [0, 1, 2].forEach((idx) => {
      const c = document.getElementById(`tut-card-${idx}`);
      if (c) window.renderTutorialCard(c, idx);
    });
  }

  renderLevels() {
    if (!this.levelsGrid || !this.game) return;
    const defs = Object.values(this.game.levels || {});
    this.levelsGrid.innerHTML = defs
      .map((def) => {
        const unlocked = this.game.isLevelUnlocked(def.id);
        return `<button class="rpg-btn level-tile ${unlocked ? "" : "is-locked"}" type="button" data-level="${def.id}" ${unlocked ? "" : "disabled"}>
          <span class="level-num">LVL ${def.id}</span>
          <span class="level-name">${def.name}</span>
          <span class="level-reward">${unlocked ? `Reward: ${def.goldReward || 50 * def.id}g` : "🔒 Locked"}</span>
        </button>`;
      })
      .join("");

    this.levelsGrid.querySelectorAll("[data-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const num = parseInt(btn.getAttribute("data-level"), 10);
        if (this.game.selectLevel(num)) {
          this.hide();
        }
      });
    });
  }

  renderUpgrades() {
    if (!this.upgradesList || !this.game || !this.game.upgrades) return;
    const summary = this.game.upgrades.getSummary();
    this.upgradesList.innerHTML = `<div class="upgrade-gold-banner">Goblin Gold: <strong>${summary.gold}g</strong></div>
      <div class="upgrade-list">${summary.upgrades
        .map(
          (u) => `<div class="upgrade-row">
            <div class="upgrade-info">
              <span class="upgrade-icon">${u.icon}</span>
              <div>
                <div class="upgrade-name">${u.name}<span class="upgrade-rank">Rank ${u.rank}/${u.maxRank}</span></div>
                <div class="upgrade-desc">${u.desc}</div>
              </div>
            </div>
            <button class="rpg-btn rpg-btn-primary" type="button" data-home-buy="${u.id}" ${
              u.nextCost === null || summary.gold < u.nextCost ? "disabled" : ""
            }>${u.nextCost === null ? "MAX" : `${u.nextCost}g`}</button>
          </div>`
        )
        .join("")}</div>`;

    this.upgradesList.querySelectorAll("[data-home-buy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.game.purchaseUpgrade(btn.getAttribute("data-home-buy"));
        this.renderUpgrades();
      });
    });
  }
}

window.MarketHUD = MarketHUD;
