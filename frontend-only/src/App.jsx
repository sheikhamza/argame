import React, { useEffect, useRef, useState } from 'react';
import { detectARCapabilities } from './ar/ARCompatibility';
import { storageManager } from './storage/LocalStorageManager';
import { audioManager } from './audio/AudioManager';
import { GameEngine } from './game/GameEngine';
import { createInitialGameState } from './game/GameState';
import { MainMenu } from './ui/MainMenu';
import { CompatibilityScreen } from './ui/CompatibilityScreen';
import { ARPlacement } from './ui/ARPlacement';
import { GameHUD } from './ui/GameHUD';
import { PauseMenu } from './ui/PauseMenu';
import { ResultsScreen } from './ui/ResultsScreen';
import { SettingsScreen } from './ui/SettingsScreen';
import { MultiplayerScreen } from './ui/MultiplayerScreen';
import { localMP } from './multiplayer/LocalMultiplayerManager';

export default function App() {
  const [screen, setScreen] = useState('menu'); // menu | compatibility | settings | game
  const [saveData, setSaveData] = useState(() => storageManager.load());
  const [capabilities, setCapabilities] = useState(null);
  const [modeError, setModeError] = useState('');
  const [gameState, setGameState] = useState(createInitialGameState);

  const canvasContainerRef = useRef(null);
  const videoRef = useRef(null);
  const engineRef = useRef(null);
  const recordedRunRef = useRef(false);

  useEffect(() => {
    audioManager.setSettings(saveData.settings);
  }, [saveData.settings]);

  useEffect(() => {
    if (screen === 'compatibility' && !capabilities) {
      detectARCapabilities().then(setCapabilities);
    }
  }, [screen, capabilities]);

  useEffect(() => {
    if (
      (gameState.status === 'victory' || gameState.status === 'gameover') &&
      !recordedRunRef.current
    ) {
      recordedRunRef.current = true;
      const updated = storageManager.recordRun({
        score: gameState.score,
        wave: gameState.wave,
        enemiesDestroyed: gameState.enemiesDestroyed,
      });
      setSaveData(updated);
    }
    if (localMP.roomCode) {
      localMP.updateMyState({
        score: gameState.score,
        wave: gameState.wave,
        health: gameState.health,
        status: gameState.status,
      });
    }
  }, [gameState.status, gameState.score, gameState.wave, gameState.enemiesDestroyed, gameState.health]);

  useEffect(() => {
    return () => {
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
      }
    };
  }, []);

  const handleSelectMode = async (mode) => {
    setModeError('');
    recordedRunRef.current = false;
    audioManager.init();
    setScreen('game');

    // Wait one frame for refs to mount
    requestAnimationFrame(async () => {
      if (engineRef.current) {
        await engineRef.current.dispose();
        engineRef.current = null;
      }

      if (!canvasContainerRef.current) return;

      const engine = new GameEngine({
        container: canvasContainerRef.current,
        videoElement: videoRef.current,
        settings: saveData.settings,
        onStateChange: (nextState) => setGameState(nextState),
        onError: async (msg) => {
          setModeError(msg);
          await engine.dispose();
          engineRef.current = null;
          setScreen('compatibility');
        },
      });

      engineRef.current = engine;
      await engine.startMode(mode);
    });
  };

  const handleExitToMenu = async () => {
    if (engineRef.current) {
      await engineRef.current.dispose();
      engineRef.current = null;
    }
    setGameState(createInitialGameState());
    setScreen('menu');
  };

  const handleRestart = () => {
    recordedRunRef.current = false;
    engineRef.current?.restart();
  };

  return (
    <div className="app-shell">
      <video
        ref={videoRef}
        className="camera-feed-video"
        playsInline
        muted
        style={{ display: screen === 'game' && gameState.mode === 'camera-overlay' ? 'block' : 'none' }}
      />

      <div ref={canvasContainerRef} className="game-canvas-container" />

      <div id="ar-dom-overlay" className="ui-layer">
        {screen === 'menu' && (
          <MainMenu
            saveData={saveData}
            onPlay={() => {
              setModeError('');
              setScreen('compatibility');
            }}
            onMultiplayer={() => setScreen('multiplayer')}
            onSettings={() => setScreen('settings')}
          />
        )}

        {screen === 'multiplayer' && (
          <MultiplayerScreen
            onStartMatch={() => {
              setModeError('');
              setScreen('compatibility');
            }}
            onBack={() => setScreen('menu')}
          />
        )}

        {screen === 'compatibility' && (
          <CompatibilityScreen
            capabilities={capabilities}
            errorMessage={modeError}
            onSelectMode={handleSelectMode}
            onBack={() => setScreen('menu')}
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            settings={saveData.settings}
            onUpdate={(partial) => setSaveData(storageManager.updateSettings(partial))}
            onResetProgress={() => setSaveData(storageManager.resetProgress())}
            onBack={() => setScreen('menu')}
          />
        )}

        {screen === 'game' && (gameState.status === 'scanning' || gameState.status === 'placing') && (
          <ARPlacement
            status={gameState.status}
            surfaceDetected={gameState.surfaceDetected}
            onPlace={() => engineRef.current?.placeArenaInAR()}
          />
        )}

        {screen === 'game' && gameState.status === 'playing' && (
          <GameHUD
            state={gameState}
            showFps={saveData.settings.showFps}
            onFire={() => engineRef.current?.shoot()}
            onReload={() => engineRef.current?.reload()}
            onPause={() => engineRef.current?.pause()}
          />
        )}

        {screen === 'game' && gameState.status === 'paused' && (
          <PauseMenu
            onResume={() => engineRef.current?.resume()}
            onRestart={handleRestart}
            onExit={handleExitToMenu}
          />
        )}

        {screen === 'game' && (gameState.status === 'victory' || gameState.status === 'gameover') && (
          <ResultsScreen
            state={gameState}
            onRestart={handleRestart}
            onExit={handleExitToMenu}
          />
        )}
      </div>
    </div>
  );
}
