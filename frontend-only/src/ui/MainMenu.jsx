import React from 'react';
import { Crosshair, Settings, Play, ShieldAlert, Users } from 'lucide-react';

export function MainMenu({ saveData, onPlay, onMultiplayer, onSettings }) {
  return (
    <div className="screen-container">
      <div className="card-panel">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
          <Crosshair size={40} color="#00f0ff" />
        </div>
        <h1 className="brand-title">Light Wars AR</h1>
        <p className="brand-subtitle">Frontend WebAR Laser Tag</p>

        <div className="stat-grid">
          <div className="stat-box">
            <div className="stat-label">High Score</div>
            <div className="stat-value">{saveData.highScore}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Best Wave</div>
            <div className="stat-value">{saveData.bestWave}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Destroyed</div>
            <div className="stat-value">{saveData.totalEnemiesDestroyed}</div>
          </div>
        </div>

        <div className="stack-sm">
          <button className="btn btn-primary" onClick={onPlay}>
            <Play size={18} />
            Play Solo
          </button>
          <button className="btn btn-ghost" onClick={onMultiplayer}>
            <Users size={18} />
            Multiplayer (Local Cache)
          </button>
          <button className="btn btn-secondary" onClick={onSettings}>
            <Settings size={18} />
            Settings
          </button>
        </div>

        <div
          style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.75rem',
            color: '#8b9bb4',
          }}
        >
          <ShieldAlert size={16} color="#00f0ff" style={{ flexShrink: 0 }} />
          <span>Runs 100% locally in your browser. No account or server required.</span>
        </div>
      </div>
    </div>
  );
}
