// FILE 11: js/WellnessAndMoodManager.js
// © Copyright 2026 Subin Khullar. All rights reserved.

class MoodTracker {
  constructor(storageService, gamificationEngine, appRef) {
    this.storage = storageService;
    this.gamification = gamificationEngine;
    this.app = appRef;
    this.wheel = [
      '😊 Happy',
      '🤩 Inspired',
      '😌 Calm',
      '🙏 Grateful',
      '🤔 Reflective',
      '😴 Tired',
      '😰 Stressed',
      '😢 Sad'
    ];
    this.selectedMood = '😊 Happy';
    this.logs = [];
  }

  async load() {
    this.logs = (await this.storage.getAll('moods')).sort((a, b) => b.createdAt - a.createdAt);
    const wheelBox = document.getElementById('moodWheelBtns');
    if (wheelBox) {
      wheelBox.innerHTML = this.wheel
        .map(
          (m) =>
            `<button class="btn btn-sm ${m === this.selectedMood ? 'btn-primary' : ''}" onclick="app.moods.selectMood('${m}')">${m}</button>`
        )
        .join('');
    }
    this.render();
  }

  selectMood(mood) {
    this.selectedMood = mood;
    document.querySelectorAll('#moodWheelBtns button').forEach((btn) => {
      btn.className = `btn btn-sm ${btn.textContent === mood ? 'btn-primary' : ''}`;
    });
  }

  async logMood() {
    const entry = {
      id: `m_${Date.now()}`,
      mood: this.selectedMood,
      happiness: Number(document.getElementById('mHappy').value),
      energy: Number(document.getElementById('mEnergy').value),
      stress: Number(document.getElementById('mStress').value),
      anxiety: Number(document.getElementById('mAnxiety').value),
      motivation: Number(document.getElementById('mMotiv').value),
      productivity: Number(document.getElementById('mProd').value),
      note: document.getElementById('mNote').value.trim(),
      createdAt: Date.now()
    };

    await this.storage.put('moods', entry);
    this.logs.unshift(entry);
    document.getElementById('mNote').value = '';
    await this.gamification.addXP(15, 'Mood Check-In');
    this.render();
  }

  render() {
    const hist = document.getElementById('moodHistoryList');
    if (hist) {
      hist.innerHTML =
        this.logs
          .slice(0, 10)
          .map(
            (l) => `
          <div style="padding:8px 10px;border-radius:8px;background:rgba(255,255,255,0.04);font-size:0.82rem;">
            <strong>${l.mood}</strong> • Happy ${l.happiness}/10 • Energy ${l.energy}/10
            <div style="font-size:0.72rem;color:var(--text-muted);">${new Date(l.createdAt).toLocaleString()} ${
              l.note ? `— ${l.note}` : ''
            }</div>
          </div>
        `
          )
          .join('') || '<div style="color:var(--text-muted);font-size:0.84rem;">No mood logs yet.</div>';
    }

    const dashSum = document.getElementById('dashMoodSummary');
    if (dashSum) {
      const latest = this.logs[0];
      dashSum.innerHTML = latest
        ? `<div style="font-size:1.25rem;font-weight:800;margin-bottom:6px;">${latest.mood}</div>
           <div style="font-size:0.84rem;color:var(--text-secondary);">Happiness: ${latest.happiness}/10 • Energy: ${latest.energy}/10 • Motivation: ${latest.motivation}/10</div>`
        : `<div style="color:var(--text-muted);font-size:0.85rem;">Log your first mood check-in to unlock emotional analytics!</div>`;
    }

    if (this.app.analytics) {
      this.app.analytics.drawLineChart(
        'moodChart',
        this.logs.slice(0, 10).reverse().map((l) => l.happiness),
        '#ec4899'
      );
    }
  }

  getAll() {
    return this.logs;
  }
}

class HabitTracker {
  constructor(storageService, gamificationEngine) {
    this.storage = storageService;
    this.gamification = gamificationEngine;
    this.presets = ['Water Intake', 'Sleep', 'Exercise', 'Reading', 'Meditation', 'Walking', 'Journaling'];
    this.habits = [];
  }

