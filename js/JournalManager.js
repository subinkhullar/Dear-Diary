// FILE 8: js/JournalManager.js
// © Copyright 2026 Subin Khullar. All rights reserved.

class JournalManager {
  constructor(storageService, gamificationEngine, appRef) {
    this.storage = storageService;
    this.gamification = gamificationEngine;
    this.app = appRef;
    this.entries = [];
    this.currentId = null;
    this.currentMedia = [];
    this.saveTimer = null;
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.vaultFilter = 'all';
  }

  async load() {
    this.entries = (await this.storage.getAll('journals')).sort((a, b) => b.createdAt - a.createdAt);
    this.renderList();
    if (this.entries.length > 0 && !this.currentId) {
      this.selectEntry(this.entries[0].id);
    } else if (this.entries.length === 0) {
      this.newEntry();
    }
    this.updateCounts();
  }

  updateCounts() {
    const today = new Date().toISOString().slice(0, 10);
    const todayCount = this.entries.filter(
      (e) => new Date(e.createdAt).toISOString().slice(0, 10) === today
    ).length;

    const navBadge = document.getElementById('navJournalCount');
    if (navBadge) navBadge.textContent = this.entries.length;

    const dashToday = document.getElementById('dashTodayJournals');
    if (dashToday) dashToday.textContent = todayCount;

    const dashTotal = document.getElementById('dashTotalJournals');
    if (dashTotal) dashTotal.textContent = `${this.entries.length} total entries`;

    this.renderRecent();
  }

  renderRecent() {
    const box = document.getElementById('dashRecentJournals');
    if (!box) return;

    if (this.entries.length === 0) {
      box.innerHTML = `<div style="color:var(--text-muted);font-size:0.86rem;">No entries yet. Click "+ Write" to create your first memory!</div>`;
      return;
    }

    box.innerHTML = this.entries.slice(0, 4).map((e) => `
      <div style="padding:10px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid var(--card-border);cursor:pointer;"
           onclick="app.navigate('journals');app.journals.selectEntry('${e.id}')">
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:0.88rem;">
          <span>${e.title || 'Untitled Entry'}</span><span>${e.mood || '😊'}</span>
        </div>
        <div style="font-size:0.74rem;color:var(--text-muted);">${e.type} • ${new Date(e.createdAt).toLocaleDateString()}</div>
      </div>
    `).join('');
  }

  newEntry() {
    this.currentId = `j_${Date.now().toString(36)}`;
    this.currentMedia = [];
    const profile = this.app.getProfile();

    document.getElementById('jTitle').value = '';
    document.getElementById('jType').value = 'Daily Journal';
    document.getElementById('jMood').value = '😊 Happy';
    document.getElementById('jWeather').value = '';
    document.getElementById('jTags').value = '';
    document.getElementById('jLocation').value = profile?.city ? `${profile.city}, ${profile.country}` : '';
    document.getElementById('jUrl').value = '';
    document.getElementById('jContent').innerHTML = '';
    document.getElementById('jMilestone').checked = false;
    this.renderMedia();
  }

  selectEntry(id) {
    const entry = this.entries.find((x) => x.id === id);
    if (!entry) return;

    this.currentId = entry.id;
    this.currentMedia = entry.media ? [...entry.media] : [];

    document.getElementById('jTitle').value = entry.title || '';
    document.getElementById('jType').value = entry.type || 'Daily Journal';
    document.getElementById('jMood').value = entry.mood || '😊 Happy';
    document.getElementById('jWeather').value = entry.weather || '';
    document.getElementById('jTags').value = (entry.tags || []).join(', ');
    document.getElementById('jLocation').value = entry.location || '';
    document.getElementById('jUrl').value = entry.url || '';
    document.getElementById('jContent').innerHTML = entry.content || '';
    document.getElementById('jMilestone').checked = Boolean(entry.milestone);
    this.renderMedia();
    this.renderList();
  }

