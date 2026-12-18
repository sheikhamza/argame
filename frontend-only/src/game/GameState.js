export function createInitialGameState() {
  return {
    status: 'idle', // idle | scanning | placing | playing | paused | victory | gameover
    mode: 'standard-3d', // true-ar | camera-overlay | standard-3d
    health: 100,
    maxHealth: 100,
    ammo: 18,
    maxAmmo: 18,
    isReloading: false,
    score: 0,
    wave: 1,
    maxWaves: 5,
    enemiesRemaining: 0,
    enemiesDestroyed: 0,
    elapsedSeconds: 0,
    surfaceDetected: false,
    fps: 0,
    damageFlash: 0,
    isMultiplayer: false,
  };
}
