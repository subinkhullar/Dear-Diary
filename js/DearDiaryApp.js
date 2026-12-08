// FILE 14: js/DearDiaryApp.js
// © Copyright 2026 Subin Khullar. All rights reserved.

class OnboardingWizard {
  constructor(storageService, themeManager, gamificationEngine, appRef) {
    this.storage = storageService;
    this.themes = themeManager;
    this.gamification = gamificationEngine;
    this.app = appRef;
    this.step = 1;
    this.avatarData = '';
    this.data = {
      fullName: 'Subin Khullar',
      displayName: 'Subin',
      username: 'subin',
      gender: 'Prefer not to say',
      dob: '1995-01-01',
      country: 'India',
      state: 'Haryana',
      city: 'Gurugram',
      timezone: 'GMT+05:30',
      occupation: 'Creator & Technologist',
      interests: 'Technology, Writing, Growth',
      goals: 'Build a meaningful life legacy',
      bio: '',
      theme: 'cosmic'
    };
  }

  start() {
    this.step = 1;
    document.getElementById('onboardingOverlay').classList.add('open');
    this.render();
  }

  render() {
    document.getElementById('obDots').innerHTML = [1, 2, 3, 4, 5, 6]
      .map((i) => `<div class="step-dot ${i === this.step ? 'active' : ''}"></div>`)
      .join('');

    document.getElementById('obPrevBtn').style.visibility = this.step === 1 ? 'hidden' : 'visible';
    document.getElementById('obNextBtn').textContent =
      this.step === 6 ? 'Launch Dear Diary 🚀' : 'Continue →';

    const box = document.getElementById('obStepContent');
    if (this.step === 1) {
      box.innerHTML = `
        <div style="text-align:center;padding:20px 0;">
          <div style="font-size:3.5rem;margin-bottom:10px;">📔✨</div>
          <h2 style="font-size:1.8rem;margin-bottom:8px;">Welcome to Dear Diary 🎉☺️</h2>
          <p style="font-size:1.05rem;color:var(--accent-3);font-weight:600;">Your Journal. Your Memories. Your Second Brain.</p>
          <p style="color:var(--text-secondary);margin-top:14px;font-size:0.9rem;">
            An offline-first Life Operating System designed to help you understand, remember, improve, analyze, and preserve your entire life.
          </p>
        </div>
      `;
    } else if (this.step === 2) {
      box.innerHTML = `
        <h3 style="margin-bottom:12px;">Step 2: Personalize Your Profile</h3>
        <div class="grid grid-2 gap-10">
          <div><label>Full Name</label><input id="obFull" value="${this.data.fullName}"></div>
          <div><label>Preferred Display Name</label><input id="obDisp" value="${this.data.displayName}"></div>
          <div><label>Username</label><input id="obUser" value="${this.data.username}"></div>
          <div><label>Profile Picture</label><input type="file" accept="image/*" onchange="app.onboarding.handleAvatar(event)"></div>
          <div><label>Country</label><input id="obCountry" value="${this.data.country}"></div>
          <div><label>State</label><input id="obState" value="${this.data.state}"></div>
          <div><label>City</label><input id="obCity" value="${this.data.city}"></div>
          <div><label>Occupation</label><input id="obOcc" value="${this.data.occupation}"></div>
          <div><label>Interests</label><input id="obInt" value="${this.data.interests}"></div>
          <div><label>Life Goals</label><input id="obGoals" value="${this.data.goals}"></div>
        </div>
      `;
    } else if (this.step === 3) {
      const themeChoices = [
        ['cosmic', 'Cosmic'],
        ['ocean', 'Ocean'],
        ['forest', 'Forest'],
        ['sunset', 'Sunset'],
        ['royal', 'Royal Gold'],
        ['cyberpunk', 'Cyberpunk'],
        ['minimal', 'Minimal White']
      ];
      box.innerHTML = `
        <h3 style="margin-bottom:12px;">Step 3: Choose Your Aesthetic</h3>
        <div class="grid grid-3 gap-10">
          ${themeChoices
            .map(
              ([key, label]) =>
                `<button class="btn ${this.data.theme === key ? 'btn-primary' : ''}" onclick="app.onboarding.pickTheme('${key}')">${label}</button>`
            )
            .join('')}
        </div>
      `;
    } else if (this.step === 4) {
      box.innerHTML = `
        <h3 style="margin-bottom:12px;">Step 4: Notification Reminders</h3>
        <div class="grid grid-2 gap-10">
          <div><label>Morning Reminder</label><input type="time" value="08:00" id="obRem1"></div>
          <div><label>Afternoon Reminder</label><input type="time" value="13:00" id="obRem2"></div>
          <div><label>Evening Reminder</label><input type="time" value="19:30" id="obRem3"></div>
          <div><label>Night Reflection</label><input type="time" value="22:00" id="obRem4"></div>
        </div>
      `;
    } else if (this.step === 5) {
      box.innerHTML = `
        <h3 style="margin-bottom:12px;">Step 5: Core Habits Ready</h3>
        <p style="color:var(--text-secondary);font-size:0.88rem;margin-bottom:12px;">
          Your Life OS comes pre-configured with 7 scientifically backed daily habits:
        </p>
        <div class="flex-wrap-gap">
          ${['💧 Water Intake', '😴 Sleep', '🏋️ Exercise', '📚 Reading', '🧘 Meditation', '🚶 Walking', '✍️ Journaling']
            .map((h) => `<span class="pill pill-accent">${h}</span>`)
            .join('')}
        </div>
      `;
    } else if (this.step === 6) {
      box.innerHTML = `
        <div style="text-align:center;padding:20px 0;">
          <div style="font-size:3rem;">🚀🎉</div>
          <h2 style="margin:10px 0;">Your Life Operating System is Ready!</h2>
          <p style="color:var(--text-secondary);">Click below to launch your personalized dashboard and earn your first +50 XP.</p>
        </div>
      `;
    }
  }