  scheduleAutosave() {
    const status = document.getElementById('journalSaveStatus');
    if (status) status.textContent = 'Saving...';
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.saveCurrent(false), 1200);
  }

  async saveCurrent(manual = false) {
    const title = document.getElementById('jTitle').value.trim();
    const content = document.getElementById('jContent').innerHTML.trim();
    if (!title && !content && this.currentMedia.length === 0) return;

    const isNew = !this.entries.some((x) => x.id === this.currentId);
    const existing = this.entries.find((x) => x.id === this.currentId);

    const entry = {
      id: this.currentId || `j_${Date.now().toString(36)}`,
      title: title || 'Untitled Reflection',
      type: document.getElementById('jType').value,
      mood: document.getElementById('jMood').value,
      weather: document.getElementById('jWeather').value,
      tags: document.getElementById('jTags').value.split(',').map((s) => s.trim()).filter(Boolean),
      location: document.getElementById('jLocation').value,
      url: document.getElementById('jUrl').value,
      content,
      media: this.currentMedia,
      milestone: document.getElementById('jMilestone').checked,
      createdAt: existing ? existing.createdAt : Date.now(),
      updatedAt: Date.now()
    };

    await this.storage.put('journals', entry);
    this.entries = (await this.storage.getAll('journals')).sort((a, b) => b.createdAt - a.createdAt);

    const status = document.getElementById('journalSaveStatus');
    if (status) status.textContent = 'Saved ✓';

    this.renderList();
    this.updateCounts();

    if (isNew) {
      await this.gamification.addXP(30, 'New Journal Entry');
    } else if (manual) {
      this.app.toast('💾 Journal entry saved!');
    }
  }

  async deleteCurrent() {
    if (!this.currentId) return;
    await this.storage.remove('journals', this.currentId);
    this.entries = this.entries.filter((x) => x.id !== this.currentId);
    this.renderList();
    this.updateCounts();
    if (this.entries.length > 0) this.selectEntry(this.entries[0].id);
    else this.newEntry();
    this.app.toast('🗑️ Entry deleted');
  }

  renderList() {
    const list = document.getElementById('journalList');
    if (!list) return;

    const query = (document.getElementById('journalSearchInput')?.value || '').toLowerCase();
    const typeFilter = document.getElementById('journalTypeFilter')?.value || 'all';

    const filtered = this.entries.filter(
      (e) =>
        (typeFilter === 'all' || e.type === typeFilter) &&
        ((e.title || '').toLowerCase().includes(query) || (e.content || '').toLowerCase().includes(query))
    );

    list.innerHTML = filtered.map((e) => `
      <div onclick="app.journals.selectEntry('${e.id}')"
           style="padding:10px;border-radius:10px;cursor:pointer;border:1px solid ${e.id === this.currentId ? 'var(--accent)' : 'var(--card-border)'};background:${e.id === this.currentId ? 'var(--accent-glow)' : 'rgba(255,255,255,0.03)'}">
        <div style="font-weight:700;font-size:0.86rem;">${e.milestone ? '⭐ ' : ''}${e.title}</div>
        <div style="font-size:0.72rem;color:var(--text-muted);">${e.type} • ${e.mood} • ${new Date(e.createdAt).toLocaleDateString()}</div>
      </div>
    `).join('') || '<div style="color:var(--text-muted);font-size:0.82rem;">No matching entries.</div>';
  }

  exec(cmd, val = null) {
    document.execCommand(cmd, false, val);
    this.scheduleAutosave();
  }

  insertCode() {
    this.exec('insertHTML', '<pre><code>// code block</code></pre><p><br></p>');
  }

  insertTable() {
    this.exec('insertHTML', '<table><tr><th>Item</th><th>Notes</th></tr><tr><td>1</td><td>...</td></tr></table><p><br></p>');
  }

  insertChecklist() {
    this.exec('insertHTML', '<div><input type="checkbox" style="width:auto;"> Action item</div>');
  }

  insertEmoji() {
    const emojis = ['🎉', '☺️', '✨', '🔥', '💡', '❤️', '🙏', '🚀', '🌟', '🌿'];
    this.exec('insertText', `${emojis[Math.floor(Math.random() * emojis.length)]} `);
  }

  handleMedia(event) {
    const files = Array.from(event.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        this.currentMedia.push({ name: file.name, type: file.type, data: reader.result });
        this.renderMedia();
        this.scheduleAutosave();
      };
      reader.readAsDataURL(file);
    });
  }

  async toggleAudioRecord() {
    const btn = document.getElementById('audioRecBtn');
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
      if (btn) btn.textContent = '🎙️ Record';
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.audioChunks = [];
      this.mediaRecorder = new MediaRecorder(stream);
      this.mediaRecorder.ondataavailable = (e) => this.audioChunks.push(e.data);
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.audioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          this.currentMedia.push({ name: 'Voice Note', type: 'audio/webm', data: reader.result });
          this.renderMedia();
          this.scheduleAutosave();
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      this.mediaRecorder.start();
      if (btn) btn.textContent = '⏹️ Stop Rec';
    } catch {
      this.app.toast('🎙️ Microphone permission denied or unavailable.');
    }
  }

  renderMedia() {
    const box = document.getElementById('jMediaPreview');
    if (!box) return;

    box.innerHTML = this.currentMedia.map((m, idx) => {
      let el = '';
      if (m.type.startsWith('image/')) el = `<img src="${m.data}" style="height:90px;border-radius:8px;">`;
      else if (m.type.startsWith('video/')) el = `<video src="${m.data}" controls style="height:90px;border-radius:8px;"></video>`;
      else if (m.type.startsWith('audio/')) el = `<audio src="${m.data}" controls style="height:36px;"></audio>`;
      else el = `<span class="pill">📎 ${m.name}</span>`;

      return `<div style="position:relative;">${el}<button onclick="app.journals.removeMedia(${idx})" style="position:absolute;top:-6px;right:-6px;background:var(--danger);color:#fff;border:none;border-radius:50%;width:20px;height:20px;cursor:pointer;font-size:0.7rem;">✕</button></div>`;
    }).join('');
  }

  removeMedia(idx) {
    this.currentMedia.splice(idx, 1);
    this.renderMedia();
    this.scheduleAutosave();
  }

  setVaultFilter(filter) {
    this.vaultFilter = filter;
    this.renderVault();
  }

  renderVault() {
    const grid = document.getElementById('memoryVaultGrid');
    if (!grid) return;

    let items = [...this.entries];
    if (this.vaultFilter === 'milestone') items = items.filter((j) => j.milestone);
    if (this.vaultFilter === 'happy') items = items.filter((j) => (j.mood || '').includes('Happy') || (j.mood || '').includes('Inspired'));
    if (this.vaultFilter === 'media') items = items.filter((j) => (j.media || []).length > 0);

    grid.innerHTML = items.map((j) => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <span class="pill">${j.type}</span><span>${j.mood}</span>
        </div>
        <h3 style="font-size:1rem;margin-bottom:6px;">${j.milestone ? '⭐ ' : ''}${j.title}</h3>
        <p style="font-size:0.82rem;color:var(--text-secondary);max-height:80px;overflow:hidden;">${(j.content || '').replace(/<[^>]+>/g, '').slice(0, 140)}...</p>
        <div style="font-size:0.74rem;color:var(--text-muted);margin-top:10px;">${new Date(j.createdAt).toLocaleDateString()} • ${j.location || ''}</div>
      </div>
    `).join('') || '<div class="card">No memories match this filter yet.</div>';
  }

  getAll() {
    return this.entries;
  }
}
