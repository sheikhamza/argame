import React from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';

export function SettingsScreen({ settings, onUpdate, onResetProgress, onBack }) {
  return (
    <div className="screen-container">
      <div className="card-panel">
        <h2 style={{ margin: '0 0 16px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Settings
        </h2>

        <div className="stack-md">
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Sound Effects</span>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => onUpdate({ soundEnabled: e.target.checked })}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Master Volume</span>
              <span style={{ color: '#00f0ff' }}>{Math.round(settings.masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.masterVolume}
              onChange={(e) => onUpdate({ masterVolume: parseFloat(e.target.value) })}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Touch Aim Sensitivity</span>
              <span style={{ color: '#00f0ff' }}>{settings.touchSensitivity.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={settings.touchSensitivity}
              onChange={(e) => onUpdate({ touchSensitivity: parseFloat(e.target.value) })}
            />
          </label>

          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Low-Quality Graphics (Battery Saver)</span>
            <input
              type="checkbox"
              checked={settings.lowQualityGraphics}
              onChange={(e) => onUpdate({ lowQualityGraphics: e.target.checked })}
            />
          </label>

          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Show FPS Counter</span>
            <input
              type="checkbox"
              checked={settings.showFps}
              onChange={(e) => onUpdate({ showFps: e.target.checked })}
            />
          </label>

          <button className="btn btn-danger" onClick={onResetProgress}>
            <Trash2 size={16} /> Reset Local Progress
          </button>

          <button className="btn btn-secondary" onClick={onBack}>
            <ArrowLeft size={16} /> Back
          </button>
        </div>
      </div>
    </div>
  );
}
