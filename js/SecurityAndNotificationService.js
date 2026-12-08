// FILE 13: js/SecurityAndNotificationService.js
// © Copyright 2026 Subin Khullar. All rights reserved.

class SecurityService {
  constructor(storageService, appRef) {
    this.storage = storageService;
    this.app = appRef;
    this.pin = '';
    this.deferredPrompt = null;
  }

  initPWA() {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferredPrompt = event;
    });

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  async promptInstall() {
    if (this.deferredPrompt) {
      this.deferredPrompt.prompt();
      await this.deferredPrompt.userChoice;
      this.deferredPrompt = null;
    } else {
      this.app.toast(
        '📲 To install offline: Click your browser menu (⋮ or Share) → "Install App" or "Add to Home Screen".'
      );
    }
  }

  async load() {
    const pinRecord = await this.storage.getById('settings', 'pin');
    if (pinRecord && pinRecord.value) {
      this.pin = pinRecord.value;
      this.lockApp();
    }
  }

  async savePin() {
    this.pin = document.getElementById('sPin').value.trim();
    await this.storage.put('settings', { id: 'pin', value: this.pin });
    this.app.toast(this.pin ? '🔒 PIN Lock Enabled' : '🔓 PIN Lock Disabled');
  }

  lockApp() {
    if (!this.pin) {
      this.app.toast('Set a PIN in Settings → Security first.');
      return;
    }
    document.getElementById('unlockPinInput').value = '';
    document.getElementById('lockOverlay').classList.add('open');
  }

  unlock() {
    if (document.getElementById('unlockPinInput').value === this.pin) {
      document.getElementById('lockOverlay').classList.remove('open');
    } else {
      this.app.toast('❌ Incorrect PIN');
    }
  }
}

class NotificationService {
  constructor(storageService) {
    this.storage = storageService;
    this.reminders = [];
    this.intervalId = null;
  }

  async load() {
    this.reminders = await this.storage.getAll('reminders');
    this.render();
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => this.checkReminders(), 60000);
  }

  async addReminder() {
    const time = document.getElementById('remTime').value;
    const label = document.getElementById('remLabel').value.trim() || 'Journal Reminder';
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
    await this.storage.put('reminders', { id: `rem_${Date.now()}`, time, label });
    document.getElementById('remLabel').value = '';
    this.load();
  }

  async remove(id) {
    await this.storage.remove('reminders', id);
    this.load();
  }

  render() {
    const box = document.getElementById('reminderList');
    if (!box) return;
    box.innerHTML = this.reminders
      .map(
        (r) => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-radius:8px;background:rgba(255,255,255,0.04);">
        <span>⏰ <strong>${r.time}</strong> — ${r.label}</span>
        <button class="btn btn-sm btn-danger" onclick="app.notifications.remove('${r.id}')">✕</button>
      </div>
    `
      )
      .join('');
  }

  checkReminders() {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    this.reminders.forEach((r) => {
      if (r.time === hhmm && 'Notification' in window && Notification.permission === 'granted') {
        new Notification('Dear Diary 🎉☺️', { body: r.label });
      }
    });
  }
}