  handleAvatar(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.avatarData = reader.result;
    };
    reader.readAsDataURL(file);
  }

  pickTheme(theme) {
    this.data.theme = theme;
    this.themes.setTheme(theme);
    this.render();
  }

  prev() {
    if (this.step > 1) {
      this.step--;
      this.render();
    }
  }

  async next() {
    if (this.step === 2) {
      this.data.fullName = document.getElementById('obFull').value || 'Subin Khullar';
      this.data.displayName = document.getElementById('obDisp').value || 'Subin';
      this.data.username = document.getElementById('obUser').value || 'subin';
      this.data.country = document.getElementById('obCountry').value || 'India';
      this.data.state = document.getElementById('obState').value || 'Haryana';
      this.data.city = document.getElementById('obCity').value || 'Gurugram';
      this.data.occupation = document.getElementById('obOcc').value || '';
      this.data.interests = document.getElementById('obInt').value || '';
      this.data.goals = document.getElementById('obGoals').value || '';
    }

    if (this.step < 6) {
      this.step++;
      this.render();
      return;
    }

    await this.storage.put('profile', {
      id: 'main',
      ...this.data,
      avatar: this.avatarData,
      onboarded: true
    });

    document.getElementById('onboardingOverlay').classList.remove('open');
    await this.app.loadProfile();
    await this.gamification.addXP(50, 'Life OS Initialized');
  }
}

class DearDiaryApp {
  constructor() {
    this.profile = null;
    this.quotes = [
      'Every day is another page in your story.',
      'Small reflections create big transformations.',
      'Your future self will thank you.',
      "Today's thoughts become tomorrow's wisdom.",
      'One journal entry can change a life.'
    ];
    this.faqs = [
      {
        q: 'Is my data stored offline?',
        a: 'Yes! 100% of your journals, Second Brain notes, media, and analytics are stored locally in IndexedDB with LocalStorage fallback.'
      },
      {
        q: 'How do [[Backlinks]] work in Second Brain?',
        a: 'Type [[Note Title]] inside any Second Brain note to automatically link notes and build your knowledge graph.'
      },
      {
        q: 'How do I install Dear Diary as an app?',
        a: 'Click the "📲 INSTALL APP" button in the top header or use your browser menu → Add to Home Screen.'
      },
      {
        q: 'How do Levels 1–500 work?',
        a: 'Every journal (+30 XP), note (+25 XP), habit (+20 XP), and mood check-in (+15 XP) levels you up toward Level 500.'
      }
    ];

    // Instantiate modular OOP services & engines
    this.storage = new StorageService();
    this.themes = new ThemeManager(this.storage);
    this.gamification = new GamificationEngine(this.storage, (msg) => this.toast(msg));
    this.journals = new JournalManager(this.storage, this.gamification, this);
    this.secondBrain = new SecondBrainManager(this.storage, this.gamification, this);
    this.lifeGraph = new LifeGraphEngine(this);
    this.moods = new MoodTracker(this.storage, this.gamification, this);
    this.habits = new HabitTracker(this.storage, this.gamification);
    this.wellness = new WellnessTracker(this.storage, this.gamification);
    this.analytics = new AnalyticsEngine(this);
    this.calendar = new CalendarEngine(this);
    this.futureSelf = new FutureSelfManager(this.storage, this.gamification, this);
    this.legacyBook = new LegacyBookGenerator(this);
    this.ai = new AIEngine(this);
    this.exporter = new ExportService(this.storage, this);
    this.security = new SecurityService(this.storage, this);
    this.notifications = new NotificationService(this.storage);
    this.onboarding = new OnboardingWizard(this.storage, this.themes, this.gamification, this);
  }

