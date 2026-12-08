// FILE 9: js/SecondBrainManager.js
// © Copyright 2026 Subin Khullar. All rights reserved.

class SecondBrainManager {
  constructor(storageService, gamificationEngine, appRef) {
    this.storage = storageService;
    this.gamification = gamificationEngine;
    this.app = appRef;
    this.notes = [];
    this.currentId = null;
  }

  async load() {
    this.notes = (await this.storage.getAll('notes')).sort((a, b) => b.updatedAt - a.updatedAt);
    this.updateCounts();
    this.renderList();

    if (this.notes.length > 0 && !this.currentId) {
      this.selectNote(this.notes[0].id);
    } else if (this.notes.length === 0) {
      this.newNote();
    }
  }

  updateCounts() {
    const navBadge = document.getElementById('navNoteCount');
    if (navBadge) navBadge.textContent = this.notes.length;

    const dashNotes = document.getElementById('dashTotalNotes');
    if (dashNotes) dashNotes.textContent = `${this.notes.length} Second Brain notes`;
  }

  newNote() {
    this.currentId = `n_${Date.now().toString(36)}`;
    document.getElementById('sbTitle').value = '';
    document.getElementById('sbType').value = 'Note';
    document.getElementById('sbCollection').value = 'General';
    document.getElementById('sbTags').value = '';
    document.getElementById('sbContent').value = '';
    document.getElementById('sbBacklinks').innerHTML = '';
  }

  selectNote(id) {
    const note = this.notes.find((x) => x.id === id);
    if (!note) return;

    this.currentId = note.id;
    document.getElementById('sbTitle').value = note.title;
    document.getElementById('sbType').value = note.type;
    document.getElementById('sbCollection').value = note.collection || 'General';
    document.getElementById('sbTags').value = (note.tags || []).join(', ');
    document.getElementById('sbContent').value = note.content;
    this.renderBacklinks(note);
    this.renderList();
  }

  renderBacklinks(note) {
    const box = document.getElementById('sbBacklinks');
    if (!box) return;

    const incoming = this.notes.filter(
      (x) => x.id !== note.id && (x.content || '').includes(`[[${note.title}]]`)
    );
    const outgoing = [...(note.content || '').matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);

    box.innerHTML = `🔗 Outgoing: ${outgoing.length ? outgoing.join(', ') : 'None'} | 🔙 Backlinks: ${
      incoming.length ? incoming.map((i) => i.title).join(', ') : 'None'
    }`;
  }

  async saveCurrent() {
    const title = document.getElementById('sbTitle').value.trim();
    if (!title) {
      this.app.toast('Please enter a note title.');
      return;
    }

    const isNew = !this.notes.some((x) => x.id === this.currentId);
    const note = {
      id: this.currentId || `n_${Date.now().toString(36)}`,
      title,
      type: document.getElementById('sbType').value,
      collection: document.getElementById('sbCollection').value.trim() || 'General',
      tags: document.getElementById('sbTags').value.split(',').map((s) => s.trim()).filter(Boolean),
      content: document.getElementById('sbContent').value,
      updatedAt: Date.now()
    };

    await this.storage.put('notes', note);
    this.notes = (await this.storage.getAll('notes')).sort((a, b) => b.updatedAt - a.updatedAt);

    this.updateCounts();
    this.renderList();
    this.renderBacklinks(note);

    if (isNew) {
      await this.gamification.addXP(25, 'Second Brain Note');
    } else {
      this.app.toast('🧠 Knowledge Note Saved');
    }
  }

  async deleteCurrent() {
    if (!this.currentId) return;
    await this.storage.remove('notes', this.currentId);
    this.notes = this.notes.filter((x) => x.id !== this.currentId);
    this.updateCounts();
    this.renderList();

    if (this.notes.length > 0) this.selectNote(this.notes[0].id);
    else this.newNote();
    this.app.toast('🗑️ Knowledge note deleted');
  }

  renderList() {
    const list = document.getElementById('sbList');
    if (!list) return;

    const query = (document.getElementById('sbSearch')?.value || '').toLowerCase();
    const category = document.getElementById('sbCategoryFilter')?.value || 'all';

    const filtered = this.notes.filter(
      (n) =>
        (category === 'all' || n.type === category) &&
        (n.title.toLowerCase().includes(query) || n.content.toLowerCase().includes(query))
    );

    list.innerHTML = filtered.map((n) => `
      <div onclick="app.secondBrain.selectNote('${n.id}')"
           style="padding:10px;border-radius:10px;cursor:pointer;border:1px solid ${n.id === this.currentId ? 'var(--accent)' : 'var(--card-border)'};background:${n.id === this.currentId ? 'var(--accent-glow)' : 'rgba(255,255,255,0.03)'}">
        <div style="font-weight:700;font-size:0.86rem;">${n.title}</div>
        <div style="font-size:0.72rem;color:var(--text-muted);">${n.type} • ${n.collection}</div>
      </div>
    `).join('') || '<div style="color:var(--text-muted);font-size:0.82rem;">No notes found.</div>';
  }

  getAll() {
    return this.notes;
  }
}
