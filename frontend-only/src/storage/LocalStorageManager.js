const STORAGE_KEY = 'light_wars_ar_save_v1';

const DEFAULT_DATA = {
  highScore: 0,
  bestWave: 0,
  totalEnemiesDestroyed: 0,
  settings: {
    soundEnabled: true,
    masterVolume: 0.75,
    lowQualityGraphics: false,
    touchSensitivity: 1.0,
    showFps: false,
  },
};

class LocalStorageManager {
  constructor() {
    this.available = this._checkAvailability();
    this.memoryFallback = structuredClone(DEFAULT_DATA);
  }

  _checkAvailability() {
    try {
      const testKey = '__lw_ar_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  load() {
    if (!this.available) {
      return structuredClone(this.memoryFallback);
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_DATA,
        ...parsed,
        settings: {
          ...DEFAULT_DATA.settings,
          ...(parsed.settings || {}),
        },
      };
    } catch {
      return structuredClone(DEFAULT_DATA);
    }
  }

  save(data) {
    this.memoryFallback = structuredClone(data);
    if (!this.available) return false;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  recordRun({ score, wave, enemiesDestroyed }) {
    const current = this.load();
    current.highScore = Math.max(current.highScore, score);
    current.bestWave = Math.max(current.bestWave, wave);
    current.totalEnemiesDestroyed += enemiesDestroyed;
    this.save(current);
    return current;
  }

  updateSettings(partialSettings) {
    const current = this.load();
    current.settings = {
      ...current.settings,
      ...partialSettings,
    };
    this.save(current);
    return current;
  }

  resetProgress() {
    const current = this.load();
    const reset = {
      ...DEFAULT_DATA,
      settings: current.settings,
    };
    this.save(reset);
    return reset;
  }
}

export const storageManager = new LocalStorageManager();
