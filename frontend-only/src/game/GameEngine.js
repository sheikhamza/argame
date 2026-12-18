import * as THREE from 'three';
import { ARSessionManager } from '../ar/ARSessionManager';
import { SurfaceDetection } from '../ar/SurfaceDetection';
import { WorldTracking } from '../ar/WorldTracking';
import { CameraManager } from '../ar/CameraManager';
import { WeaponSystem } from './WeaponSystem';
import { EnemySystem } from './EnemySystem';
import { WaveManager } from './WaveManager';
import { ShootingSystem } from './ShootingSystem';
import { HitEffects } from '../effects/HitEffects';
import { ParticleManager } from '../effects/ParticleManager';
import { Standard3DMode } from '../fallback/Standard3DMode';
import { CameraOverlayMode } from '../fallback/CameraOverlayMode';
import { PlayerAvatar } from '../entities/PlayerAvatar';
import { localMP } from '../multiplayer/LocalMultiplayerManager';
import { createInitialGameState } from './GameState';
import { audioManager } from '../audio/AudioManager';

export class GameEngine {
  constructor({ container, videoElement, settings, onStateChange, onError }) {
    this.container = container;
    this.videoElement = videoElement;
    this.settings = settings;
    this.onStateChange = onStateChange;
    this.onError = onError;

    this.state = createInitialGameState();
    this.clock = new THREE.Clock();
    this.fpsAccum = 0;
    this.fpsFrames = 0;
    this.rafId = null;
    this.disposed = false;

    this._initThree();
    this._initSystems();
    this._bindEvents();
  }

  _initThree() {
    this.scene = new THREE.Scene();
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(70, width / height, 0.05, 60);
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.settings.lowQualityGraphics,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const maxDpr = this.settings.lowQualityGraphics ? 1.0 : 1.75;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(width, height);
    this.container.appendChild(this.renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0x00f0ff, 1.2);
    dirLight.position.set(2, 5, 3);
    this.scene.add(dirLight);
  }

  _initSystems() {
    this.arSessionManager = new ARSessionManager(this.renderer);
    this.arSessionManager.onSessionEnd = () => {
      if (this.state.status === 'playing' || this.state.status === 'placing' || this.state.status === 'scanning') {
        this._setState({ status: 'paused' });
      }
    };

    this.surfaceDetection = new SurfaceDetection(this.scene);
    this.worldTracking = new WorldTracking(this.scene);
    this.cameraManager = new CameraManager();

    this.weaponSystem = new WeaponSystem(this.camera);
    this.enemySystem = new EnemySystem(this.worldTracking.arenaGroup);
    this.waveManager = new WaveManager(5);
    this.hitEffects = new HitEffects(this.scene);
    this.particleManager = new ParticleManager(this.scene, this.settings.lowQualityGraphics);
    this.shootingSystem = new ShootingSystem(
      this.camera,
      this.weaponSystem,
      this.enemySystem,
      this.hitEffects,
      this.particleManager
    );

    this.fallbackController = null;
  }

