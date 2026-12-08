// FILE 6: js/ThemeManager.js
// © Copyright 2026 Subin Khullar. All rights reserved.

class ThemeManager {
  constructor(storageService) {
    this.storage = storageService;
    this.availableThemes = [
      { id: 'cosmic', label: 'Cosmic Universe' },
      { id: 'ocean', label: 'Deep Ocean' },
      { id: 'forest', label: 'Emerald Forest' },
      { id: 'sunset', label: 'Golden Sunset' },
      { id: 'royal', label: 'Royal Gold' },
      { id: 'cyberpunk', label: 'Cyberpunk Neon' },
      { id: 'minimal', label: 'Minimal White' },
      { id: 'amoled', label: 'AMOLED Black' }
    ];
  }

  async load() {
    const all = await this.storage.getAll('settings');
    const settingsMap = Object.fromEntries(all.map((item) => [item.id, item.value]));

    if (settingsMap.theme) {
      this.applyTheme(settingsMap.theme, false);
    }
    if (settingsMap.accent) {
      this.applyCustomVar('--accent', settingsMap.accent, false);
      const accentInput = document.getElementById('sAccent');
      if (accentInput) accentInput.value = settingsMap.accent;
    }
    if (settingsMap.cardStyle) {
      this.applyCardStyle(settingsMap.cardStyle, false);
    }
    if (settingsMap.fontScale) {
      this.applyFontScale(settingsMap.fontScale, false);
    }
    if (settingsMap.contrast) {
      this.applyContrast(settingsMap.contrast, false);
    }
  }

  setTheme(name) {
    this.applyTheme(name, true);
  }

  applyTheme(name, persist = true) {
    document.body.setAttribute('data-theme', name);
    const select = document.getElementById('sTheme');
    if (select) select.value = name;
    if (persist) {
      this.storage.put('settings', { id: 'theme', value: name });
    }
  }

  setCustomVar(prop, value) {
    this.applyCustomVar(prop, value, true);
  }

  applyCustomVar(prop, value, persist = true) {
    document.documentElement.style.setProperty(prop, value);
    if (persist && prop === '--accent') {
      this.storage.put('settings', { id: 'accent', value });
    }
  }

  setCardStyle(style) {
    this.applyCardStyle(style, true);
  }

  applyCardStyle(style, persist = true) {
    document.body.setAttribute('data-card-style', style);
    const select = document.getElementById('sCardStyle');
    if (select) select.value = style;
    if (persist) {
      this.storage.put('settings', { id: 'cardStyle', value: style });
    }
  }

  setFontScale(scale) {
    this.applyFontScale(scale, true);
  }

  applyFontScale(scale, persist = true) {
    document.documentElement.style.setProperty('--font-scale', scale);
    const select = document.getElementById('sFontScale');
    if (select) select.value = String(scale);
    if (persist) {
      this.storage.put('settings', { id: 'fontScale', value: scale });
    }
  }

  setContrast(mode) {
    this.applyContrast(mode, true);
  }

  applyContrast(mode, persist = true) {
    document.body.setAttribute('data-contrast', mode);
    const select = document.getElementById('sContrast');
    if (select) select.value = mode;
    if (persist) {
      this.storage.put('settings', { id: 'contrast', value: mode });
    }
  }
}