  async init() {
    await this.storage.init();
    this.security.initPWA();
    await this.themes.load();
    await this.security.load();

    const profiles = await this.storage.getAll('profile');
    if (profiles.length === 0) {
      this.onboarding.start();
    } else {
      this.profile = profiles[0];
      await this.loadProfile();
    }

    await this.gamification.load();
    await this.journals.load();
    await this.secondBrain.load();
    await this.habits.load();
    await this.moods.load();
    await this.wellness.load();
    await this.futureSelf.load();
    await this.notifications.load();

    this.startClock();
    this.rotateQuotes();
    this.setupNav();
    this.renderFAQ();
    await this.updateAboutDiagnostics();
    this.analytics.renderDashboardAndReports();
  }

  async loadProfile() {
    const profiles = await this.storage.getAll('profile');
    if (profiles.length === 0) return;

    this.profile = profiles[0];
    document.getElementById('headerLocation').textContent = `${this.profile.city}, ${this.profile.state}, ${this.profile.country}`;
    document.getElementById('headerTimezone').textContent = this.profile.timezone || 'GMT+05:30';

    const avatarEl = document.getElementById('headerAvatar');
    if (this.profile.avatar) {
      avatarEl.innerHTML = `<img src="${this.profile.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
    } else {
      avatarEl.textContent = (this.profile.displayName || 'S')[0].toUpperCase();
    }

    if (document.getElementById('pFullName')) {
      document.getElementById('pFullName').value = this.profile.fullName || '';
      document.getElementById('pDisplayName').value = this.profile.displayName || '';
      document.getElementById('pOccupation').value = this.profile.occupation || '';
      document.getElementById('pGoals').value = this.profile.goals || '';
    }
    this.updateGreeting();
  }

  getProfile() {
    return this.profile;
  }

  updateGreeting() {
    const hour = new Date().getHours();
    const name = this.profile?.displayName || 'Subin';
    let greet = `Good Night, ${name} 🌙`;
    if (hour >= 5 && hour < 12) greet = `Good Morning, ${name} ☀️`;
    else if (hour >= 12 && hour < 17) greet = `Good Afternoon, ${name} 🌤️`;
    else if (hour >= 17 && hour < 21) greet = `Good Evening, ${name} 🌇`;
    document.getElementById('smartGreeting').textContent = greet;
  }

  startClock() {
    const tick = () => {
      const now = new Date();
      document.getElementById('liveTime').textContent = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      document.getElementById('liveDate').textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      });
      this.updateGreeting();
    };
    tick();
    setInterval(tick, 1000);
  }

  rotateQuotes() {
    let idx = 0;
    setInterval(() => {
      idx = (idx + 1) % this.quotes.length;
      document.getElementById('quoteRotator').textContent = this.quotes[idx];
    }, 6000);
  }

  setupNav() {
    document.querySelectorAll('#navMenu .nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.navigate(btn.dataset.page);
        document.getElementById('sidebar').classList.remove('open');
      });
    });

    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        this.openSearchModal();
      }
    });
  }

  navigate(page) {
    document.querySelectorAll('.page-section').forEach((s) => s.classList.remove('active'));
    document.querySelectorAll('#navMenu .nav-item').forEach((b) => {
      b.classList.toggle('active', b.dataset.page === page);
    });

    const target = document.getElementById(`page-${page}`);
    if (target) target.classList.add('active');

    if (page === 'lifegraph') this.lifeGraph.rebuild();
    if (page === 'lifedna') this.analytics.renderLifeDNA();
    if (page === 'memoryvault') this.journals.renderVault();
    if (page === 'legacybook') this.legacyBook.render();
    if (page === 'calendar') this.calendar.render();
    if (page === 'analytics' || page === 'dashboard') this.analytics.renderDashboardAndReports();
    if (page === 'aiinsights') this.ai.generateInsights();
    if (page === 'about') this.updateAboutDiagnostics();
  }

  openSearchModal() {
    document.getElementById('searchModal').classList.add('open');
    document.getElementById('globalSearchInput').focus();
  }

  closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  runGlobalSearch() {
    const query = document.getElementById('globalSearchInput').value.toLowerCase().trim();
    const box = document.getElementById('globalSearchResults');
    if (!query) {
      box.innerHTML = '';
      return;
    }

    const jHits = this.journals
      .getAll()
      .filter((j) => (j.title + j.content + (j.tags || []).join(' ')).toLowerCase().includes(query));
    const nHits = this.secondBrain
      .getAll()
      .filter((n) => (n.title + n.content).toLowerCase().includes(query));

    box.innerHTML =
      [
        ...jHits.map(
          (j) =>
            `<div class="card" style="padding:10px;cursor:pointer;" onclick="app.closeModal('searchModal');app.navigate('journals');app.journals.selectEntry('${j.id}')">✍️ <strong>${j.title}</strong> <small>(${j.type})</small></div>`
        ),
        ...nHits.map(
          (n) =>
            `<div class="card" style="padding:10px;cursor:pointer;" onclick="app.closeModal('searchModal');app.navigate('secondbrain');app.secondBrain.selectNote('${n.id}')">🧠 <strong>${n.title}</strong> <small>(${n.type})</small></div>`
        )
      ].join('') || '<div style="color:var(--text-muted);">No matching records found.</div>';
  }

  openLocationModal() {
    document.getElementById('locCity').value = this.profile?.city || 'Gurugram';
    document.getElementById('locState').value = this.profile?.state || 'Haryana';
    document.getElementById('locCountry').value = this.profile?.country || 'India';
    document.getElementById('locTz').value = this.profile?.timezone || 'GMT+05:30';
    document.getElementById('locationModal').classList.add('open');
  }

  detectGeo() {
    if (!navigator.geolocation) {
      this.toast('Geolocation unavailable.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        document.getElementById('locTz').value = tz;
        this.toast(`📡 Time zone detected: ${tz}`);
      },
      () => this.toast('Location permission denied. You can edit manually.')
    );
  }

  async saveLocation() {
    if (!this.profile) this.profile = { id: 'main' };
    this.profile.city = document.getElementById('locCity').value;
    this.profile.state = document.getElementById('locState').value;
    this.profile.country = document.getElementById('locCountry').value;
    this.profile.timezone = document.getElementById('locTz').value;
    await this.storage.put('profile', this.profile);
    await this.loadProfile();
    this.closeModal('locationModal');
    this.toast('📍 Location updated');
  }

  async saveProfileFromSettings() {
    if (!this.profile) this.profile = { id: 'main' };
    this.profile.fullName = document.getElementById('pFullName').value;
    this.profile.displayName = document.getElementById('pDisplayName').value;
    this.profile.occupation = document.getElementById('pOccupation').value;
    this.profile.goals = document.getElementById('pGoals').value;
    await this.storage.put('profile', this.profile);
    await this.loadProfile();
    this.toast('👤 Profile updated');
  }

  async resetProfileConfirm() {
    if (confirm('Are you sure you want to reset ALL offline data? This cannot be undone.')) {
      await this.storage.clearAll();
      location.reload();
    }
  }

  renderFAQ() {
    const q = (document.getElementById('faqSearch')?.value || '').toLowerCase();
    const box = document.getElementById('faqList');
    if (!box) return;
    box.innerHTML = this.faqs
      .filter((f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q))
      .map(
        (f) =>
          `<div style="padding:10px;border-radius:10px;background:rgba(255,255,255,0.04);"><strong>${f.q}</strong><p style="font-size:0.84rem;color:var(--text-secondary);margin-top:4px;">${f.a}</p></div>`
      )
      .join('');
  }

  async updateAboutDiagnostics() {
    const box = document.getElementById('aboutDiagnostics');
    if (!box) return;
    const journals = this.journals.getAll();
    const mediaCount = journals.reduce((s, j) => s + (j.media?.length || 0), 0);
    const storageUsed = await this.storage.getStorageEstimate();

    box.innerHTML = `
      <div><strong>Version:</strong> v2.0.26 • <strong>Build:</strong> 20261209 • <strong>Storage:</strong> ${storageUsed}</div>
      <div><strong>Total Journals:</strong> ${journals.length} • <strong>Second Brain Notes:</strong> ${this.secondBrain.getAll().length}</div>
      <div><strong>Total Media Items:</strong> ${mediaCount} • <strong>Achievements:</strong> ${this.gamification.getState().unlocked.length} / ${this.gamification.getCatalog().length}</div>
    `;
  }

  toast(msg) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }
}

window.app = new DearDiaryApp();
window.addEventListener('DOMContentLoaded', () => window.app.init());
