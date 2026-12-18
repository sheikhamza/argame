export class WaveManager {
  constructor(maxWaves = 5) {
    this.maxWaves = maxWaves;
    this.currentWave = 1;
  }

  getWaveConfig(wave) {
    const scouts = Math.min(2 + wave, 6);
    const strikers = wave >= 2 ? Math.min(wave - 1, 3) : 0;
    const hasBoss = wave === 3 || wave === this.maxWaves;
    return {
      wave,
      scouts,
      strikers,
      hasBoss,
      total: scouts + strikers + (hasBoss ? 1 : 0),
    };
  }

  hasNextWave() {
    return this.currentWave < this.maxWaves;
  }

  nextWave() {
    this.currentWave += 1;
    return this.currentWave;
  }

  reset() {
    this.currentWave = 1;
  }
}
