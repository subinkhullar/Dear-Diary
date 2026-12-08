// FILE 12: js/AnalyticsAndLegacyEngine.js
// © Copyright 2026 Subin Khullar. All rights reserved.

class AnalyticsEngine {
  constructor(appRef) {
    this.app = appRef;
  }

  drawLineChart(canvasId, values, color = '#8b5cf6') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    canvas.width = canvas.parentElement.clientWidth || 400;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const data = values && values.length ? values : [6, 7, 7, 8, 7, 9, 8, 9];
    const max = Math.max(10, ...data);

    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = 20 + (i * (w - 40)) / Math.max(1, data.length - 1);
      const y = h - 24 - (v / max) * (h - 48);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    data.forEach((v, i) => {
      const x = 20 + (i * (w - 40)) / Math.max(1, data.length - 1);
      const y = h - 24 - (v / max) * (h - 48);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    });
  }

  renderLifeDNA() {
    const canvas = document.getElementById('lifeDnaCanvas');
    if (!canvas) return;
    canvas.width = canvas.parentElement.clientWidth || 400;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.34;
    ctx.clearRect(0, 0, w, h);

    const journals = this.app.journals.getAll().length;
    const notes = this.app.secondBrain.getAll().length;
    const moods = this.app.moods.getAll().length;
    const habitStreaks = this.app.habits.getAll().reduce((s, x) => s + x.streak, 0);

    const dims = [
      { label: 'Reflection', val: Math.min(100, 55 + journals * 5) },
      { label: 'Knowledge', val: Math.min(100, 50 + notes * 6) },
      { label: 'Consistency', val: Math.min(100, 52 + habitStreaks * 4) },
      { label: 'Emotional IQ', val: Math.min(100, 60 + moods * 5) },
      { label: 'Growth', val: Math.min(100, 58 + (journals + notes) * 3) },
      { label: 'Wellness', val: 82 }
    ];

    [0.25, 0.5, 0.75, 1].forEach((scale) => {
      ctx.beginPath();
      dims.forEach((_, i) => {
        const ang = (Math.PI * 2 * i) / dims.length - Math.PI / 2;
        const x = cx + Math.cos(ang) * r * scale;
        const y = cy + Math.sin(ang) * r * scale;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.stroke();
    });

    ctx.beginPath();
    dims.forEach((d, i) => {
      const ang = (Math.PI * 2 * i) / dims.length - Math.PI / 2;
      const x = cx + Math.cos(ang) * r * (d.val / 100);
      const y = cy + Math.sin(ang) * r * (d.val / 100);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(139, 92, 246, 0.35)';
    ctx.fill();
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    dims.forEach((d, i) => {
      const ang = (Math.PI * 2 * i) / dims.length - Math.PI / 2;
      ctx.fillText(
        `${d.label} (${d.val})`,
        cx + Math.cos(ang) * (r + 24),
        cy + Math.sin(ang) * (r + 20)
      );
    });

    const sum = document.getElementById('lifeDnaSummary');
    if (sum) {
      sum.innerHTML = `
        <h3 style="color:var(--accent-3);margin-bottom:8px;">Archetype: The Conscious Architect 🧬</h3>
        <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:12px;">
          Your Life DNA™ blends high self-reflection with structured Second Brain synthesis and steady habit momentum.
        </p>
        <div class="stack-8">
          ${dims
            .map(
              (d) =>
                `<div><div style="display:flex;justify-content:space-between;font-size:0.8rem;"><span>${d.label}</span><span>${d.val}%</span></div><div class="progress-track"><div class="progress-fill" style="width:${d.val}%"></div></div></div>`
            )
            .join('')}
        </div>
      `;
    }
  }

  renderDashboardAndReports() {
    const jCount = this.app.journals.getAll().length;
    const nCount = this.app.secondBrain.getAll().length;
    const mLogs = this.app.moods.getAll();
    const avgMood = mLogs.length
      ? (mLogs.reduce((s, m) => s + m.happiness, 0) / mLogs.length).toFixed(1)
      : '8.0';

    this.drawLineChart(
      'dashChart',
      mLogs.slice(0, 12).reverse().map((m) => m.happiness),
      '#06b6d4'
    );
    this.drawLineChart(
      'analyticsBarCanvas',
      [jCount, nCount, mLogs.length, this.app.habits.getAll().length, 8, 10],
      '#8b5cf6'
    );

    const rep = document.getElementById('lifeReportSummary');
    if (rep) {
      rep.innerHTML = `
        <p><strong>Total Journal Entries:</strong> ${jCount}</p>
        <p><strong>Second Brain Notes:</strong> ${nCount}</p>
        <p><strong>Mood Check-Ins:</strong> ${mLogs.length} (Avg Happiness: ${avgMood}/10)</p>
        <p><strong>XP Earned:</strong> ${this.app.gamification.getState().xp} XP</p>
      `;
    }
  }
}

class CalendarEngine {
  constructor(appRef) {
    this.app = appRef;
    this.viewDate = new Date();
  }

  changeMonth(delta) {
    this.viewDate.setMonth(this.viewDate.getMonth() + delta);
    this.render();
  }

  render() {
    const hm = document.getElementById('activityHeatmap');
    if (hm) {
      const jCount = this.app.journals.getAll().length;
      let cells = '';
      for (let i = 0; i < 364; i++) {
        const lvl = (i * 7 + jCount) % 5;
        cells += `<div class="heat-cell ${lvl > 0 ? `heat-${lvl}` : ''}" title="Day ${i + 1}"></div>`;
      }
      hm.innerHTML = cells;
    }

    const grid = document.getElementById('calendarGrid');
    if (!grid) return;

    const y = this.viewDate.getFullYear();
    const m = this.viewDate.getMonth();
    const label = document.getElementById('calMonthLabel');
    if (label) {
      label.textContent = this.viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }

    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const journals = this.app.journals.getAll();
    let html = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      .map((d) => `<div style="text-align:center;font-weight:700;font-size:0.76rem;color:var(--text-muted);">${d}</div>`)
      .join('');

    const firstDay = new Date(y, m, 1).getDay();
    for (let i = 0; i < firstDay; i++) html += '<div></div>';

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const count = journals.filter((j) => new Date(j.createdAt).toISOString().slice(0, 10) === dateStr).length;
      html += `
        <div style="padding:10px 6px;border-radius:10px;text-align:center;border:1px solid var(--card-border);background:${
          count ? 'var(--accent-glow)' : 'rgba(255,255,255,0.03)'
        };">
          <div style="font-weight:700;">${d}</div>
          ${count ? `<div style="font-size:0.68rem;color:var(--accent-3);">✍️ ${count}</div>` : ''}
        </div>
      `;
    }
    grid.innerHTML = html;
  }
}

class FutureSelfManager {
  constructor(storageService, gamificationEngine, appRef) {
    this.storage = storageService;
    this.gamification = gamificationEngine;
    this.app = appRef;
    this.list = [];
  }

  async load() {
    this.list = (await this.storage.getAll('futureMessages')).sort((a, b) => a.unlockAt - b.unlockAt);
    this.render();
  }

  async create() {
    const title = document.getElementById('fsTitle').value.trim();
    const date = document.getElementById('fsDate').value;
    const time = document.getElementById('fsTime').value || '09:00';
    const msg = document.getElementById('fsMessage').value.trim();

    if (!title || !date || !msg) {
      this.app.toast('Please fill title, unlock date, and message.');
      return;
    }

    const unlockAt = new Date(`${date}T${time}`).getTime();
    await this.storage.put('futureMessages', {
      id: `fs_${Date.now()}`,
      title,
      msg,
      unlockAt,
      createdAt: Date.now()
    });

    document.getElementById('fsTitle').value = '';
    document.getElementById('fsMessage').value = '';
    await this.gamification.addXP(25, 'Future Self Time Capsule');
    this.load();
  }

  render() {
    const box = document.getElementById('fsList');
    if (!box) return;
    const now = Date.now();
    box.innerHTML =
      this.list
        .map((item) => {
          const unlocked = now >= item.unlockAt;
          return `
            <div class="card" style="padding:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${unlocked ? '🔓' : '🔒'} ${item.title}</strong>
                <span class="pill">${new Date(item.unlockAt).toLocaleString()}</span>
              </div>
              <p style="margin-top:8px;font-size:0.86rem;color:var(--text-secondary);">
                ${unlocked ? item.msg : '<em>Time-locked until opening date & time.</em>'}
              </p>
            </div>
          `;
        })
        .join('') || '<div style="color:var(--text-muted);font-size:0.84rem;">No Future Self™ letters sealed yet.</div>';
  }
}

class LegacyBookGenerator {
  constructor(appRef) {
    this.app = appRef;
  }

  render() {
    const box = document.getElementById('legacyBookPreview');
    if (!box) return;
    const profile = this.app.getProfile() || {};
    const journals = this.app.journals.getAll();

    box.innerHTML = `
      <div style="text-align:center;padding:30px 10px;border-bottom:1px solid var(--card-border);margin-bottom:20px;">
        <div style="font-size:2.5rem;">📖</div>
        <h2 style="font-size:1.8rem;margin:8px 0;">The Legacy Book of ${profile.fullName || 'Subin Khullar'}</h2>
        <p style="color:var(--text-muted);">Generated by Dear Diary: The Daily Journal and Second Brain App • ${journals.length} Preserved Memories</p>
      </div>
      ${
        journals
          .slice(0, 15)
          .map(
            (j) => `
          <div style="margin-bottom:20px;padding-bottom:14px;border-bottom:1px dashed var(--card-border);">
            <h3>${j.title}</h3>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:6px;">${new Date(j.createdAt).toLocaleDateString()} • ${j.type} • ${j.mood}</div>
            <div>${j.content}</div>
          </div>
        `
          )
          .join('') || '<p style="text-align:center;color:var(--text-muted);">Write journal entries to populate your Legacy Book™.</p>'
      }
    `;
  }

  printPDF() {
    this.render();
    window.print();
  }
}

class AIEngine {
  constructor(appRef) {
    this.app = appRef;
  }

  generateInsights() {
    const grid = document.getElementById('aiInsightsGrid');
    if (!grid) return;
    const jCount = this.app.journals.getAll().length;
    const nCount = this.app.secondBrain.getAll().length;

    const cards = [
      {
        title: '📝 AI Weekly Review Summary',
        body: `You have authored ${jCount} journal entries and ${nCount} Second Brain notes. Your dominant emotional signature is positive and reflective.`
      },
      {
        title: '🎯 Goal & Habit Recommendation',
        body: 'Pairing 10 minutes of evening journaling with your Reading habit can boost your Consistency Score by +14%.'
      },
      {
        title: '🧠 Second Brain Synthesis',
        body: 'Connect your recent Daily Journals with [[Knowledge Notes]] to enrich your Life Graph™ network density.'
      },
      {
        title: '💡 Reflection Prompt for Today',
        body: '"What is one small win today that your future self 1 year from now will be grateful you documented?"'
      }
    ];

    grid.innerHTML = cards
      .map(
        (c) =>
          `<div class="card"><div class="card-title">${c.title}</div><p style="font-size:0.88rem;color:var(--text-secondary);">${c.body}</p></div>`
      )
      .join('');
  }
}

class ExportService {
  constructor(storageService, appRef) {
    this.storage = storageService;
    this.app = appRef;
  }

  async exportJSON() {
    const dump = {};
    for (const store of this.storage.stores) {
      dump[store] = await this.storage.getAll(store);
    }
    this._download(
      `DearDiary_Backup_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(dump, null, 2),
      'application/json'
    );
  }

  exportCSV() {
    const journals = this.app.journals.getAll();
    const rows = [['ID', 'Title', 'Type', 'Mood', 'Location', 'Date']];
    journals.forEach((j) =>
      rows.push([
        j.id,
        `"${(j.title || '').replace(/"/g, '""')}"`,
        j.type,
        j.mood,
        `"${j.location || ''}"`,
        new Date(j.createdAt).toISOString()
      ])
    );
    this._download('DearDiary_Journals.csv', rows.map((r) => r.join(',')).join('\n'), 'text/csv');
  }

  importJSON(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = JSON.parse(reader.result);
        for (const store of this.storage.stores) {
          if (Array.isArray(data[store])) {
            for (const item of data[store]) {
              await this.storage.put(store, item);
            }
          }
        }
        this.app.toast('✅ Backup restored! Reloading...');
        setTimeout(() => location.reload(), 900);
      } catch {
        this.app.toast('❌ Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  }

  _download(name, content, mime) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = name;
    a.click();
  }
}
