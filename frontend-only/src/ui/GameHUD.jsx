import React, { useEffect, useState } from 'react';
import { Pause, RotateCw, Crosshair } from 'lucide-react';

export function GameHUD({ state, showFps, onFire, onReload, onPause }) {
  const [showBlood, setShowBlood] = useState(false);

  useEffect(() => {
    if (!state.damageFlash) return;
    setShowBlood(true);
    const t = setTimeout(() => setShowBlood(false), 320);
    return () => clearTimeout(t);
  }, [state.damageFlash]);

  const healthPct = Math.max(0, Math.min(100, (state.health / state.maxHealth) * 100));
  const mins = String(Math.floor(state.elapsedSeconds / 60)).padStart(2, '0');
  const secs = String(Math.floor(state.elapsedSeconds % 60)).padStart(2, '0');

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'env(safe-area-inset-top, 14px) 16px env(safe-area-inset-bottom, 18px)',
        pointerEvents: 'none',
      }}
    >
      {/* PUBG-style Blood Red Damage Vignette */}
      {showBlood && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            background: 'radial-gradient(circle, rgba(255,0,20,0) 45%, rgba(220,0,30,0.68) 100%)',
            zIndex: 5,
          }}
        />
      )}
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div
          style={{
            background: 'rgba(7, 9, 14, 0.72)',
            border: '1px solid rgba(0, 240, 255, 0.28)',
            borderRadius: 12,
            padding: '8px 12px',
            minWidth: 130,
          }}
        >
          <div style={{ fontSize: '0.68rem', color: '#8b9bb4', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Hull Integrity
          </div>
          <div
            style={{
              marginTop: 4,
              height: 8,
              borderRadius: 99,
              background: 'rgba(255,255,255,0.12)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${healthPct}%`,
                height: '100%',
                background: healthPct > 35 ? '#00f0ff' : '#ff2a4b',
                transition: 'width 0.15s ease',
              }}
            />
          </div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, marginTop: 4 }}>
            {state.health} / {state.maxHealth}
          </div>
        </div>

        <div
          style={{
            background: 'rgba(7, 9, 14, 0.72)',
            border: '1px solid rgba(0, 240, 255, 0.28)',
            borderRadius: 12,
            padding: '8px 14px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '0.68rem', color: '#8b9bb4', textTransform: 'uppercase' }}>
            Wave {state.wave}/{state.maxWaves} • {mins}:{secs}
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#00f0ff', fontFamily: 'var(--font-mono)' }}>
            {state.score}
          </div>
          {showFps && (
            <div style={{ fontSize: '0.65rem', color: '#00ff88' }}>{state.fps} FPS</div>
          )}
        </div>

        <button
          onClick={onPause}
          aria-label="Pause"
          style={{
            pointerEvents: 'auto',
            width: 46,
            height: 46,
            borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(7, 9, 14, 0.78)',
            color: '#f0f6ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Pause size={20} />
        </button>
      </div>

      {/* Center Crosshair */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
          opacity: 0.9,
        }}
      >
        <Crosshair size={34} color={state.isReloading ? '#ffb800' : '#00f0ff'} strokeWidth={1.75} />
      </div>

      {/* Bottom Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
        <div
          style={{
            background: 'rgba(7, 9, 14, 0.78)',
            border: '1px solid rgba(0, 240, 255, 0.28)',
            borderRadius: 12,
            padding: '10px 14px',
          }}
        >
          <div style={{ fontSize: '0.68rem', color: '#8b9bb4', textTransform: 'uppercase' }}>Energy Cell</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: state.ammo <= 4 ? '#ff2a4b' : '#f0f6ff' }}>
            {state.isReloading ? 'RELOADING...' : `${state.ammo} / ${state.maxAmmo}`}
          </div>
          <div style={{ fontSize: '0.7rem', color: '#8b9bb4', marginTop: 2 }}>
            Drones Left: {state.enemiesRemaining}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, pointerEvents: 'auto' }}>
          <button
            onPointerDown={(e) => {
              e.stopPropagation();
              onReload();
            }}
            style={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              border: '1px solid rgba(0, 240, 255, 0.45)',
              background: 'rgba(7, 9, 14, 0.84)',
              color: '#00f0ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
            aria-label="Reload"
          >
            <RotateCw size={22} />
          </button>

          <button
            onPointerDown={(e) => {
              e.stopPropagation();
              onFire();
            }}
            style={{
              width: 84,
              height: 84,
              borderRadius: '50%',
              border: '2px solid #ff2a4b',
              background: 'radial-gradient(circle, rgba(255,42,75,0.45) 0%, rgba(180,0,35,0.85) 100%)',
              color: '#ffffff',
              fontWeight: 900,
              fontSize: '0.9rem',
              letterSpacing: '0.08em',
              boxShadow: '0 0 24px rgba(255, 42, 75, 0.5)',
              cursor: 'pointer',
            }}
          >
            FIRE
          </button>
        </div>
      </div>
    </div>
  );
}
