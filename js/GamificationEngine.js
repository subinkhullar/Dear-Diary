// FILE 7: js/GamificationEngine.js
// © Copyright 2026 Subin Khullar. All rights reserved.

class GamificationEngine {
  constructor(storageService, toastCallback) {
    this.storage = storageService;
    this.notifyToast = toastCallback;
    this.categories = [
      'Writing Warrior',
      'Reflection Master',
      'Growth Champion',
      'Habit Hero',
      'Life Explorer',
      'Memory Guardian',
      'Knowledge Architect',
      'Consistency King'
    ];
    this.catalog = this._buildCatalog();
    this.state = { id: 'main', xp: 0, unlocked: [] };
  }

  _buildCatalog() {
    const items = [];
    this.categories.forEach((category, catIdx) => {
      for (let tier = 1; tier <= 27; tier++) {
        items.push({
          id: `ach_${catIdx}_${tier}`,
          category,
          title: `${category.split(' ')[0]} Tier ${tier}`,
          desc: `Reach milestone #${tier} in ${category}`,
          xpRequired: (catIdx * 50) + (tier * 45)
        });
      }
    });
    return items;
  }

  async load() {
    const records = await this.storage.getAll('gamification');
    if (records.length > 0) {
      this.state = records[0];
    }
    this.render();
  }

  getLevelInfo(xp) {
    const level = Math.min(500, Math.floor(Math.sqrt(xp / 25)) + 1);
    const currentLevelXp = Math.pow(level - 1, 2) * 25;
    const nextLevelXp = Math.pow(level, 2) * 25;
    const denominator = Math.max(1, nextLevelXp - currentLevelXp);
    const pct = Math.min(100, Math.max(4, Math.round(((xp - currentLevelXp) / denominator) * 100)));
    const ranks = [
      'Life Initiate',
      'Thought Seeker',
      'Memory Keeper',
      'Mind Architect',
      'Wisdom Sage',
      'Life Legend'
    ];
    const rank = ranks[Math.min(ranks.length - 1, Math.floor(level / 85))];
    return { level, rank, nextLevelXp, pct };
  }

  async addXP(amount, reason = 'Activity') {
    const prevLevel = this.getLevelInfo(this.state.xp).level;
    this.state.xp += amount;

    let newlyUnlocked = 0;
    this.catalog.forEach((ach) => {
      if (this.state.xp >= ach.xpRequired && !this.state.unlocked.includes(ach.id)) {
        this.state.unlocked.push(ach.id);
        newlyUnlocked++;
      }
    });

    await this.storage.put('gamification', this.state);

    const newLevel = this.getLevelInfo(this.state.xp).level;
    if (this.notifyToast) {
      this.notifyToast(`✨ +${amount} XP (${reason})`);
      if (newLevel > prevLevel) {
        this.notifyToast(`🎉 LEVEL UP! You reached Level ${newLevel}!`);
      }
      if (newlyUnlocked > 0) {
        this.notifyToast(`🏆 Unlocked ${newlyUnlocked} new Achievement(s)!`);
      }
    }

    this.render();
  }

  render() {
    const info = this.getLevelInfo(this.state.xp);
    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText('dashLevelPill', `Level ${info.level} • ${info.rank}`);
    setText('dashXP', `${this.state.xp} XP`);
    setText('gamiLevelTitle', `Level ${info.level} — ${info.rank}`);
    setText('gamiXpText', `${this.state.xp} / ${info.nextLevelXp} XP to Level ${Math.min(500, info.level + 1)}`);
    setText('gamiBadgeCount', `${this.state.unlocked.length} / ${this.catalog.length} Unlocked`);

    const dashBar = document.getElementById('dashXPBar');
    if (dashBar) dashBar.style.width = `${info.pct}%`;

    const gamiBar = document.getElementById('gamiXpBar');
    if (gamiBar) gamiBar.style.width = `${info.pct}%`;

    this.renderGallery();
  }

  renderGallery() {
    const grid = document.getElementById('achievementGrid');
    if (!grid) return;

    const catFilter = document.getElementById('achCatFilter')?.value || 'all';
    const items = this.catalog.filter((a) => catFilter === 'all' || a.category === catFilter);

    grid.innerHTML = items.map((a) => {
      const unlocked = this.state.unlocked.includes(a.id);
      return `
        <div class="card" style="padding:12px;opacity:${unlocked ? 1 : 0.48};border-color:${unlocked ? 'var(--accent)' : 'var(--card-border)'}">
          <div style="font-size:1.3rem;">${unlocked ? '🏆' : '🔒'}</div>
          <div style="font-weight:700;font-size:0.84rem;margin:4px 0;">${a.title}</div>
          <div style="font-size:0.72rem;color:var(--text-muted);">${a.category}</div>
          <div style="font-size:0.72rem;color:var(--accent-3);margin-top:4px;">${a.xpRequired} XP</div>
        </div>
      `;
    }).join('');
  }

  getState() {
    return this.state;
  }

  getCatalog() {
    return this.catalog;
  }
      }