  async load() {
    this.habits = await this.storage.getAll('habits');
    if (this.habits.length === 0) {
      for (const name of this.presets) {
        await this.storage.put('habits', {
          id: `h_${name.toLowerCase().replace(/\s/g, '')}`,
          name,
          streak: 0,
          completedDates: []
        });
      }
      this.habits = await this.storage.getAll('habits');
    }
    this.render();
  }

  async toggleToday(id) {
    const habit = this.habits.find((x) => x.id === id);
    if (!habit) return;

    const today = new Date().toISOString().slice(0, 10);
    if (habit.completedDates.includes(today)) {
      habit.completedDates = habit.completedDates.filter((d) => d !== today);
      habit.streak = Math.max(0, habit.streak - 1);
    } else {
      habit.completedDates.push(today);
      habit.streak += 1;
      await this.gamification.addXP(20, `Completed Habit: ${habit.name}`);
    }

    await this.storage.put('habits', habit);
    this.render();
  }

  async addCustomPrompt() {
    const name = prompt('Enter new habit name:');
    if (!name || !name.trim()) return;
    await this.storage.put('habits', {
      id: `h_${Date.now()}`,
      name: name.trim(),
      streak: 0,
      completedDates: []
    });
    this.habits = await this.storage.getAll('habits');
    this.render();
  }

  render() {
    const today = new Date().toISOString().slice(0, 10);
    const maxStreak = Math.max(0, ...this.habits.map((h) => h.streak));
    const dashStreak = document.getElementById('dashStreakPill');
    if (dashStreak) dashStreak.textContent = `🔥 ${maxStreak} Day Streak`;

    const html = this.habits
      .map((h) => {
        const done = h.completedDates.includes(today);
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid ${
            done ? 'var(--success)' : 'var(--card-border)'
          }">
            <div><strong>${h.name}</strong> <span style="font-size:0.76rem;color:var(--warning);">🔥 ${h.streak}d</span></div>
            <button class="btn btn-sm ${done ? 'btn-success' : 'btn-primary'}" onclick="app.habits.toggleToday('${h.id}')">${
          done ? '✓ Done' : 'Complete'
        }</button>
          </div>
        `;
      })
      .join('');

    const dashList = document.getElementById('dashHabitList');
    if (dashList) dashList.innerHTML = html;

    const fullList = document.getElementById('habitListFull');
    if (fullList) fullList.innerHTML = html;
  }

  getAll() {
    return this.habits;
  }
}

class WellnessTracker {
  constructor(storageService, gamificationEngine) {
    this.storage = storageService;
    this.gamification = gamificationEngine;
  }

  async load() {
    const today = new Date().toISOString().slice(0, 10);
    const record = await this.storage.getById('wellness', today);
    if (!record) return;

    document.getElementById('wSteps').value = record.steps;
    document.getElementById('wSleep').value = record.sleep;
    document.getElementById('wWater').value = record.water;
    document.getElementById('wCalories').value = record.calories;
    document.getElementById('wExercise').value = record.exercise;
    document.getElementById('wWeight').value = record.weight;
    document.getElementById('wMeditation').value = record.meditation;
    document.getElementById('wReading').value = record.reading;
  }

  async saveToday() {
    const today = new Date().toISOString().slice(0, 10);
    await this.storage.put('wellness', {
      id: today,
      steps: Number(document.getElementById('wSteps').value),
      sleep: Number(document.getElementById('wSleep').value),
      water: Number(document.getElementById('wWater').value),
      calories: Number(document.getElementById('wCalories').value),
      exercise: Number(document.getElementById('wExercise').value),
      weight: Number(document.getElementById('wWeight').value),
      meditation: Number(document.getElementById('wMeditation').value),
      reading: Number(document.getElementById('wReading').value),
      updatedAt: Date.now()
    });
    await this.gamification.addXP(20, 'Wellness Log');
  }
}