  _bindEvents() {
    this._onResize = () => {
      if (!this.container || this.disposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    this._onVisibilityChange = () => {
      if (document.hidden && this.state.status === 'playing') {
        this.pause();
      }
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', this._onResize);
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  _setState(patch) {
    this.state = { ...this.state, ...patch };
    if (typeof this.onStateChange === 'function') {
      this.onStateChange(this.state);
    }
  }

  async startMode(mode) {
    this.resetRunState();
    this._setState({ mode });

    try {
      if (mode === 'true-ar') {
        this._setState({ status: 'scanning' });
        await this.arSessionManager.startSession();
        this._setState({ status: 'placing' });
        this.renderer.setAnimationLoop((time, frame) => this._tickAR(time, frame));
      } else if (mode === 'camera-overlay') {
        await this.cameraManager.start(this.videoElement);
        this.fallbackController = new CameraOverlayMode(
          this.camera,
          this.renderer.domElement,
          this.settings.touchSensitivity
        );
        this.worldTracking.placeDefaultInFront(this.camera, 3.0);
        this._startPlaying();
        this._startStandardLoop();
      } else {
        // standard-3d
        this.fallbackController = new Standard3DMode(
          this.scene,
          this.camera,
          this.renderer.domElement,
          this.settings.touchSensitivity
        );
        this.worldTracking.placeDefaultInFront(this.camera, 3.2);
        this._startPlaying();
        this._startStandardLoop();
      }
    } catch (err) {
      if (typeof this.onError === 'function') {
        this.onError(err?.message || 'Failed to initialize selected mode.');
      }
    }
  }

  placeArenaInAR() {
    if (this.state.mode !== 'true-ar') return;
    if (this.surfaceDetection.surfaceFound && this.surfaceDetection.lastHitMatrix) {
      this.worldTracking.placeAtMatrix(this.surfaceDetection.lastHitMatrix);
    } else {
      this.worldTracking.placeDefaultInFront(this.camera, 2.8);
    }
    this.surfaceDetection.setReticleVisible(false);
    this._startPlaying();
  }

  _startPlaying() {
    const isMP = Boolean(localMP.roomCode);
    if (isMP) {
      this.opponentAvatar = new PlayerAvatar();
      this.worldTracking.arenaGroup.add(this.opponentAvatar.mesh);
      localMP.onHitReceived = (damage) => {
        this._handlePlayerDamage(damage);
      };
      localMP.onOpponentTransform = (data) => {
        this.opponentAvatar?.setRemoteTransform(data);
      };
      audioManager.playWaveStart();
      this._setState({
        status: 'playing',
        isMultiplayer: true,
        wave: 1,
        enemiesRemaining: 1,
      });
      return;
    }

    const waveConfig = this.waveManager.getWaveConfig(this.waveManager.currentWave);
    this.enemySystem.spawnWave(waveConfig);
    audioManager.playWaveStart();
    this._setState({
      status: 'playing',
      isMultiplayer: false,
      wave: this.waveManager.currentWave,
      enemiesRemaining: this.enemySystem.getAliveCount(),
    });
  }

  _startStandardLoop() {
    this.clock.start();
    const loop = () => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(loop);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this._updateGameplay(dt);
      this.renderer.render(this.scene, this.camera);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  _tickAR(_time, frame) {
    if (this.disposed) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);

    if (frame && this.state.status === 'placing') {
      const session = this.arSessionManager.session;
      if (session && !this.surfaceDetection.hitTestSourceRequested) {
        this.surfaceDetection.requestHitTestSource(session);
      }
      const found = this.surfaceDetection.update(frame, this.arSessionManager.referenceSpace);
      if (found !== this.state.surfaceDetected) {
        this._setState({ surfaceDetected: found });
      }
    }

    this._updateGameplay(dt);
    this.renderer.render(this.scene, this.camera);
  }

  _updateGameplay(dt) {
    // FPS counter
    this.fpsAccum += dt;
    this.fpsFrames += 1;
    let fpsUpdate = null;
    if (this.fpsAccum >= 0.5) {
      fpsUpdate = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }

    if (this.state.status !== 'playing') {
      if (fpsUpdate !== null) this._setState({ fps: fpsUpdate });
      return;
    }

    this.weaponSystem.update(dt);
    this.hitEffects.update(dt);
    this.particleManager.update(dt);

    const playerWorldPos = new THREE.Vector3();
    this.camera.getWorldPosition(playerWorldPos);

    if (this.state.isMultiplayer && this.opponentAvatar) {
      const euler = new THREE.Euler().setFromQuaternion(this.camera.quaternion, 'YXZ');
      localMP.sendTransform({ yaw: euler.y, pitch: euler.x });
      this.opponentAvatar.update(dt, playerWorldPos);
      this._setState({
        elapsedSeconds: this.state.elapsedSeconds + dt,
        ammo: this.weaponSystem.ammo,
        isReloading: this.weaponSystem.isReloading,
        ...(fpsUpdate !== null ? { fps: fpsUpdate } : {}),
      });
      return;
    }

    const cameraForward = new THREE.Vector3();
    this.camera.getWorldDirection(cameraForward);

    this.enemySystem.update(dt, playerWorldPos, (drone) => {
      this._handlePlayerDamage(drone.damage);
    }, cameraForward);

    const elapsedSeconds = this.state.elapsedSeconds + dt;
    const enemiesRemaining = this.enemySystem.getAliveCount();

    if (enemiesRemaining === 0 && this.state.status === 'playing') {
      if (this.waveManager.hasNextWave()) {
        const nextWave = this.waveManager.nextWave();
        const cfg = this.waveManager.getWaveConfig(nextWave);
        this.enemySystem.spawnWave(cfg);
        audioManager.playWaveStart();
        this._setState({
          wave: nextWave,
          enemiesRemaining: this.enemySystem.getAliveCount(),
          elapsedSeconds,
          ...(fpsUpdate !== null ? { fps: fpsUpdate } : {}),
        });
        return;
      } else {
        this._setState({
          status: 'victory',
          enemiesRemaining: 0,
          elapsedSeconds,
          ...(fpsUpdate !== null ? { fps: fpsUpdate } : {}),
        });
        return;
      }
    }

    this._setState({
      elapsedSeconds,
      enemiesRemaining,
      ammo: this.weaponSystem.ammo,
      isReloading: this.weaponSystem.isReloading,
      ...(fpsUpdate !== null ? { fps: fpsUpdate } : {}),
    });
  }

  _handlePlayerDamage(amount) {
    if (this.state.status !== 'playing') return;
    audioManager.playDamage();
    const nextHealth = Math.max(0, this.state.health - amount);
    if (nextHealth <= 0) {
      this._setState({ health: 0, status: 'gameover', damageFlash: Date.now() });
    } else {
      this._setState({ health: nextHealth, damageFlash: Date.now() });
    }
  }

  shoot() {
    if (this.state.status !== 'playing') return;
    const result = this.shootingSystem.shoot(this.state.isMultiplayer ? this.opponentAvatar : null);
    if (result.fired) {
      if (result.hitOpponent) {
        localMP.sendHit(20);
      }
      this._setState({
        ammo: this.weaponSystem.ammo,
        isReloading: this.weaponSystem.isReloading,
        score: this.state.score + result.scoreGained,
        enemiesDestroyed: this.state.enemiesDestroyed + (result.destroyed ? 1 : 0),
        enemiesRemaining: this.state.isMultiplayer ? 1 : this.enemySystem.getAliveCount(),
      });
    }
  }

  reload() {
    if (this.state.status !== 'playing') return;
    if (this.weaponSystem.startReload()) {
      this._setState({ isReloading: true });
    }
  }

  pause() {
    if (this.state.status === 'playing') {
      this._setState({ status: 'paused' });
    }
  }

  resume() {
    if (this.state.status === 'paused') {
      this.clock.getDelta();
      this._setState({ status: 'playing' });
    }
  }

  restart() {
    this.resetRunState();
    this._startPlaying();
  }

  resetRunState() {
    this.enemySystem.clearAll();
    this.waveManager.reset();
    this.weaponSystem.reset();
    this._setState({
      ...createInitialGameState(),
      mode: this.state.mode,
    });
  }

  async dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.renderer.setAnimationLoop(null);

    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('orientationchange', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);

    await this.arSessionManager.endSession();
    this.cameraManager.stop();

    if (this.fallbackController) {
      this.fallbackController.dispose();
      this.fallbackController = null;
    }

    this.surfaceDetection.dispose();
    this.enemySystem.clearAll();
    this.weaponSystem.dispose();
    this.hitEffects.dispose();
    this.particleManager.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
