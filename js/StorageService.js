// FILE 5: js/StorageService.js
// © Copyright 2026 Subin Khullar. All rights reserved.

class StorageService {
  constructor(dbName = 'DearDiaryLifeOS_v1', version = 1) {
    this.dbName = dbName;
    this.version = version;
    this.stores = [
      'profile',
      'journals',
      'notes',
      'habits',
      'moods',
      'wellness',
      'futureMessages',
      'reminders',
      'settings',
      'gamification'
    ];
    this.db = null;
  }

  async init() {
    if (!window.indexedDB) {
      this.db = null;
      return null;
    }
    return new Promise((resolve) => {
      const request = indexedDB.open(this.dbName, this.version);
      request.onupgradeneeded = (event) => {
        const database = event.target.result;
        this.stores.forEach((storeName) => {
          if (!database.objectStoreNames.contains(storeName)) {
            database.createObjectStore(storeName, { keyPath: 'id' });
          }
        });
      };
      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve(this.db);
      };
      request.onerror = () => {
        this.db = null;
        resolve(null);
      };
    });
  }

  async getAll(storeName) {
    if (!this.db) {
      try {
        return JSON.parse(localStorage.getItem(`dd_${storeName}`) || '[]');
      } catch {
        return [];
      }
    }
    return new Promise((resolve) => {
      try {
        const tx = this.db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  }

  async getById(storeName, id) {
    const items = await this.getAll(storeName);
    return items.find((item) => item.id === id) || null;
  }

  async put(storeName, item) {
    const record = { ...item };
    if (!record.id) {
      record.id = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    }
    if (!this.db) {
      const items = await this.getAll(storeName);
      const idx = items.findIndex((x) => x.id === record.id);
      if (idx >= 0) items[idx] = record;
      else items.push(record);
      localStorage.setItem(`dd_${storeName}`, JSON.stringify(items));
      return record;
    }
    return new Promise((resolve) => {
      const tx = this.db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => resolve(record);
    });
  }

  async remove(storeName, id) {
    if (!this.db) {
      const items = (await this.getAll(storeName)).filter((x) => x.id !== id);
      localStorage.setItem(`dd_${storeName}`, JSON.stringify(items));
      return;
    }
    return new Promise((resolve) => {
      const tx = this.db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async clearAll() {
    localStorage.clear();
    if (!this.db) return;
    for (const storeName of this.stores) {
      await new Promise((resolve) => {
        const tx = this.db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).clear();
        tx.oncomplete = resolve;
        tx.onerror = resolve;
      });
    }
  }

  async getStorageEstimate() {
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const est = await navigator.storage.estimate();
        const usedKB = Math.round((est.usage || 0) / 1024);
        return `${usedKB} KB used`;
      } catch {
        return 'Offline LocalDB Active';
      }
    }
    return 'Offline LocalDB Active';
  }
          }
